/**
 * Adaptive text importer for OSINT dump files (CSV / TSV / TXT / PSV).
 * Ports the Multi-Database Explorer detect/schema rules without Excel or
 * holding the whole file in RAM. Search terms and cell values are never logged.
 */

import { createReadStream } from 'fs';
import { basename, extname } from 'path';
import { TextDecoder } from 'util';

export const CHUNK_SIZE = 5000;
export const SAMPLE_LINES = 400;
export const PREVIEW_SIZE = 40;
export const SUPPORTED_EXTENSIONS = ['.csv', '.txt', '.tsv', '.psv'];
const DELIMITERS = ['|', '\t', ';', ',', ':', '~', '^'];
const JUNK_RE = /t\.me|telegram|thedataleak|patosint|purchase (the full|access)|mssg @|join @|direct link:|backup link:|want to purchase/i;
const NUMBER_RE = /^[-+]?\d[\d\s.,]*$/;
const DATE_RE = /^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}([ T]\d{1,2}:\d{2}.*)?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IPV4_RE = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const PHONE_RE = /^\+?\d[\d\s().-]{7,18}$/;
const PCT_RE = /%[0-9A-Fa-f]{2}/;

export class ImporterError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ImporterError';
  }
}

export function qident(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export function normalizeColumn(value) {
  const cleaned = String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_а-яА-ЯіІїЇєЄґҐ]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
  return cleaned || 'unnamed';
}

export function uniqueNames(names) {
  const used = new Set();
  return names.map((name) => {
    const base = normalizeColumn(name);
    let candidate = base;
    let n = 2;
    while (used.has(candidate.toLowerCase()) || candidate.toLowerCase() === '_record_id' || candidate.toLowerCase() === '_fts_body') {
      candidate = `${base}_${n}`;
      n += 1;
    }
    used.add(candidate.toLowerCase());
    return candidate;
  });
}

export function isJunkLine(line) {
  const s = String(line || '').trim();
  if (!s) return true;
  if (/^[-_=]{8,}$/.test(s)) return true;
  if (JUNK_RE.test(s)) return true;
  if (/^⚠/.test(s)) return true;
  return false;
}

export function maybeUrlDecode(value) {
  const raw = String(value ?? '');
  if (!PCT_RE.test(raw)) return raw;
  try {
    return decodeURIComponent(raw.replace(/\+/g, '%20'));
  } catch {
    return raw;
  }
}

export function detectEncoding(buf) {
  if (!buf || !buf.length) return 'utf-8';
  if (buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) return 'utf-8';
  if (buf[0] === 0xFF && buf[1] === 0xFE) return 'utf-16le';
  if (buf[0] === 0xFE && buf[1] === 0xFF) return 'utf-16be';
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    if (text.includes('\u0000')) return 'utf-16le';
    return 'utf-8';
  } catch {
    return 'windows-1251';
  }
}

export function parseCsvLine(line, delimiter, quoting = true) {
  if (!delimiter) return [String(line ?? '')];
  const out = [];
  let cur = '';
  let inQuotes = false;
  const s = String(line ?? '');
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (quoting && ch === '"') {
      if (inQuotes && s[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === delimiter && !inQuotes) {
      out.push(cur);
      cur = '';
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}

function delimiterScore(lines, delimiter) {
  const counts = [];
  for (const line of lines) {
    const row = parseCsvLine(line, delimiter);
    if (row.length) counts.push(row.length);
  }
  const multi = counts.filter((n) => n > 1);
  if (!multi.length) return { score: 0, mode: 0 };
  const freq = new Map();
  for (const n of multi) freq.set(n, (freq.get(n) || 0) + 1);
  let mode = 0;
  let best = 0;
  for (const [n, c] of freq) {
    if (c > best) {
      best = c;
      mode = n;
    }
  }
  return { score: (multi.length / counts.length) * (0.6 + 0.4 * (best / multi.length)), mode };
}

export function detectDelimiter(lines) {
  let best = { delim: '|', score: 0, mode: 0 };
  for (const delim of DELIMITERS) {
    const r = delimiterScore(lines, delim);
    if (r.score > best.score) best = { delim, score: r.score, mode: r.mode };
  }
  if (best.score < 0.45) return { delimiter: null, quoting: false };
  const quoting = lines.some((l) => l.includes('"'));
  return { delimiter: best.delim, quoting };
}

function labelKind(value) {
  const v = String(value || '').trim();
  if (!v) return 'empty';
  if (NUMBER_RE.test(v)) return 'number';
  if (DATE_RE.test(v)) return 'date';
  if (v.includes('@')) return 'email';
  if (v.length > 80) return 'long';
  return 'text';
}

export function detectHeader(rows) {
  if (!rows.length) return false;
  const cells = rows[0].map((x) => String(x || '').trim());
  const nonempty = cells.filter(Boolean);
  if (!nonempty.length || nonempty.length * 2 < cells.length) return false;
  if (!nonempty.every((c) => labelKind(c) === 'text')) return false;
  const folded = nonempty.map((c) => c.toLowerCase());
  if (new Set(folded).size !== folded.length) return false;
  if (rows.length === 1) return false;
  let contrast = 0;
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i]) continue;
    const data = rows.slice(1).map((r) => String(r[i] || '').trim()).filter(Boolean);
    if (data.length && data.filter((x) => labelKind(x) !== 'text').length * 2 > data.length) contrast += 1;
  }
  return contrast > 0;
}

export function classifyColumn(name, samples = []) {
  const key = String(name || '').toLowerCase();
  const compact = key.replace(/[^a-zа-яіїєґ0-9]/g, '');
  if (/pass|парол|hash|secret/.test(key)) return 'password';
  if (/email|mail|пошт/.test(key)) return 'email';
  if (/phone|tel|моб|телефон|msisdn|номер/.test(key) || compact.includes('phonedigits')) return 'phone';
  if (/(^|_)ip($|_|v4|addr)/.test(key) || compact === 'ip') return 'ip';
  if (/domain|host|сайт|url/.test(key)) return 'domain';
  if (/user.?name|login|логін|ник|nick|handle/.test(key)) return 'username';
  if (/fio|фио|піб|пиб|fullname|прізвищ|фамилия|surname|ім.?я|имя|first_name|last_name|fname/.test(key) || compact === 'name') return 'person';
  if (/address|адрес|вулиц/.test(key)) return 'address';
  if (/dob|birth|народж/.test(key)) return 'date';
  if (/passport|ipn|inn|edrpou|іін|інн|tg_id|userid|user_id|raw_id|raw_uid/.test(key) || compact === 'uid') return 'id';
  const nonempty = samples.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 40);
  if (nonempty.length >= 4) {
    const emails = nonempty.filter((v) => EMAIL_RE.test(v)).length;
    const phones = nonempty.filter((v) => PHONE_RE.test(v.replace(/\s/g, ''))).length;
    const ips = nonempty.filter((v) => IPV4_RE.test(v)).length;
    if (emails / nonempty.length > 0.3) return 'email';
    if (phones / nonempty.length > 0.3) return 'phone';
    if (ips / nonempty.length > 0.3) return 'ip';
  }
  return 'other';
}

export function classifyValue(value) {
  const v = String(value || '').trim();
  if (!v) return null;
  if (EMAIL_RE.test(v)) return 'email';
  if (IPV4_RE.test(v)) return 'ip';
  if (PHONE_RE.test(v) || /^\d{9,15}$/.test(v.replace(/\D/g, '')) && v.replace(/\D/g, '').length >= 9) return 'phone';
  if (/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(v) && !v.includes(' ')) return 'domain';
  return null;
}

export function entityKey(type, value) {
  const v = String(value || '').trim();
  if (type === 'phone') return `phone:${v.replace(/\D/g, '')}`;
  if (type === 'email') return `email:${v.toLowerCase()}`;
  if (type === 'ip' || type === 'domain') return `${type}:${v.toLowerCase()}`;
  return `${type}:${v.toLowerCase()}`;
}

export function supportedFilename(filename) {
  const ext = extname(filename || '').toLowerCase();
  return SUPPORTED_EXTENSIONS.includes(ext);
}

function decodeSample(buf, encoding) {
  const slice = encoding === 'utf-8' && buf[0] === 0xEF ? buf.subarray(3) : buf;
  try {
    return new TextDecoder(encoding === 'utf-16be' ? 'utf-16be' : encoding).decode(slice);
  } catch {
    return buf.toString('utf8');
  }
}

export async function readSampleLines(path, encoding, limit = SAMPLE_LINES) {
  const lines = [];
  for await (const line of iterateLines(path, encoding)) {
    if (isJunkLine(line)) continue;
    lines.push(line.replace(/\0/g, ''));
    if (lines.length >= limit) break;
  }
  return lines;
}

export async function* iterateLines(path, encoding) {
  const enc = encoding === 'utf-8-sig' ? 'utf-8' : encoding;
  const decoder = new TextDecoder(enc);
  const stream = createReadStream(path, { highWaterMark: 64 * 1024 });
  let pending = '';
  let first = true;
  for await (const chunk of stream) {
    let buf = chunk;
    if (first && encoding === 'utf-8' && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) {
      buf = buf.subarray(3);
    }
    first = false;
    pending += decoder.decode(buf, { stream: true });
    const parts = pending.split(/\r?\n/);
    pending = parts.pop() ?? '';
    for (const line of parts) yield line.replace(/\0/g, '');
  }
  pending += decoder.decode();
  if (pending) yield pending.replace(/\0/g, '');
}

export async function detectSource(path, filename, sampleBuf) {
  const ext = extname(filename || path || '').toLowerCase();
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    throw new ImporterError(`Непідтримуваний формат «${ext || '—'}». Допустимо: csv, txt, tsv, psv.`);
  }
  const encoding = detectEncoding(sampleBuf);
  const rawLines = await readSampleLines(path, encoding);
  if (!rawLines.length) throw new ImporterError('Файл порожній або містить лише службовий преамбул.');
  const { delimiter, quoting } = detectDelimiter(rawLines.slice(0, 80));
  const rows = rawLines.slice(0, 60).map((line) => parseCsvLine(line, delimiter, quoting).map(maybeUrlDecode));
  const hasHeader = detectHeader(rows);
  const header = hasHeader
    ? uniqueNames(rows[0].map((c) => c.trim() || 'column'))
    : uniqueNames(rows[0].map((_, i) => `column_${i + 1}`));
  const dataRows = hasHeader ? rows.slice(1) : rows;
  const columns = header.map((name, i) => ({
    name,
    original_name: hasHeader ? String(rows[0][i] || name) : `column_${i + 1}`,
    classification: classifyColumn(name, dataRows.map((r) => r[i])),
  }));
  return {
    kind: 'text',
    extension: ext,
    encoding,
    delimiter,
    quoting,
    hasHeader,
    columns,
    preview: dataRows.slice(0, PREVIEW_SIZE).map((row) => {
      const obj = {};
      columns.forEach((col, i) => { obj[col.name] = row[i] ?? ''; });
      return obj;
    }),
    sampleRows: dataRows.length,
    original_filename: basename(filename || path),
  };
}

export function ftsBody(values) {
  return values
    .filter((v) => v != null && String(v).trim())
    .map((v) => String(v).toLowerCase().replace(/ё/g, 'е'))
    .join(' ');
}

export async function importFile(conn, {
  path,
  filename,
  name,
  description = '',
  source,
  onProgress,
}) {
  const id = crypto.randomUUID();
  const table = `ds_${id.replace(/-/g, '').slice(0, 16)}`;
  const columns = source.columns;
  if (!columns.length) throw new ImporterError('Немає колонок для імпорту.');
  const colSql = columns.map((c) => `${qident(c.name)} TEXT`).join(', ');
  conn.exec(`
    CREATE TABLE ${qident(table)} (
      _record_id INTEGER PRIMARY KEY,
      ${colSql},
      _fts_body TEXT
    )
  `);

  const placeholders = columns.map(() => '?').concat('?').join(', ');
  const insertSql = `INSERT INTO ${qident(table)} (${columns.map((c) => qident(c.name)).join(', ')}, _fts_body) VALUES (${placeholders})`;
  const insert = conn.prepare(insertSql);
  const insertMany = conn.transaction((batch) => {
    for (const row of batch) insert.run(...row);
  });

  let skipped = source.hasHeader;
  let done = 0;
  let batch = [];
  const now = new Date().toISOString();

  conn.prepare(`
    INSERT INTO osint_datasets
      (id, name, description, original_filename, table_name, created_at, updated_at,
       row_count, column_count, status, source_format, import_config)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 'importing', ?, ?)
  `).run(
    id,
    name || basename(filename || path),
    description,
    basename(filename || path),
    table,
    now,
    now,
    columns.length,
    source.extension.replace('.', ''),
    JSON.stringify({
      encoding: source.encoding,
      delimiter: source.delimiter,
      quoting: source.quoting,
      hasHeader: source.hasHeader,
    }),
  );

  const colInsert = conn.prepare(`
    INSERT INTO osint_columns (dataset_id, ordinal, original_name, column_name, classification)
    VALUES (?, ?, ?, ?, ?)
  `);
  const saveCols = conn.transaction(() => {
    columns.forEach((col, i) => colInsert.run(id, i, col.original_name, col.name, col.classification));
  });
  saveCols();

  try {
    for await (const line of iterateLines(path, source.encoding)) {
      if (isJunkLine(line)) continue;
      if (skipped) {
        skipped = false;
        continue;
      }
      const cells = parseCsvLine(line, source.delimiter, source.quoting).map(maybeUrlDecode);
      if (!cells.some((c) => String(c).trim())) continue;
      const values = columns.map((_, i) => (i < cells.length ? cells[i] : null));
      batch.push([...values, ftsBody(values)]);
      if (batch.length >= CHUNK_SIZE) {
        insertMany(batch);
        done += batch.length;
        batch = [];
        if (onProgress) onProgress(done);
      }
    }
    if (batch.length) {
      insertMany(batch);
      done += batch.length;
      batch = [];
    }

    try {
      conn.exec(`CREATE VIRTUAL TABLE ${qident(`${table}_fts`)} USING fts5(body, tokenize='unicode61')`);
      conn.exec(`INSERT INTO ${qident(`${table}_fts`)}(rowid, body) SELECT _record_id, _fts_body FROM ${qident(table)}`);
    } catch {
      conn.exec(`CREATE INDEX IF NOT EXISTS ${qident(`${table}_fts_idx`)} ON ${qident(table)}(_fts_body)`);
    }

    conn.prepare(`
      UPDATE osint_datasets SET row_count = ?, status = 'ready', updated_at = ?
      WHERE id = ?
    `).run(done, new Date().toISOString(), id);
    conn.prepare(`
      INSERT INTO osint_import_history (dataset_id, imported_at, rows_imported, status, error_message)
      VALUES (?, ?, ?, 'success', '')
    `).run(id, new Date().toISOString(), done);
    if (onProgress) onProgress(done);
    return { id, table, rows: done, columns: columns.length };
  } catch (err) {
    conn.exec(`DROP TABLE IF EXISTS ${qident(`${table}_fts`)}`);
    conn.exec(`DROP TABLE IF EXISTS ${qident(table)}`);
    conn.prepare(`UPDATE osint_datasets SET status = 'failed', updated_at = ? WHERE id = ?`)
      .run(new Date().toISOString(), id);
    conn.prepare(`
      INSERT INTO osint_import_history (dataset_id, imported_at, rows_imported, status, error_message)
      VALUES (?, ?, ?, 'failed', ?)
    `).run(id, new Date().toISOString(), done, 'import failed');
    throw err;
  }
}
