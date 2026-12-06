/** Linked parquet datasets from Multi-Database Explorer. Never logs query/cell values. */
import { spawn } from 'child_process';
import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import { classifyColumn } from './osint-importer.service.js';

const HELPER = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'osint-parquet-search.py');
const TIMEOUT_MS = 20_000;
const homeExplorer = join(process.env.HOME || '', 'multi-database-explorer');

const runtime = {
  catalogPath: join(homeExplorer, 'data', 'catalog.sqlite'),
  datasetsDir: join(homeExplorer, 'data', 'datasets'),
  duckdbPython: join(homeExplorer, '.venv', 'bin', 'python'),
};

export function configureParquet(opts = {}) {
  if (opts.catalogPath) runtime.catalogPath = opts.catalogPath;
  if (opts.datasetsDir) runtime.datasetsDir = opts.datasetsDir;
  if (opts.duckdbPython) runtime.duckdbPython = opts.duckdbPython;
}

function isOnPath(bin) {
  return Boolean(bin) && !bin.includes('/') && !bin.startsWith('.');
}

function pythonBin() {
  const preferred = runtime.duckdbPython;
  if (preferred && (isOnPath(preferred) || existsSync(preferred))) return preferred;
  const venv = join(homeExplorer, '.venv', 'bin', 'python');
  if (existsSync(venv)) return venv;
  return 'python3';
}

function runHelper(payload) {
  return new Promise((resolve) => {
    const child = spawn(pythonBin(), [HELPER], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let out = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      resolve([]);
    }, TIMEOUT_MS);
    child.stdout.on('data', (buf) => { out += buf; });
    child.stderr.on('data', () => {});
    child.on('error', () => {
      clearTimeout(timer);
      resolve([]);
    });
    child.on('close', () => {
      clearTimeout(timer);
      try {
        const parsed = JSON.parse(out);
        resolve(Array.isArray(parsed.hits) ? parsed.hits : []);
      } catch {
        resolve([]);
      }
    });
    child.stdin.end(JSON.stringify(payload));
  });
}

export function parquetPaths(datasetId) {
  const root = join(runtime.datasetsDir, datasetId);
  return {
    data: join(root, 'data.parquet'),
    index: join(root, 'search_index.parquet'),
    exact: join(root, 'exact_keys.parquet'),
  };
}

export function isParquetDataset(row) {
  return row?.source_format === 'parquet';
}

export async function searchParquetDataset(dataset, columns, query, limit) {
  const paths = parquetPaths(dataset.id);
  if (!existsSync(paths.data)) return [];
  const hasIndex = existsSync(paths.index) || existsSync(paths.exact);
  if (!hasIndex && Number(dataset.row_count) >= 1_000_000) return [];
  const hits = await runHelper({
    query,
    limit,
    data: paths.data,
    index: existsSync(paths.index) ? paths.index : '',
    exact: existsSync(paths.exact) ? paths.exact : '',
    columns: columns.map((c) => c.column_name || c.name).filter(Boolean),
  });
  return hits;
}

export async function getParquetRecord(dataset, columns, recordId) {
  const paths = parquetPaths(dataset.id);
  if (!existsSync(paths.data)) return null;
  const hits = await runHelper({
    recordId,
    limit: 1,
    data: paths.data,
    columns: columns.map((c) => c.column_name || c.name).filter(Boolean),
  });
  return hits[0] || null;
}

function shouldSkip(name, filename, existing) {
  const n = String(name || '').toLowerCase();
  const f = String(filename || '').toLowerCase();
  return existing.some((row) => {
    if (row.source_format === 'parquet' && row.id) return false;
    const en = String(row.name || '').toLowerCase();
    const ef = String(row.original_filename || '').toLowerCase();
    if (en === n || ef === f) return true;
    if (f.includes('yaroslav') && (en.includes('yaroslav') || ef.includes('yaroslav'))) return true;
    return false;
  });
}

export function syncParquetCatalog(xdb, opts = {}) {
  if (opts.catalogPath || opts.datasetsDir) configureParquet(opts);
  const catalogPath = runtime.catalogPath;
  const datasetsDir = runtime.datasetsDir;
  if (!catalogPath || !existsSync(catalogPath) || !existsSync(datasetsDir)) {
    return { linked: 0, skipped: 0, totalRows: 0 };
  }
  const cat = new Database(catalogPath, { readonly: true, fileMustExist: true });
  let linked = 0;
  let skipped = 0;
  let totalRows = 0;
  try {
    const existing = xdb.prepare(`SELECT id, name, original_filename, source_format FROM osint_datasets`).all();
    const byId = new Map(existing.map((row) => [row.id, row]));
    const rows = cat.prepare(`
      SELECT id, name, description, original_filename, row_count, column_count, status, created_at, updated_at
      FROM databases WHERE status = 'ready' ORDER BY row_count DESC
    `).all();
    const colStmt = cat.prepare(`
      SELECT column_name, original_name, classification, ordinal
      FROM database_columns WHERE database_id = ? ORDER BY ordinal
    `);
    const insertDs = xdb.prepare(`
      INSERT INTO osint_datasets
        (id, name, description, original_filename, table_name, created_at, updated_at,
         row_count, column_count, status, source_format, import_config)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ready', 'parquet', ?)
    `);
    const updateDs = xdb.prepare(`
      UPDATE osint_datasets
      SET name = ?, description = ?, original_filename = ?, row_count = ?, column_count = ?,
          status = 'ready', source_format = 'parquet', import_config = ?, updated_at = ?
      WHERE id = ?
    `);
    const delCols = xdb.prepare(`DELETE FROM osint_columns WHERE dataset_id = ?`);
    const insCol = xdb.prepare(`
      INSERT INTO osint_columns (dataset_id, ordinal, original_name, column_name, classification)
      VALUES (?, ?, ?, ?, ?)
    `);
    const save = xdb.transaction((dbRow) => {
      const dataPath = join(datasetsDir, dbRow.id, 'data.parquet');
      if (!existsSync(dataPath)) {
        skipped += 1;
        return;
      }
      if (!byId.has(dbRow.id) && shouldSkip(dbRow.name, dbRow.original_filename, existing)) {
        skipped += 1;
        return;
      }
      const now = new Date().toISOString();
      const cfg = JSON.stringify({ engine: 'parquet', id: dbRow.id });
      const table = `parquet_${String(dbRow.id).replace(/[^a-z0-9]/gi, '').slice(0, 24)}`;
      if (byId.has(dbRow.id)) {
        updateDs.run(dbRow.name, dbRow.description || '', dbRow.original_filename, dbRow.row_count,
          dbRow.column_count, cfg, now, dbRow.id);
      } else {
        insertDs.run(
          dbRow.id, dbRow.name, dbRow.description || '', dbRow.original_filename, table,
          dbRow.created_at || now, now, dbRow.row_count, dbRow.column_count, cfg,
        );
      }
      delCols.run(dbRow.id);
      for (const col of colStmt.all(dbRow.id)) {
        const classified = classifyColumn(col.column_name);
        insCol.run(dbRow.id, col.ordinal, col.original_name || col.column_name, col.column_name, classified);
      }
      linked += 1;
      totalRows += Number(dbRow.row_count) || 0;
    });
    for (const dbRow of rows) save(dbRow);
  } finally {
    cat.close();
  }
  return { linked, skipped, totalRows };
}
