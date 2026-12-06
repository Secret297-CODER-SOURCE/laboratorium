import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import {
  isJunkLine, maybeUrlDecode, detectDelimiter, detectHeader, parseCsvLine,
  classifyColumn, classifyValue, entityKey, detectEncoding, uniqueNames,
  importFile, detectSource,
} from '../server/services/osint-importer.service.js';
import {
  emptyGraph, addHitToGraph, extractEntitiesFromRecord, applicableTransforms,
  applyLocalTransform, layoutOrganic, detectEntityType, domainFromEmail,
  filterHitsForTransform, TRANSFORMS, MACHINES, mergeNodes, graphStats,
  searchGraph, demoGraph, setNodeType, neighborhoodIds,
} from '../public/osint-maltego.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('maltego helpers extract entities, transforms and layouts', () => {
  assert.equal(detectEntityType('ivan@lab.dev'), 'email');
  assert.equal(domainFromEmail('ivan@lab.dev'), 'lab.dev');
  const graph = emptyGraph();
  const recId = addHitToGraph(graph, {
    dataset_id: 'd1',
    dataset_name: 'lab',
    record_id: 7,
    fields: { email: 'ivan@lab.dev', phone: '380501112233', fio: 'Іван Петренко' },
    entities: [
      { type: 'email', value: 'ivan@lab.dev', column: 'email', key: 'email:ivan@lab.dev' },
      { type: 'phone', value: '380501112233', column: 'phone', key: 'phone:380501112233' },
    ],
  });
  assert.equal(recId, 'record:d1:7');
  assert.ok(graph.nodes.some((n) => n.type === 'email'));
  const record = graph.nodes.find((n) => n.id === recId);
  const extracted = extractEntitiesFromRecord(record);
  assert.ok(extracted.some((e) => e.type === 'email'));
  const ids = applicableTransforms('record').map((tr) => tr.id);
  assert.ok(ids.includes('extract'));
  assert.ok(TRANSFORMS.some((tr) => tr.id === 'search-all' && tr.default));
  const local = applyLocalTransform(graph, record, 'extract');
  assert.equal(local.local, true);
  assert.ok(local.created.length >= 1);
  layoutOrganic(graph, 800, 500);
  assert.ok(Number.isFinite(graph.nodes[0].x));
  const filtered = filterHitsForTransform([{
    entities: [{ type: 'phone', value: '1' }],
    fields: { phone: '1' },
  }, {
    entities: [{ type: 'email', value: 'a@b.c' }],
    fields: { email: 'a@b.c' },
  }], 'to-email');
  assert.equal(filtered.length, 1);
  const g2 = demoGraph();
  const stats = graphStats(g2);
  assert.ok(stats.nodes >= 4);
  assert.ok(searchGraph(g2, 'ivan@lab.dev').length >= 1);
  const keep = g2.nodes[0].id;
  const drop = g2.nodes[1].id;
  mergeNodes(g2, keep, drop);
  assert.equal(g2.nodes.some((n) => n.id === drop), false);
  const typed = setNodeType(g2, keep, 'alias');
  assert.equal(typed.type, 'alias');
  assert.ok(neighborhoodIds(g2, typed.id, 1).length >= 1);
  assert.ok(MACHINES.some((m) => m.steps.includes('search-all')));
  assert.ok(TRANSFORMS.some((tr) => tr.id === 'neighbors'));
});

test('skips telegram dump ads and dashed separators', () => {
  assert.equal(isJunkLine('Search @Thedataleaks on telegram for more.'), true);
  assert.equal(isJunkLine('Direct link: https://t.me/TheDataleaks'), true);
  assert.equal(isJunkLine('-----------------------------------------------'), true);
  assert.equal(isJunkLine('fio|dob|phone|email'), false);
  assert.equal(isJunkLine('Віра Успенська|12.10.1988|38050|a@b.c'), false);
});

test('url-decodes percent-encoded dump cells', () => {
  assert.equal(maybeUrlDecode('%D0%9A%D0%BE%D0%B6%D0%B5%D0%B2%D0%BD%D0%B8%D0%BA%D0%BE%D0%B2'), 'Кожевников');
  assert.equal(maybeUrlDecode('plain'), 'plain');
});

test('detects pipe vs comma delimiters and quoted CSV', () => {
  const pipe = detectDelimiter(['a|b|c', '1|2|3', '4|5|6']);
  assert.equal(pipe.delimiter, '|');
  const csv = detectDelimiter(['a,b,c', '1,2,3', '"x,y",2,3']);
  assert.equal(csv.delimiter, ',');
  assert.deepEqual(parseCsvLine('"x,y",2,3', ',', true), ['x,y', '2', '3']);
});

test('header detection and column classification', () => {
  assert.equal(detectHeader([
    ['fio', 'phone', 'email'],
    ['Іван Петренко', '380501112233', 'ivan@example.com'],
  ]), true);
  assert.equal(detectHeader([
    ['Іван Петренко', '380501112233', 'ivan@example.com'],
    ['Марія Коваленко', '380679998877', 'maria@example.com'],
  ]), false);
  assert.equal(classifyColumn('email', ['a@b.c', 'd@e.f']), 'email');
  assert.equal(classifyColumn('phone', ['38050111', '38067999']), 'phone');
  assert.equal(classifyColumn('phone_digits'), 'phone');
  assert.equal(classifyColumn('tg_id'), 'id');
  assert.equal(classifyColumn('Фио'), 'person');
  assert.equal(classifyColumn('pass', ['secret']), 'password');
  assert.equal(classifyValue('admin@lab.dev'), 'email');
  assert.equal(entityKey('phone', '+38 (050) 111-22-33'), 'phone:380501112233');
});

test('utf-8 BOM encoding and unique column names', () => {
  assert.equal(detectEncoding(Buffer.from([0xEF, 0xBB, 0xBF, 0x61])), 'utf-8');
  assert.deepEqual(uniqueNames(['email', 'email', '_record_id']), ['email', 'email_2', 'record_id']);
});

test('round-trip import + search body for a synthetic dump', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'osint-'));
  const file = join(dir, 'lab_dump.csv');
  writeFileSync(file, [
    'Join @TheDataleak on telegram',
    'Direct link: https://t.me/TheDataleak',
    '',
    'fio|phone|email',
    'Іван Петренко|380501112233|ivan@lab.dev',
    'Марія Коваленко|380679998877|maria@lab.dev',
  ].join('\n'), 'utf8');

  const dbPath = join(dir, 'explorer.sqlite');
  const conn = new Database(dbPath);
  conn.exec(`
    CREATE TABLE osint_datasets (
      id TEXT PRIMARY KEY, name TEXT, description TEXT DEFAULT '',
      original_filename TEXT, table_name TEXT UNIQUE, created_at TEXT, updated_at TEXT,
      row_count INTEGER DEFAULT 0, column_count INTEGER DEFAULT 0, status TEXT DEFAULT 'ready',
      source_format TEXT DEFAULT '', import_config TEXT DEFAULT '{}'
    );
    CREATE TABLE osint_columns (
      id INTEGER PRIMARY KEY AUTOINCREMENT, dataset_id TEXT, ordinal INTEGER,
      original_name TEXT, column_name TEXT, classification TEXT DEFAULT 'other'
    );
    CREATE TABLE osint_import_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT, dataset_id TEXT, imported_at TEXT,
      rows_imported INTEGER, status TEXT, error_message TEXT DEFAULT ''
    );
  `);

  const sample = readFileSync(file);
  const source = await detectSource(file, 'lab_dump.csv', sample);
  assert.equal(source.hasHeader, true);
  assert.equal(source.delimiter, '|');
  assert.ok(source.columns.some((c) => c.name === 'email'));

  const result = await importFile(conn, {
    path: file,
    filename: 'lab_dump.csv',
    name: 'lab dump',
    source,
  });
  assert.equal(result.rows, 2);
  const table = conn.prepare('SELECT table_name FROM osint_datasets WHERE id = ?').get(result.id).table_name;
  const rows = conn.prepare(`SELECT * FROM "${table}" ORDER BY _record_id`).all();
  assert.equal(rows.length, 2);
  assert.equal(rows[0].email, 'ivan@lab.dev');
  assert.match(rows[0]._fts_body, /ivan@lab\.dev/);
  conn.close();
  rmSync(dir, { recursive: true, force: true });
});

test('cabinet wires the intel lab subtab and owner catalog', () => {
  const html = readFileSync(join(root, 'public/dashboard.html'), 'utf8');
  const admin = readFileSync(join(root, 'public/admin-owner-panel.js'), 'utf8');
  const explorer = readFileSync(join(root, 'public/osint-explorer.js'), 'utf8');
  const maltego = readFileSync(join(root, 'public/osint-maltego.js'), 'utf8');
  const css = readFileSync(join(root, 'public/dashboard.css'), 'utf8');
  assert.match(html, /data-lab="osint"/);
  assert.match(html, /id="osint-explorer"/);
  assert.match(admin, /Бази розвідки/);
  assert.match(maltego, /Pivot у всі бази/);
  assert.match(explorer, /data-run/);
  assert.match(explorer, /contextmenu/);
  assert.match(explorer, /data-machine/);
  assert.match(explorer, /Collection/);
  assert.match(css, /\.ox-workstation/);
  assert.match(css, /body\.theme-flow \.ox-canvas \*/);
  assert.match(css, /\.ox-mini/);
  assert.doesNotMatch(explorer, /console\.log\(.*query/);
});

test('site image hosts DuckDB and parquet helper never takes the query on argv', () => {
  const dockerfile = readFileSync(join(root, 'Dockerfile'), 'utf8');
  const helper = readFileSync(join(root, 'server/scripts/osint-parquet-search.py'), 'utf8');
  const parquet = readFileSync(join(root, 'server/services/osint-parquet.service.js'), 'utf8');
  assert.match(dockerfile, /pip3 install[^\n]*duckdb/);
  assert.match(dockerfile, /OSINT_DUCKDB_PYTHON=python3/);
  assert.match(dockerfile, /osint-explorer/);
  assert.match(helper, /json\.load\(sys\.stdin\)/);
  assert.doesNotMatch(helper, /sys\.argv\[1\]/);
  assert.match(parquet, /isOnPath/);
});
