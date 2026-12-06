import { mkdirSync, existsSync, readdirSync, copyFileSync, unlinkSync, statSync, openSync, readSync, closeSync } from 'fs';
import { join, basename, extname } from 'path';
import Database from 'better-sqlite3';
import config from '../config/index.js';
import db from '../db/index.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import {
  detectSource, importFile, supportedFilename, qident, classifyValue, entityKey,
  ImporterError, SUPPORTED_EXTENSIONS,
} from './osint-importer.service.js';
import { searchParquetDataset, getParquetRecord, syncParquetCatalog, configureParquet } from './osint-parquet.service.js';

const PAGE_SIZE = 50;
const MAX_DBS_PER_SEARCH = 40;
const PARQUET_CONCURRENCY = 3;
const MAX_GRAPH_BYTES = 512 * 1024;
const jobs = new Map();
let queue = Promise.resolve();

function osintDir() {
  const dir = config.osint.dir;
  mkdirSync(dir, { recursive: true });
  mkdirSync(config.osint.inboxDir, { recursive: true });
  return dir;
}

let explorerDb;
function getExplorerDb() {
  if (explorerDb) return explorerDb;
  configureParquet({
    catalogPath: config.osint.externalCatalog,
    datasetsDir: config.osint.externalDatasets,
    duckdbPython: config.osint.duckdbPython,
  });
  osintDir();
  explorerDb = new Database(config.osint.dbPath);
  explorerDb.pragma('journal_mode = WAL');
  explorerDb.pragma('foreign_keys = ON');
  explorerDb.pragma('busy_timeout = 60000');
  explorerDb.pragma('synchronous = NORMAL');
  explorerDb.exec(`
    CREATE TABLE IF NOT EXISTS osint_datasets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      original_filename TEXT NOT NULL,
      table_name TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      row_count INTEGER NOT NULL DEFAULT 0,
      column_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'ready',
      source_format TEXT NOT NULL DEFAULT '',
      import_config TEXT NOT NULL DEFAULT '{}'
    );
    CREATE TABLE IF NOT EXISTS osint_columns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dataset_id TEXT NOT NULL,
      ordinal INTEGER NOT NULL,
      original_name TEXT NOT NULL,
      column_name TEXT NOT NULL,
      classification TEXT NOT NULL DEFAULT 'other',
      FOREIGN KEY(dataset_id) REFERENCES osint_datasets(id) ON DELETE CASCADE,
      UNIQUE(dataset_id, ordinal)
    );
    CREATE TABLE IF NOT EXISTS osint_import_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dataset_id TEXT NOT NULL,
      imported_at TEXT NOT NULL,
      rows_imported INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      error_message TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_osint_columns_dataset ON osint_columns(dataset_id);
  `);
  try {
    const linked = syncParquetCatalog(explorerDb);
    if (linked.linked) {
      console.log(`[osint] linked ${linked.linked} parquet datasets (${linked.totalRows} rows)`);
    }
  } catch {
    /* catalog path missing or unreadable — sqlite dumps still work */
  }
  return explorerDb;
}

function readHead(path, bytes = 1024 * 1024) {
  const fd = openSync(path, 'r');
  try {
    const buf = Buffer.alloc(Math.min(bytes, statSync(path).size || bytes));
    const n = readSync(fd, buf, 0, buf.length, 0);
    return buf.subarray(0, n);
  } finally {
    closeSync(fd);
  }
}

function mapDataset(row, columns = []) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    original_filename: row.original_filename,
    row_count: row.row_count,
    column_count: row.column_count,
    status: row.status,
    source_format: row.source_format,
    created_at: row.created_at,
    updated_at: row.updated_at,
    columns: columns.map((c) => ({
      name: c.column_name,
      original_name: c.original_name,
      classification: c.classification,
      ordinal: c.ordinal,
    })),
  };
}

export function listDatasets({ includeFailed = false } = {}) {
  const xdb = getExplorerDb();
  const rows = includeFailed
    ? xdb.prepare(`SELECT * FROM osint_datasets ORDER BY updated_at DESC`).all()
    : xdb.prepare(`SELECT * FROM osint_datasets WHERE status = 'ready' ORDER BY name COLLATE NOCASE`).all();
  const colStmt = xdb.prepare(`SELECT * FROM osint_columns WHERE dataset_id = ? ORDER BY ordinal`);
  return rows.map((row) => mapDataset(row, colStmt.all(row.id)));
}

export function getDataset(id) {
  const xdb = getExplorerDb();
  const row = xdb.prepare(`SELECT * FROM osint_datasets WHERE id = ?`).get(id);
  if (!row) throw new NotFoundError('Базу не знайдено');
  const columns = xdb.prepare(`SELECT * FROM osint_columns WHERE dataset_id = ? ORDER BY ordinal`).all(id);
  return mapDataset(row, columns);
}

export function renameDataset(id, { name, description, columns } = {}) {
  const xdb = getExplorerDb();
  const row = xdb.prepare(`SELECT * FROM osint_datasets WHERE id = ?`).get(id);
  if (!row) throw new NotFoundError('Базу не знайдено');
  if (name) {
    xdb.prepare(`UPDATE osint_datasets SET name = ?, updated_at = ? WHERE id = ?`)
      .run(String(name).slice(0, 120), new Date().toISOString(), id);
  }
  if (description != null) {
    xdb.prepare(`UPDATE osint_datasets SET description = ?, updated_at = ? WHERE id = ?`)
      .run(String(description).slice(0, 500), new Date().toISOString(), id);
  }
  if (Array.isArray(columns)) {
    const upd = xdb.prepare(`UPDATE osint_columns SET classification = ? WHERE dataset_id = ? AND column_name = ?`);
    for (const col of columns) {
      if (!col?.name || !col?.classification) continue;
      upd.run(String(col.classification).slice(0, 32), id, col.name);
    }
  }
  return getDataset(id);
}

export function deleteDataset(id) {
  const xdb = getExplorerDb();
  const row = xdb.prepare(`SELECT * FROM osint_datasets WHERE id = ?`).get(id);
  if (!row) throw new NotFoundError('Базу не знайдено');
  xdb.exec(`DROP TABLE IF EXISTS ${qident(`${row.table_name}_fts`)}`);
  xdb.exec(`DROP TABLE IF EXISTS ${qident(row.table_name)}`);
  xdb.prepare(`DELETE FROM osint_datasets WHERE id = ?`).run(id);
  return { ok: true };
}

function ftsSafeQuery(raw) {
  const q = String(raw || '').trim();
  if (q.length < 2 || q.length > 200) return null;
  return `"${q.replace(/"/g, '""')}"`;
}

function rowToRecord(row, columns, dataset) {
  const fields = {};
  for (const col of columns) {
    const v = row[col.column_name];
    if (v == null || v === '') continue;
    fields[col.column_name] = String(v);
  }
  const entities = [];
  for (const col of columns) {
    const value = fields[col.column_name];
    if (!value) continue;
    const type = col.classification !== 'other' && col.classification !== 'password' && col.classification !== 'date' && col.classification !== 'address'
      ? col.classification
      : classifyValue(value);
    if (!type || type === 'password' || type === 'other' || type === 'date' || type === 'address') continue;
    entities.push({
      type,
      value,
      key: entityKey(type, value),
      column: col.column_name,
    });
  }
  return {
    dataset_id: dataset.id,
    dataset_name: dataset.name,
    record_id: row._record_id,
    fields,
    entities,
  };
}

async function mapPool(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i;
      i += 1;
      out[idx] = await fn(items[idx]);
    }
  }
  const n = Math.min(Math.max(limit, 1), items.length || 1);
  await Promise.all(Array.from({ length: items.length ? n : 0 }, () => worker()));
  return out;
}

export async function searchDatasets({ query, datasetIds, limit = PAGE_SIZE } = {}) {
  const q = String(query || '').trim();
  if (q.length < 2) throw new ValidationError('Запит має містити щонайменше 2 символи');
  if (q.length > 200) throw new ValidationError('Запит занадто довгий');
  const xdb = getExplorerDb();
  const all = listDatasets();
  const wanted = Array.isArray(datasetIds) && datasetIds.length
    ? all.filter((d) => datasetIds.includes(d.id))
    : all;
  const targets = wanted.slice(0, MAX_DBS_PER_SEARCH);
  const cap = Math.min(Math.max(parseInt(limit, 10) || PAGE_SIZE, 1), PAGE_SIZE);
  const fts = ftsSafeQuery(q);
  const like = `%${q.toLowerCase().replace(/ё/g, 'е')}%`;
  const hits = [];
  const parquetJobs = [];
  for (const dataset of targets) {
    const meta = xdb.prepare(`SELECT * FROM osint_datasets WHERE id = ?`).get(dataset.id);
    if (!meta || meta.status !== 'ready') continue;
    const columns = xdb.prepare(`SELECT * FROM osint_columns WHERE dataset_id = ? ORDER BY ordinal`).all(dataset.id);
    if (meta.source_format === 'parquet') {
      parquetJobs.push({ meta, columns, dataset });
      continue;
    }
    let rows = [];
    const ftsTable = `${meta.table_name}_fts`;
    const hasFts = xdb.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?`).get(ftsTable);
    try {
      if (hasFts && fts) {
        rows = xdb.prepare(`
          SELECT d.* FROM ${qident(meta.table_name)} d
          JOIN ${qident(ftsTable)} f ON d._record_id = f.rowid
          WHERE ${qident(ftsTable)} MATCH ?
          LIMIT ?
        `).all(fts, cap);
      }
    } catch {
      rows = [];
    }
    if (!rows.length) {
      rows = xdb.prepare(`
        SELECT * FROM ${qident(meta.table_name)}
        WHERE lower(_fts_body) LIKE ?
        LIMIT ?
      `).all(like, cap);
    }
    for (const row of rows) hits.push(rowToRecord(row, columns, dataset));
  }
  const parquetLists = await mapPool(parquetJobs, PARQUET_CONCURRENCY, async (job) => {
    const found = await searchParquetDataset(job.meta, job.columns, q, cap);
    return found.map((h) => rowToRecord({ _record_id: h.record_id, ...h.fields }, job.columns, job.dataset));
  });
  for (const list of parquetLists) hits.push(...list);
  return { query: q, count: hits.length, hits };
}

export async function getRecord(datasetId, recordId) {
  const xdb = getExplorerDb();
  const meta = xdb.prepare(`SELECT * FROM osint_datasets WHERE id = ?`).get(datasetId);
  if (!meta || meta.status !== 'ready') throw new NotFoundError('Базу не знайдено');
  const columns = xdb.prepare(`SELECT * FROM osint_columns WHERE dataset_id = ? ORDER BY ordinal`).all(datasetId);
  if (meta.source_format === 'parquet') {
    const hit = await getParquetRecord(meta, columns, Number(recordId));
    if (!hit) throw new NotFoundError('Запис не знайдено');
    return rowToRecord({ _record_id: hit.record_id, ...hit.fields }, columns, mapDataset(meta, columns));
  }
  const row = xdb.prepare(`SELECT * FROM ${qident(meta.table_name)} WHERE _record_id = ?`).get(Number(recordId));
  if (!row) throw new NotFoundError('Запис не знайдено');
  return rowToRecord(row, columns, mapDataset(meta, columns));
}

function enqueue(jobId, work) {
  jobs.set(jobId, { id: jobId, status: 'queued', progress: 0, error: null, result: null });
  queue = queue.then(async () => {
    const job = jobs.get(jobId);
    if (!job) return;
    job.status = 'running';
    try {
      job.result = await work((n) => { job.progress = n; });
      job.status = 'done';
    } catch (err) {
      job.status = 'error';
      job.error = err instanceof ImporterError ? err.message : 'Не вдалося імпортувати файл';
    }
  });
  return jobs.get(jobId);
}

export function getJob(id) {
  const job = jobs.get(id);
  if (!job) throw new NotFoundError('Завдання не знайдено');
  return job;
}

export async function previewInboxFile(filename) {
  const safe = basename(filename);
  const path = join(config.osint.inboxDir, safe);
  if (!existsSync(path) || !supportedFilename(safe)) {
    throw new ValidationError('Файл не знайдено в inbox або формат непідтримуваний');
  }
  const source = await detectSource(path, safe, readHead(path));
  return source;
}

export function listInbox() {
  osintDir();
  return readdirSync(config.osint.inboxDir)
    .filter((name) => supportedFilename(name))
    .map((name) => {
      const path = join(config.osint.inboxDir, name);
      const st = statSync(path);
      return { filename: name, size: st.size, mtime: st.mtime.toISOString() };
    });
}

export function enqueueImport({ path, filename, name, description }) {
  if (!existsSync(path)) throw new ValidationError('Файл для імпорту не знайдено');
  const jobId = crypto.randomUUID();
  enqueue(jobId, async (onProgress) => {
    const source = await detectSource(path, filename, readHead(path));
    return importFile(getExplorerDb(), {
      path,
      filename,
      name: name || basename(filename, extname(filename)),
      description: description || '',
      source,
      onProgress,
    });
  });
  return getJob(jobId);
}

export function enqueueUpload(file, { name, description } = {}) {
  if (!file?.path) throw new ValidationError('Файл не отримано');
  if (!supportedFilename(file.originalname || file.filename)) {
    try { unlinkSync(file.path); } catch { /* ignore */ }
    throw new ValidationError('Допустимі формати: csv, txt, tsv, psv');
  }
  const dest = join(config.osint.inboxDir, `${Date.now()}-${basename(file.originalname || file.filename)}`);
  mkdirSync(config.osint.inboxDir, { recursive: true });
  copyFileSync(file.path, dest);
  try { unlinkSync(file.path); } catch { /* ignore */ }
  return enqueueImport({
    path: dest,
    filename: file.originalname || file.filename,
    name,
    description,
  });
}

export function enqueueInboxFile(filename, { name, description } = {}) {
  const safe = basename(filename);
  const path = join(config.osint.inboxDir, safe);
  if (!existsSync(path)) throw new NotFoundError('Файлу немає в inbox');
  return enqueueImport({ path, filename: safe, name, description });
}

const LOCAL_DUMP_GLOBS = [
  join(process.env.HOME || '', 'Downloads', 'DIIA_users_DB_2025', 'citizen-auditor', 'diia_citizen_db_2025.csv'),
  join(process.env.HOME || '', 'Downloads', 'express.net.ua_full_DB'),
  join(process.env.HOME || '', 'Downloads', 'Yaroslav.ua_DB_2026.zip'),
];

function collectLocalSources() {
  const extra = String(config.osint.localRoots || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const roots = [...LOCAL_DUMP_GLOBS, ...extra];
  const files = [];
  for (const root of roots) {
    if (!root || !existsSync(root)) continue;
    const st = statSync(root);
    if (st.isFile()) {
      files.push(root);
      continue;
    }
    if (st.isDirectory()) {
      for (const name of readdirSync(root)) {
        const lower = name.toLowerCase();
        if (lower.endsWith('.zip')) {
          files.push(join(root, name));
          continue;
        }
        if (!/\.(csv|tsv|psv)$/i.test(name)) continue;
        if (/thedataleak|important|join @/i.test(name)) continue;
        files.push(join(root, name));
      }
    }
  }
  return files;
}

async function extractZipCsv(zipPath, destDir) {
  const { execFile } = await import('child_process');
  const { promisify } = await import('util');
  const execFileAsync = promisify(execFile);
  mkdirSync(destDir, { recursive: true });
  await execFileAsync('unzip', ['-o', '-j', zipPath, '*.csv', '*.txt', '*.tsv', '*.psv', '-d', destDir], {
    timeout: 120_000,
  }).catch(() => execFileAsync('unzip', ['-o', '-j', zipPath, '-d', destDir], { timeout: 120_000 }));
  return readdirSync(destDir)
    .filter((name) => /\.(csv|tsv|psv)$/i.test(name) && !/thedataleak|important|join @/i.test(name))
    .map((name) => join(destDir, name));
}

export async function ingestLocalDumps() {
  osintDir();
  const parquet = syncParquetCatalog(getExplorerDb());
  const copied = [];
  for (const src of collectLocalSources()) {
    if (src.toLowerCase().endsWith('.zip')) {
      const tmp = join(config.osint.inboxDir, `_zip_${Date.now()}`);
      try {
        const extracted = await extractZipCsv(src, tmp);
        for (const file of extracted) {
          const dest = join(config.osint.inboxDir, basename(file));
          if (!existsSync(dest)) copyFileSync(file, dest);
          copied.push(dest);
        }
      } finally {
        try {
          for (const name of readdirSync(tmp)) unlinkSync(join(tmp, name));
        } catch { /* ignore */ }
      }
      continue;
    }
    const dest = join(config.osint.inboxDir, basename(src));
    if (!existsSync(dest)) copyFileSync(src, dest);
    copied.push(dest);
  }
  const jobsStarted = [];
  const seen = new Set(listDatasets({ includeFailed: true }).map((d) => d.original_filename.toLowerCase()));
  for (const path of copied) {
    const filename = basename(path);
    if (seen.has(filename.toLowerCase())) continue;
    if (!supportedFilename(filename)) continue;
    if (statSync(path).size < 200) continue;
    jobsStarted.push(enqueueImport({
      path,
      filename,
      name: filename.replace(/\.(csv|txt|tsv|psv)$/i, '').replace(/_processed$/i, ''),
    }));
    seen.add(filename.toLowerCase());
  }
  return { copied: copied.map((p) => basename(p)), jobs: jobsStarted, parquet };
}

function parseGraph(raw) {
  try {
    const graph = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) {
      return { nodes: [], edges: [] };
    }
    return {
      nodes: graph.nodes.slice(0, 400),
      edges: graph.edges.slice(0, 800),
    };
  } catch {
    return { nodes: [], edges: [] };
  }
}

export function listInvestigations(userId) {
  return db.prepare(`
    SELECT id, name, updated_at, created_at FROM osint_investigations
    WHERE user_id = ? ORDER BY updated_at DESC
  `).all(userId);
}

export function getInvestigation(userId, id) {
  const row = db.prepare(`SELECT * FROM osint_investigations WHERE id = ?`).get(id);
  if (!row || row.user_id !== userId) throw new NotFoundError('Розслідування не знайдено');
  return {
    id: row.id,
    name: row.name,
    graph: parseGraph(row.graph_json),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function createInvestigation(userId, { name } = {}) {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO osint_investigations (id, user_id, name, graph_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, userId, String(name || 'Нове розслідування').slice(0, 80), '{"nodes":[],"edges":[]}', now, now);
  return getInvestigation(userId, id);
}

export function saveInvestigation(userId, id, { name, graph } = {}) {
  const row = db.prepare(`SELECT * FROM osint_investigations WHERE id = ?`).get(id);
  if (!row || row.user_id !== userId) throw new NotFoundError('Розслідування не знайдено');
  const next = parseGraph(graph ?? row.graph_json);
  const payload = JSON.stringify(next);
  if (payload.length > MAX_GRAPH_BYTES) throw new ValidationError('Граф розслідування занадто великий');
  db.prepare(`
    UPDATE osint_investigations
    SET name = ?, graph_json = ?, updated_at = ?
    WHERE id = ?
  `).run(name != null ? String(name).slice(0, 80) : row.name, payload, new Date().toISOString(), id);
  return getInvestigation(userId, id);
}

export function deleteInvestigation(userId, id) {
  const row = db.prepare(`SELECT id, user_id FROM osint_investigations WHERE id = ?`).get(id);
  if (!row || row.user_id !== userId) throw new NotFoundError('Розслідування не знайдено');
  db.prepare(`DELETE FROM osint_investigations WHERE id = ?`).run(id);
  return { ok: true };
}

export function catalogForStudent() {
  return listDatasets().map((d) => ({
    id: d.id,
    name: d.name,
    description: d.description,
    row_count: d.row_count,
    column_count: d.column_count,
    source_format: d.source_format || 'sqlite',
    columns: d.columns.map((c) => ({
      name: c.name,
      classification: c.classification,
    })),
  }));
}

export { getExplorerDb, SUPPORTED_EXTENSIONS };
