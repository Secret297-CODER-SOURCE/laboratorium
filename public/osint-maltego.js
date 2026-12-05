/** Pure Maltego-style graph helpers for the Lab intel workstation. No DOM. */

export const ENTITY_TYPES = {
  person: { color: '#7dd3fc', icon: 'user', uk: 'Особа', en: 'Person' },
  email: { color: '#86efac', icon: 'mail', uk: 'Email', en: 'Email' },
  phone: { color: '#fcd34d', icon: 'phone', uk: 'Телефон', en: 'Phone' },
  ip: { color: '#c4b5fd', icon: 'server', uk: 'IP-адреса', en: 'IP address' },
  domain: { color: '#67e8f9', icon: 'globe', uk: 'Домен', en: 'Domain' },
  username: { color: '#fda4af', icon: 'user', uk: 'Логін', en: 'Username' },
  id: { color: '#fdba74', icon: 'lock', uk: 'Ідентифікатор', en: 'Identifier' },
  address: { color: '#f9a8d4', icon: 'pin', uk: 'Адреса', en: 'Address' },
  company: { color: '#a5b4fc', icon: 'grid', uk: 'Компанія', en: 'Company' },
  record: { color: 'var(--accent)', icon: 'database', uk: 'Запис', en: 'Record' },
  alias: { color: '#e9d5ff', icon: 'quote', uk: 'Псевдонім', en: 'Alias' },
};

export const TRANSFORMS = [
  { id: 'search-all', label: 'Pivot у всі бази', hint: 'Шукає значення в усіх обраних таблицях', types: ['*'], default: true },
  { id: 'to-records', label: 'To Records', hint: 'Знайти записи, що містять цю сутність', types: ['*'] },
  { id: 'to-email', label: 'To Email Address', hint: 'Витягнути або знайти email', types: ['person', 'record', 'username', 'phone', 'id'] },
  { id: 'to-phone', label: 'To Phone Number', hint: 'Витягнути або знайти телефон', types: ['person', 'record', 'email', 'id'] },
  { id: 'to-person', label: 'To Person', hint: 'Знайти ПІБ, пов’язані з цією сутністю', types: ['email', 'phone', 'record', 'username', 'id'] },
  { id: 'to-ip', label: 'To IP Address', hint: 'Знайти IP', types: ['person', 'record', 'username', 'email'] },
  { id: 'to-username', label: 'To Username', hint: 'Знайти логін', types: ['person', 'record', 'email', 'phone'] },
  { id: 'to-domain', label: 'To Domain', hint: 'Домен з email або запису', types: ['email', 'record', 'person'] },
  { id: 'to-id', label: 'To Identifier', hint: 'Паспорт, ІПН, договір', types: ['person', 'record', 'phone', 'email'] },
  { id: 'extract', label: 'Extract Entities', hint: 'Розкласти поля запису на сутності', types: ['record'] },
  { id: 'to-address', label: 'To Address', hint: 'Знайти адресу', types: ['person', 'record', 'company'] },
  { id: 'to-company', label: 'To Company', hint: 'Знайти компанію чи ЄДРПОУ', types: ['person', 'record', 'email'] },
  { id: 'incoming', label: 'Incoming Links', hint: 'Підсвітити вхідні зв’язки', types: ['*'], local: true },
  { id: 'outgoing', label: 'Outgoing Links', hint: 'Підсвітити вихідні зв’язки', types: ['*'], local: true },
  { id: 'neighbors', label: 'Collect Neighbors', hint: 'Підсвітити сусідів 1-го рівня', types: ['*'], local: true },
];

export const MACHINES = [
  { id: 'person-osint', label: 'Person OSINT', hint: 'Email → телефон → логін → pivot', types: ['person', 'record', 'alias'], steps: ['to-email', 'to-phone', 'to-username', 'search-all'] },
  { id: 'email-osint', label: 'Email OSINT', hint: 'Особа → домен → логін → pivot', types: ['email'], steps: ['to-person', 'to-domain', 'to-username', 'search-all'] },
  { id: 'phone-osint', label: 'Phone OSINT', hint: 'Особа → email → pivot', types: ['phone'], steps: ['to-person', 'to-email', 'search-all'] },
  { id: 'record-explode', label: 'Explode Record', hint: 'Розкласти запис і прогнати pivot', types: ['record'], steps: ['extract', 'search-all'] },
];

const TYPE_FROM_CLASS = {
  person: 'person', email: 'email', phone: 'phone', ip: 'ip',
  domain: 'domain', username: 'username', id: 'id', address: 'address',
  company: 'company',
};

export function emptyGraph() {
  return { nodes: [], edges: [] };
}

export function entityKey(type, value) {
  const v = String(value || '').trim();
  if (type === 'phone') return `phone:${v.replace(/\D/g, '')}`;
  if (type === 'email' || type === 'domain' || type === 'ip' || type === 'username') {
    return `${type}:${v.toLowerCase()}`;
  }
  return `${type}:${v.toLowerCase()}`;
}

export function detectEntityType(value) {
  const v = String(value || '').trim();
  if (!v) return null;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'email';
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(v)) return 'ip';
  if (/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(v) && !v.includes(' ')) return 'domain';
  const digits = v.replace(/\D/g, '');
  if ((/^\+?\d[\d\s().-]{7,18}$/.test(v) || digits.length >= 9) && digits.length <= 15) return 'phone';
  return null;
}

export function domainFromEmail(value) {
  const v = String(value || '');
  const at = v.lastIndexOf('@');
  return at > 0 ? v.slice(at + 1).toLowerCase() : '';
}

export function applicableTransforms(type) {
  return TRANSFORMS.filter((tr) => tr.types.includes('*') || tr.types.includes(type));
}

export function defaultTransform(type) {
  if (type === 'record') return TRANSFORMS.find((tr) => tr.id === 'extract');
  return TRANSFORMS.find((tr) => tr.default) || TRANSFORMS[0];
}

export function upsertNode(graph, node) {
  const g = graph || emptyGraph();
  const existing = g.nodes.find((n) => n.id === node.id);
  if (existing) {
    Object.assign(existing, node, {
      x: existing.x ?? node.x,
      y: existing.y ?? node.y,
      notes: node.notes ?? existing.notes,
      starred: node.starred ?? existing.starred,
    });
    return existing;
  }
  const count = g.nodes.length;
  const angle = (count * 2.39996) % (Math.PI * 2);
  const radius = 90 + Math.floor(count / 7) * 78;
  g.nodes.push({
    notes: '',
    starred: false,
    x: 480 + Math.cos(angle) * radius,
    y: 280 + Math.sin(angle) * radius * 0.72,
    ...node,
  });
  return g.nodes[g.nodes.length - 1];
}

export function upsertEdge(graph, from, to, label) {
  const g = graph || emptyGraph();
  if (!from || !to || from === to) return null;
  const found = g.edges.find((e) => e.from === from && e.to === to);
  if (found) {
    if (label && !found.label) found.label = label;
    return found;
  }
  const edge = { from, to, label: label || '' };
  g.edges.push(edge);
  return edge;
}

export function removeNode(graph, id) {
  graph.nodes = graph.nodes.filter((n) => n.id !== id);
  graph.edges = graph.edges.filter((e) => e.from !== id && e.to !== id);
}

export function linkedIds(graph, id, direction = 'both') {
  const ids = new Set();
  for (const e of graph.edges || []) {
    if ((direction === 'both' || direction === 'out') && e.from === id) ids.add(e.to);
    if ((direction === 'both' || direction === 'in') && e.to === id) ids.add(e.from);
  }
  return [...ids];
}

export function extractEntitiesFromRecord(node) {
  const fields = node?.fields || {};
  const out = [];
  for (const [column, raw] of Object.entries(fields)) {
    const value = String(raw || '').trim();
    if (!value || value.length > 180) continue;
    const col = column.toLowerCase();
    let guessed = TYPE_FROM_CLASS[col] || detectEntityType(value);
    if (!guessed && /fio|піб|пиб|fullname|прізвищ|surname/.test(col)) guessed = 'person';
    if (!guessed && /addr|вулиц|адрес/.test(col)) guessed = 'address';
    if (!guessed && /company|орган|edrpou/.test(col)) guessed = 'company';
    const type = guessed;
    if (!type || type === 'record') continue;
    if (type === 'email') {
      const domain = domainFromEmail(value);
      out.push({ type: 'email', value, column, id: entityKey('email', value) });
      if (domain) out.push({ type: 'domain', value: domain, column, id: entityKey('domain', domain) });
      continue;
    }
    out.push({ type, value, column, id: entityKey(type, value) });
  }
  const seen = new Set();
  return out.filter((ent) => {
    if (seen.has(ent.id)) return false;
    seen.add(ent.id);
    return true;
  });
}

export function addHitToGraph(graph, hit, sourceId = null) {
  const recId = `record:${hit.dataset_id}:${hit.record_id}`;
  upsertNode(graph, {
    id: recId,
    type: 'record',
    label: `${hit.dataset_name} #${hit.record_id}`,
    dataset_id: hit.dataset_id,
    record_id: hit.record_id,
    fields: hit.fields,
    value: '',
  });
  if (sourceId) upsertEdge(graph, sourceId, recId, 'found in');
  const entities = (hit.entities && hit.entities.length)
    ? hit.entities.map((ent) => ({
      type: ent.type,
      value: ent.value,
      column: ent.column,
      id: ent.key || entityKey(ent.type, ent.value),
    }))
    : extractEntitiesFromRecord({ fields: hit.fields });
  for (const ent of entities) {
    upsertNode(graph, {
      id: ent.id,
      type: ent.type,
      label: String(ent.value).slice(0, 80),
      value: ent.value,
    });
    upsertEdge(graph, recId, ent.id, ent.column || ent.type);
    if (sourceId && sourceId !== recId) upsertEdge(graph, sourceId, ent.id, ent.type);
  }
  return recId;
}

export function addManualEntity(graph, { type, value }) {
  const kind = type || detectEntityType(value) || 'alias';
  const id = entityKey(kind, value);
  upsertNode(graph, {
    id,
    type: kind,
    label: String(value).slice(0, 80),
    value,
  });
  return id;
}

function typeFilter(transformId) {
  const map = {
    'to-email': 'email',
    'to-phone': 'phone',
    'to-person': 'person',
    'to-ip': 'ip',
    'to-username': 'username',
    'to-domain': 'domain',
    'to-id': 'id',
    'to-address': 'address',
    'to-company': 'company',
  };
  return map[transformId] || null;
}

export function transformQuery(node, transformId) {
  if (transformId === 'extract' || transformId === 'incoming' || transformId === 'outgoing') return null;
  if (transformId === 'to-domain' && node.type === 'email') {
    return domainFromEmail(node.value || node.label) || node.value || node.label;
  }
  return String(node.value || node.label || '').trim();
}

export function filterHitsForTransform(hits, transformId) {
  const want = typeFilter(transformId);
  if (!want) return hits;
  return (hits || []).filter((hit) => (hit.entities || []).some((e) => e.type === want)
    || Object.entries(hit.fields || {}).some(([k, v]) => {
      const col = k.toLowerCase();
      if (want === 'email') return col.includes('mail') || String(v).includes('@');
      if (want === 'phone') return col.includes('phone') || col.includes('tel');
      if (want === 'person') return col.includes('fio') || col.includes('name') || col.includes('піб');
      if (want === 'ip') return col === 'ip' || col.includes('ip_');
      if (want === 'username') return col.includes('user') || col.includes('login') || col.includes('name');
      if (want === 'domain') return col.includes('domain') || col.includes('host');
      if (want === 'id') return col.includes('passport') || col.includes('ipn') || col.includes('inn');
      if (want === 'address') return col.includes('addr') || col.includes('вулиц') || col.includes('адрес');
      if (want === 'company') return col.includes('company') || col.includes('орган') || col.includes('edrpou');
      return false;
    }));
}

export function applyLocalTransform(graph, node, transformId) {
  if (transformId === 'extract') {
    const created = [];
    for (const ent of extractEntitiesFromRecord(node)) {
      upsertNode(graph, {
        id: ent.id,
        type: ent.type,
        label: String(ent.value).slice(0, 80),
        value: ent.value,
      });
      upsertEdge(graph, node.id, ent.id, ent.column || ent.type);
      created.push(ent.id);
    }
    return { local: true, created };
  }
  if (transformId === 'incoming' || transformId === 'outgoing' || transformId === 'neighbors') {
    const dir = transformId === 'incoming' ? 'in' : transformId === 'outgoing' ? 'out' : 'both';
    return { local: true, highlight: linkedIds(graph, node.id, dir) };
  }
  return { local: false, query: transformQuery(node, transformId), filter: typeFilter(transformId) };
}

export function cloneGraph(graph) {
  return JSON.parse(JSON.stringify(graph || emptyGraph()));
}

export function graphStats(graph) {
  const nodes = graph?.nodes || [];
  const types = {};
  for (const n of nodes) types[n.type] = (types[n.type] || 0) + 1;
  return {
    nodes: nodes.length,
    edges: (graph?.edges || []).length,
    types,
    starred: nodes.filter((n) => n.starred).length,
  };
}

export function searchGraph(graph, q) {
  const s = String(q || '').trim().toLowerCase();
  if (!s) return [];
  return (graph?.nodes || []).filter((n) => {
    if (String(n.label || '').toLowerCase().includes(s)) return true;
    if (String(n.value || '').toLowerCase().includes(s)) return true;
    if (String(n.type || '').toLowerCase().includes(s)) return true;
    return Object.values(n.fields || {}).some((v) => String(v).toLowerCase().includes(s));
  });
}

export function neighborhoodIds(graph, id, depth = 1) {
  const out = new Set([id]);
  let frontier = [id];
  for (let d = 0; d < depth; d += 1) {
    const next = [];
    for (const cur of frontier) {
      for (const n of linkedIds(graph, cur, 'both')) {
        if (out.has(n)) continue;
        out.add(n);
        next.push(n);
      }
    }
    frontier = next;
  }
  return [...out];
}

export function mergeNodes(graph, keepId, dropId) {
  if (!graph || keepId === dropId) return null;
  const keep = graph.nodes.find((n) => n.id === keepId);
  const drop = graph.nodes.find((n) => n.id === dropId);
  if (!keep || !drop) return null;
  for (const e of graph.edges) {
    if (e.from === dropId) e.from = keepId;
    if (e.to === dropId) e.to = keepId;
  }
  const seen = new Set();
  graph.edges = graph.edges.filter((e) => {
    if (e.from === e.to) return false;
    const key = `${e.from}->${e.to}:${e.label || ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (drop.notes && !keep.notes) keep.notes = drop.notes;
  if (drop.starred) keep.starred = true;
  if (drop.fields) keep.fields = { ...(keep.fields || {}), ...drop.fields };
  graph.nodes = graph.nodes.filter((n) => n.id !== dropId);
  return keep;
}

export function setNodeType(graph, id, type) {
  const node = graph?.nodes.find((n) => n.id === id);
  if (!node || !ENTITY_TYPES[type]) return null;
  const value = node.value || node.label;
  const nextId = entityKey(type, value);
  if (nextId !== id) {
    for (const e of graph.edges) {
      if (e.from === id) e.from = nextId;
      if (e.to === id) e.to = nextId;
    }
    node.id = nextId;
  }
  node.type = type;
  return node;
}

export function layoutForce(graph, width = 960, height = 560, iterations = 48) {
  const nodes = graph.nodes || [];
  if (nodes.length < 2) return;
  const idx = new Map(nodes.map((n, i) => [n.id, i]));
  for (let k = 0; k < iterations; k += 1) {
    const fx = nodes.map(() => 0);
    const fy = nodes.map(() => 0);
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const dx = nodes[j].x - nodes[i].x;
        const dy = nodes[j].y - nodes[i].y;
        const d2 = dx * dx + dy * dy || 1;
        const f = 2200 / d2;
        fx[i] -= f * dx;
        fy[i] -= f * dy;
        fx[j] += f * dx;
        fy[j] += f * dy;
      }
    }
    for (const e of graph.edges || []) {
      const i = idx.get(e.from);
      const j = idx.get(e.to);
      if (i == null || j == null) continue;
      const dx = nodes[j].x - nodes[i].x;
      const dy = nodes[j].y - nodes[i].y;
      fx[i] += dx * 0.045;
      fy[i] += dy * 0.045;
      fx[j] -= dx * 0.045;
      fy[j] -= dy * 0.045;
    }
    const cx = width / 2;
    const cy = height / 2;
    nodes.forEach((n, i) => {
      fx[i] += (cx - n.x) * 0.012;
      fy[i] += (cy - n.y) * 0.012;
      n.x += Math.max(-28, Math.min(28, fx[i]));
      n.y += Math.max(-28, Math.min(28, fy[i]));
    });
  }
}

export function applyNamedLayout(graph, kind, rootId, width, height) {
  if (kind === 'circular') layoutCircular(graph, width, height);
  else if (kind === 'tree') layoutHierarchical(graph, rootId, width, height);
  else if (kind === 'block') layoutBlock(graph, width, height);
  else if (kind === 'force') layoutForce(graph, width, height);
  else layoutOrganic(graph, width, height);
}

export function demoGraph() {
  const g = emptyGraph();
  const person = addManualEntity(g, { type: 'person', value: 'Іван Петренко' });
  addHitToGraph(g, {
    dataset_id: 'demo-diia',
    dataset_name: 'DIIA',
    record_id: 42,
    fields: {
      fio: 'Іван Петренко',
      email: 'ivan@lab.dev',
      phone: '+380501112233',
      ip: '10.8.0.14',
      domain: 'lab.dev',
    },
    entities: [
      { type: 'person', value: 'Іван Петренко', column: 'fio' },
      { type: 'email', value: 'ivan@lab.dev', column: 'email' },
      { type: 'phone', value: '+380501112233', column: 'phone' },
      { type: 'ip', value: '10.8.0.14', column: 'ip' },
      { type: 'domain', value: 'lab.dev', column: 'domain' },
    ],
  }, person);
  layoutOrganic(g, 920, 540);
  return g;
}

export function layoutOrganic(graph, width = 960, height = 560) {
  const nodes = graph.nodes || [];
  if (!nodes.length) return;
  const cx = width / 2;
  const cy = height / 2;
  nodes.forEach((n, i) => {
    const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    const ring = 70 + Math.floor(i / 10) * 86;
    n.x = cx + Math.cos(angle) * ring;
    n.y = cy + Math.sin(angle) * ring * 0.78;
  });
}

export function layoutCircular(graph, width = 960, height = 560) {
  const groups = {};
  for (const n of graph.nodes || []) {
    (groups[n.type] ||= []).push(n);
  }
  const types = Object.keys(groups);
  const cx = width / 2;
  const cy = height / 2;
  types.forEach((type, ti) => {
    const ring = 80 + ti * 78;
    const items = groups[type];
    items.forEach((n, i) => {
      const angle = (i / Math.max(items.length, 1)) * Math.PI * 2 - Math.PI / 2;
      n.x = cx + Math.cos(angle) * ring;
      n.y = cy + Math.sin(angle) * ring * 0.82;
    });
  });
}

export function layoutHierarchical(graph, rootId, width = 960, height = 560) {
  const nodes = graph.nodes || [];
  if (!nodes.length) return;
  const root = nodes.find((n) => n.id === rootId) || nodes.find((n) => n.starred) || nodes[0];
  const depth = new Map([[root.id, 0]]);
  const queue = [root.id];
  while (queue.length) {
    const id = queue.shift();
    const d = depth.get(id);
    for (const next of linkedIds(graph, id, 'both')) {
      if (depth.has(next)) continue;
      depth.set(next, d + 1);
      queue.push(next);
    }
  }
  const layers = [];
  for (const n of nodes) {
    const d = depth.has(n.id) ? depth.get(n.id) : 99;
    (layers[d] ||= []).push(n);
  }
  layers.forEach((layer, d) => {
    layer.forEach((n, i) => {
      const span = Math.max(layer.length - 1, 1);
      n.x = 80 + (i / span) * (width - 160);
      n.y = 70 + d * 110;
    });
  });
}

export function layoutBlock(graph, width = 960, height = 560) {
  const groups = {};
  for (const n of graph.nodes || []) (groups[n.type] ||= []).push(n);
  const types = Object.keys(groups);
  const cols = Math.max(types.length, 1);
  const colW = (width - 80) / cols;
  types.forEach((type, ti) => {
    groups[type].forEach((n, i) => {
      n.x = 60 + ti * colW + colW / 2;
      n.y = 70 + (i % 8) * 70 + Math.floor(i / 8) * 8;
    });
  });
  void height;
}

export function graphBounds(graph, pad = 80) {
  const nodes = graph.nodes || [];
  if (!nodes.length) return { minX: 0, minY: 0, maxX: 960, maxY: 560, width: 960, height: 560 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    minX = Math.min(minX, n.x);
    minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x);
    maxY = Math.max(maxY, n.y);
  }
  return {
    minX: minX - pad,
    minY: minY - pad,
    maxX: maxX + pad,
    maxY: maxY + pad,
    width: (maxX - minX) + pad * 2,
    height: (maxY - minY) + pad * 2,
  };
}

export function exportGraphJson(graph, name = 'investigation') {
  return JSON.stringify({ name, exported_at: new Date().toISOString(), graph }, null, 2);
}

export function exportGraphCsv(graph) {
  const header = 'type,label,value,starred,notes,id';
  const rows = (graph.nodes || []).map((n) => [n.type, n.label, n.value || '', n.starred ? '1' : '0', n.notes || '', n.id]
    .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
  return [header, ...rows].join('\n');
}

export function fitTransform(bounds, viewW, viewH, { maxZoom = 1.8, minZoom = 0.28 } = {}) {
  const zoom = Math.max(minZoom, Math.min(maxZoom, Math.min(viewW / bounds.width, viewH / bounds.height)));
  const panX = (viewW - bounds.width * zoom) / 2 - bounds.minX * zoom;
  const panY = (viewH - bounds.height * zoom) / 2 - bounds.minY * zoom;
  return { zoom, panX, panY };
}
