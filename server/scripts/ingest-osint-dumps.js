#!/usr/bin/env node
/**
 * Copy local OSINT dumps into data/osint/inbox and import them.
 * Does not print cell values, search terms, or passwords.
 */
import { mkdirSync, existsSync, readdirSync, copyFileSync, unlinkSync, statSync, openSync, readSync, closeSync } from 'fs';
import { join, basename, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execFile } from 'child_process';
import { promisify } from 'util';
import Database from 'better-sqlite3';
import { detectSource, importFile } from '../services/osint-importer.service.js';

const execFileAsync = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const inboxDir = join(root, 'data', 'osint', 'inbox');
const dbPath = join(root, 'data', 'osint', 'explorer.sqlite');
const home = process.env.HOME || '';

const SOURCES = [
  join(home, 'Downloads', 'DIIA_users_DB_2025', 'citizen-auditor', 'diia_citizen_db_2025.csv'),
  join(home, 'Downloads', 'express.net.ua_full_DB'),
  join(home, 'Downloads', 'Yaroslav.ua_DB_2026.zip'),
];

mkdirSync(inboxDir, { recursive: true });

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

function collectFiles() {
  const files = [];
  for (const src of SOURCES) {
    if (!src || !existsSync(src)) continue;
    const st = statSync(src);
    if (st.isFile()) files.push(src);
    else if (st.isDirectory()) {
      for (const name of readdirSync(src)) {
        if (!/\.(csv|tsv|psv)$/i.test(name)) continue;
        if (/thedataleak|important|join @/i.test(name)) continue;
        files.push(join(src, name));
      }
    }
  }
  return files;
}

async function extractZipCsv(zipPath) {
  const tmp = join(inboxDir, `_zip_${Date.now()}`);
  mkdirSync(tmp, { recursive: true });
  try {
    await execFileAsync('unzip', ['-o', '-j', zipPath, '*.csv', '-d', tmp], { timeout: 120_000 });
  } catch {
    await execFileAsync('unzip', ['-o', '-j', zipPath, '-d', tmp], { timeout: 120_000 });
  }
  const out = readdirSync(tmp)
    .filter((name) => /\.(csv|tsv|psv)$/i.test(name))
    .map((name) => join(tmp, name));
  return { tmp, files: out };
}

function openExplorer() {
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 60000');
  db.exec(`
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
    CREATE TABLE IF NOT EXISTS osint_import_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT, dataset_id TEXT NOT NULL, imported_at TEXT NOT NULL,
      rows_imported INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL, error_message TEXT NOT NULL DEFAULT ''
    );
  `);
  return db;
}

const copied = [];
for (const src of collectFiles()) {
  if (src.toLowerCase().endsWith('.zip')) {
    const { tmp, files } = await extractZipCsv(src);
    for (const file of files) {
      const dest = join(inboxDir, basename(file));
      if (!existsSync(dest)) copyFileSync(file, dest);
      copied.push(dest);
    }
    for (const name of readdirSync(tmp)) unlinkSync(join(tmp, name));
    continue;
  }
  const dest = join(inboxDir, basename(src));
  if (!existsSync(dest)) copyFileSync(src, dest);
  copied.push(dest);
}

console.log(`[osint] copied ${copied.length} file(s) into inbox`);

const conn = openExplorer();
const seen = new Set(
  conn.prepare('SELECT lower(original_filename) AS n FROM osint_datasets').all().map((r) => r.n),
);

let imported = 0;
for (const path of copied) {
  const filename = basename(path);
  if (seen.has(filename.toLowerCase())) continue;
  if (!/\.(csv|tsv|psv)$/i.test(filename)) continue;
  if (statSync(path).size < 200) continue;
  const name = filename.replace(/\.(csv|txt|tsv|psv)$/i, '').replace(/_processed$/i, '');
  console.log(`[osint] importing ${filename} (${Math.round(statSync(path).size / 1024 / 1024)} MB)`);
  try {
    const source = await detectSource(path, filename, readHead(path));
    const result = await importFile(conn, { path, filename, name, source });
    console.log(`[osint] ready ${result.rows} rows / ${result.columns} cols`);
    imported += 1;
    seen.add(filename.toLowerCase());
  } catch (err) {
    console.log(`[osint] failed ${filename}: ${err.message}`);
  }
}

conn.close();
console.log(`[osint] ingest finished (${imported} datasets)`);
process.exit(0);
