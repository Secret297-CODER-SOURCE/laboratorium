#!/usr/bin/env node
/** Register Multi-Database Explorer parquet files in place. Does not copy data. */
import { existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import { syncParquetCatalog } from '../services/osint-parquet.service.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const osintDir = join(root, 'data', 'osint');
const dbPath = join(osintDir, 'explorer.sqlite');
mkdirSync(osintDir, { recursive: true });

const xdb = new Database(dbPath);
xdb.pragma('journal_mode = WAL');
xdb.pragma('foreign_keys = ON');
xdb.exec(`
  CREATE TABLE IF NOT EXISTS osint_datasets (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
    original_filename TEXT NOT NULL, table_name TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
    row_count INTEGER NOT NULL DEFAULT 0, column_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'ready', source_format TEXT NOT NULL DEFAULT '',
    import_config TEXT NOT NULL DEFAULT '{}'
  );
  CREATE TABLE IF NOT EXISTS osint_columns (
    id INTEGER PRIMARY KEY AUTOINCREMENT, dataset_id TEXT NOT NULL, ordinal INTEGER NOT NULL,
    original_name TEXT NOT NULL, column_name TEXT NOT NULL, classification TEXT NOT NULL DEFAULT 'other',
    FOREIGN KEY(dataset_id) REFERENCES osint_datasets(id) ON DELETE CASCADE,
    UNIQUE(dataset_id, ordinal)
  );
`);

const catalog = join(process.env.HOME || '', 'multi-database-explorer', 'data', 'catalog.sqlite');
const datasets = join(process.env.HOME || '', 'multi-database-explorer', 'data', 'datasets');
if (!existsSync(catalog) || !existsSync(datasets)) {
  process.stdout.write(`${JSON.stringify({ linked: 0, skipped: 0, error: 'external catalog missing' })}\n`);
  process.exit(0);
}

const result = syncParquetCatalog(xdb, { catalogPath: catalog, datasetsDir: datasets });
const rows = xdb.prepare(`
  SELECT name, row_count, source_format
  FROM osint_datasets
  WHERE status = 'ready'
  ORDER BY row_count DESC
`).all();
const parquet = rows.filter((r) => r.source_format === 'parquet');
const sqlite = rows.filter((r) => r.source_format !== 'parquet');
const sum = (list) => list.reduce((acc, r) => acc + (Number(r.row_count) || 0), 0);
process.stdout.write(`${JSON.stringify({
  linked: result.linked,
  skipped: result.skipped,
  parquet_datasets: parquet.length,
  parquet_rows: sum(parquet),
  sqlite_datasets: sqlite.length,
  sqlite_rows: sum(sqlite),
  catalog_rows: sum(rows),
  parquet_names: parquet.map((r) => `${r.name}:${r.row_count}`),
})}\n`);
xdb.close();
