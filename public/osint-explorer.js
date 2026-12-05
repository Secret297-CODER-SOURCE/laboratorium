import { api } from '/auth.js';
import { icon } from '/icons.js';
import { t } from '/i18n.js';
import { showPrompt, showConfirm } from '/dialog.js';
import {
  ENTITY_TYPES, TRANSFORMS, MACHINES, emptyGraph, applicableTransforms, defaultTransform,
  upsertNode, upsertEdge, removeNode, addHitToGraph, addManualEntity, applyLocalTransform,
  filterHitsForTransform, applyNamedLayout, graphBounds, exportGraphJson, exportGraphCsv,
  fitTransform, detectEntityType, cloneGraph, graphStats, searchGraph, neighborhoodIds,
  mergeNodes, setNodeType, demoGraph,
} from '/osint-maltego.js';

let state = {
  datasets: [],
  selected: new Set(),
  investigations: [],
  investigation: null,
  hits: [],
  activeId: null,
  activeEdge: null,
  picked: new Set(),
  hiddenTypes: new Set(),
  highlight: new Set(),
  query: '',
  find: '',
  searching: false,
  transformId: null,
  history: [],
  panX: 0,
  panY: 0,
  zoom: 1,
  drag: null,
  pan: null,
  box: null,
  link: null,
  menu: null,
  undo: [],
  tray: 'hits',
  demo: false,
};

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function graph() {
  if (!state.investigation) state.investigation = { graph: emptyGraph() };
  if (!state.investigation.graph) state.investigation.graph = emptyGraph();
  return state.investigation.graph;
}

function typeMeta(type) {
  return ENTITY_TYPES[type] || ENTITY_TYPES.alias;
}

function typeLabel(type) {
  return t(typeMeta(type).uk);
}

function activeNode() {
  return graph().nodes.find((n) => n.id === state.activeId) || null;
}

function colorOf(type) {
  const c = typeMeta(type).color;
  return c === 'var(--accent)' ? (getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#00ff88') : c;
}

function isTyping(el) {
  const tag = el?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable;
}

function cssSel(id) {
  return (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(id) : String(id).replace(/"/g, '\\"');
}

export function renderOsintShell() {
  const types = Object.entries(ENTITY_TYPES).map(([id, meta]) => `
    <button type="button" class="ox-type-chip" data-add-type="${id}" title="${esc(t(meta.uk))}" style="--ox-c:${meta.color}">
      ${icon(meta.icon, 'ico ico--sm')}<span>${esc(t(meta.uk))}</span>
    </button>`).join('');
  const machines = MACHINES.map((m) => `
    <button type="button" class="ox-machine" data-machine="${m.id}" title="${esc(t(m.hint))}">
      ${icon('zap', 'ico ico--sm')}<span>${esc(t(m.label))}</span>
    </button>`).join('');

  return `
    <div class="ox-workstation" tabindex="0">
      <div class="ox-topbar">
        <label class="ox-inv">
          <span>${t('Граф')}</span>
          <select data-ox="investigation"></select>
        </label>
        <button type="button" class="ox-icon-btn" data-ox="new-inv" title="${esc(t('Нове розслідування'))}">${icon('plus', 'ico ico--sm')}</button>
        <button type="button" class="ox-icon-btn" data-ox="rename-inv" title="${esc(t('Перейменувати'))}">${icon('edit', 'ico ico--sm')}</button>
        <form class="ox-search" data-ox="search-form">
          <span class="ox-search-ico">${icon('search', 'ico ico--sm')}</span>
          <input type="search" data-ox="query" placeholder="${esc(t('Насіння: email, телефон, ПІБ, IP…'))}" autocomplete="off" spellcheck="false">
          <button type="submit" class="btn btn--primary btn--sm">${t('Шукати')}</button>
        </form>
        <label class="ox-find">
          <span class="ox-search-ico">${icon('target', 'ico ico--sm')}</span>
          <input type="search" data-ox="find" placeholder="${esc(t('Знайти на графі'))}" autocomplete="off">
        </label>
        <div class="ox-tools" role="toolbar" aria-label="${esc(t('Інструменти графа'))}">
          <button type="button" class="ox-icon-btn" data-layout="organic" title="Organic">${icon('activity', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-layout="circular" title="Circular">${icon('target', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-layout="tree" title="Hierarchical">${icon('list', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-layout="block" title="Block">${icon('grid', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-layout="force" title="Force">${icon('share', 'ico ico--sm')}</button>
          <span class="ox-sep"></span>
          <button type="button" class="ox-icon-btn" data-ox="zoom-out" title="Zoom out">${icon('minus', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-ox="fit" title="${esc(t('Вмістити'))}">${icon('search', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-ox="zoom-in" title="Zoom in">${icon('plus', 'ico ico--sm')}</button>
          <span class="ox-sep"></span>
          <button type="button" class="ox-icon-btn" data-ox="undo" title="${esc(t('Скасувати'))}">${icon('history', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-ox="export-json" title="JSON">${icon('download', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-ox="export-csv" title="CSV">${icon('file', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-ox="export-png" title="PNG">${icon('image', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-ox="help" title="${esc(t('Клавіші'))}">${icon('info', 'ico ico--sm')}</button>
          <button type="button" class="ox-icon-btn" data-ox="clear" title="${esc(t('Очистити граф'))}">${icon('trash', 'ico ico--sm')}</button>
        </div>
      </div>
      <div class="ox-body">
        <aside class="ox-rail" aria-label="${esc(t('Палітра'))}">
          <section>
            <h3>${t('Сутність')}</h3>
            <div class="ox-type-grid">${types}</div>
          </section>
          <section>
            <h3>${t('Фільтр типів')}</h3>
            <div class="ox-legend" data-ox="legend"></div>
          </section>
          <section>
            <h3>${t('Machines')}</h3>
            <div class="ox-machines">${machines}</div>
          </section>
          <section>
            <h3>${t('Бази')}</h3>
            <div data-ox="datasets" class="ox-datasets"></div>
          </section>
        </aside>
        <div class="ox-stage" data-ox="stage">
          <div class="ox-scan" aria-hidden="true"></div>
          <svg class="ox-canvas" data-ox="canvas" role="application" aria-label="${esc(t('Граф розслідування'))}">
            <defs>
              <filter id="ox-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.4" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <marker id="ox-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="color-mix(in srgb, var(--accent) 70%, #889)"/>
              </marker>
              <pattern id="ox-dots" width="22" height="22" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="0.7" fill="rgba(255,255,255,.09)"/>
              </pattern>
              <radialGradient id="ox-vignette" cx="50%" cy="45%" r="70%">
                <stop offset="0%" stop-color="rgba(0,0,0,0)"/>
                <stop offset="100%" stop-color="rgba(0,0,0,.45)"/>
              </radialGradient>
            </defs>
            <rect class="ox-grid" width="100%" height="100%" fill="url(#ox-dots)"/>
            <rect width="100%" height="100%" fill="url(#ox-vignette)" pointer-events="none"/>
            <g data-ox="world"></g>
          </svg>
          <svg class="ox-overlay" data-ox="overlay" aria-hidden="true">
            <line data-ox="rubber" class="ox-rubber" hidden/>
          </svg>
          <div class="ox-marquee" data-ox="marquee" hidden></div>
          <div class="ox-hud" data-ox="hud"></div>
          <svg class="ox-mini" data-ox="mini" aria-label="${esc(t('Міні-карта'))}"></svg>
          <p class="ox-hint" data-ox="hint">${t('Додайте насіння, клікніть вузол, ПКМ — Run Transform. Shift — мультивибір, Alt — зв’язок.')}</p>
          <div class="ox-tip" data-ox="tip" hidden></div>
          <div class="ox-toast" data-ox="toast" hidden></div>
          <div class="ox-run" data-ox="run" hidden>
            ${icon('loader', 'ico ox-spin')}
            <span data-ox="run-label">${t('Run Transform')}</span>
          </div>
          <div class="ox-keys" data-ox="keys" hidden>
            <h4>${t('Клавіші')}</h4>
            <ul>
              <li><kbd>click</kbd> ${t('Обрати вузол')}</li>
              <li><kbd>Shift</kbd> ${t('Мультивибір / рамка')}</li>
              <li><kbd>Alt</kbd> ${t('Зв’язати вузли')}</li>
              <li><kbd>dblclick</kbd> ${t('Типовий трансформ')}</li>
              <li><kbd>ПКМ</kbd> Run Transform</li>
              <li><kbd>Del</kbd> ${t('Прибрати з графа')}</li>
              <li><kbd>+</kbd>/<kbd>-</kbd>/<kbd>F</kbd> zoom / fit</li>
              <li><kbd>Ctrl</kbd>+<kbd>Z</kbd> ${t('Скасувати')}</li>
              <li><kbd>I</kbd> ${t('Ізолювати')}</li>
              <li><kbd>M</kbd> ${t('Злити')}</li>
              <li><kbd>/</kbd> ${t('Знайти на графі')}</li>
            </ul>
          </div>
          <div class="ox-menu" data-ox="menu" hidden></div>
        </div>
        <aside class="ox-inspector" data-ox="detail"></aside>
      </div>
      <div class="ox-tray">
        <div class="ox-tray-tabs">
          <button type="button" class="ox-tray-tab is-active" data-tray="hits">${t('Transform Output')}</button>
          <button type="button" class="ox-tray-tab" data-tray="collection">${t('Collection')}</button>
          <button type="button" class="ox-tray-tab" data-tray="history">${t('Історія')}</button>
        </div>
        <div class="ox-hits" data-ox="hits"></div>
        <div class="ox-collection" data-ox="collection" hidden></div>
        <div class="ox-history" data-ox="history" hidden></div>
      </div>
    </div>
  `;
}

function snapshot() {
  state.undo.push(cloneGraph(graph()));
  if (state.undo.length > 30) state.undo.shift();
}

function undo() {
  const prev = state.undo.pop();
  if (!prev) return;
  state.investigation.graph = prev;
  state.activeId = state.activeId && prev.nodes.some((n) => n.id === state.activeId) ? state.activeId : null;
  state.picked = new Set([...state.picked].filter((id) => prev.nodes.some((n) => n.id === id)));
  renderAllGraph();
  persist();
}

async function persist() {
  if (state.demo || !state.investigation?.id) return;
  try {
    const saved = await api(`/lab/osint/investigations/${state.investigation.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: state.investigation.name, graph: graph() }),
    });
    state.investigation = saved.investigation;
  } catch { /* keep local graph */ }
}

function worldEl() {
  return document.querySelector('[data-ox="world"]');
}

function applyView() {
  const world = worldEl();
  if (world) world.setAttribute('transform', `translate(${state.panX} ${state.panY}) scale(${state.zoom})`);
  renderHud();
  renderMinimap();
}

function clientToWorld(svg, clientX, clientY) {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: clientX, y: clientY };
  const p = pt.matrixTransform(ctm.inverse());
  return {
    x: (p.x - state.panX) / state.zoom,
    y: (p.y - state.panY) / state.zoom,
  };
}

function visibleNodes() {
  return graph().nodes.filter((n) => !state.hiddenTypes.has(n.type));
}

function renderDatasets() {
  const el = document.querySelector('[data-ox="datasets"]');
  if (!el) return;
  if (!state.datasets.length) {
    el.innerHTML = `<p class="empty-state">${t('Власник ще не додав жодної бази.')}</p>`;
    return;
  }
  el.innerHTML = state.datasets.map((d) => `
    <label class="ox-db">
      <input type="checkbox" value="${esc(d.id)}" ${state.selected.has(d.id) ? 'checked' : ''}>
      <span>
        <strong>${esc(d.name)}</strong>
        <small>${Number(d.row_count).toLocaleString('uk-UA')}${d.source_format === 'parquet' ? ' · archive' : ''}</small>
      </span>
    </label>
  `).join('');
}

function renderInvestigations() {
  const sel = document.querySelector('[data-ox="investigation"]');
  if (!sel) return;
  sel.innerHTML = state.investigations.map((inv) =>
    `<option value="${esc(inv.id)}" ${state.investigation?.id === inv.id ? 'selected' : ''}>${esc(inv.name)}</option>`,
  ).join('') || `<option value="">${t('Немає розслідувань')}</option>`;
}

function renderLegend() {
  const el = document.querySelector('[data-ox="legend"]');
  if (!el) return;
  const stats = graphStats(graph());
  el.innerHTML = Object.entries(ENTITY_TYPES).map(([id, meta]) => {
    const count = stats.types[id] || 0;
    const off = state.hiddenTypes.has(id);
    return `<button type="button" class="ox-legend-chip${off ? ' is-off' : ''}" data-filter-type="${id}" style="--ox-c:${meta.color}" aria-pressed="${off ? 'false' : 'true'}">
      <i></i><span>${esc(t(meta.uk))}</span><em>${count}</em>
    </button>`;
  }).join('');
}

function renderHud() {
  const el = document.querySelector('[data-ox="hud"]');
  if (!el) return;
  const stats = graphStats(graph());
  const pick = state.picked.size || (state.activeId ? 1 : 0);
  el.innerHTML = `
    <button type="button" data-ox="fit">${Math.round(state.zoom * 100)}%</button>
    <span>${stats.nodes} ${t('вузлів')}</span>
    <span>${stats.edges} ${t('зв’язків')}</span>
    <span>${pick} ${t('обрано')}</span>
  `;
}

function edgePath(a, b) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 - 18;
  return `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
}

function iconInner(name) {
  return icon(name, '').replace(/<svg[^>]*>|<\/svg>/g, '');
}

function renderCanvas() {
  const world = worldEl();
  const svg = document.querySelector('[data-ox="canvas"]');
  const hint = document.querySelector('[data-ox="hint"]');
  if (!world || !svg) return;
  const g = graph();
  if (hint) hint.hidden = g.nodes.length > 0;
  const visible = new Set(visibleNodes().map((n) => n.id));
  const byId = new Map(g.nodes.map((n) => [n.id, n]));
  const edges = g.edges.map((e, i) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b || !visible.has(a.id) || !visible.has(b.id)) return '';
    const hot = state.highlight.has(e.from) || state.highlight.has(e.to)
      || state.activeId === e.from || state.activeId === e.to
      || state.activeEdge === i;
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2 - 16;
    const label = (e.label && hot) ? `<text x="${midX}" y="${midY}" class="ox-edge-label">${esc(String(e.label).slice(0, 18))}</text>` : '';
    return `<g class="ox-edge-g${hot ? ' is-hot' : ''}" data-edge="${i}">
      <path d="${edgePath(a, b)}" class="ox-edge-hit"/>
      <path d="${edgePath(a, b)}" class="ox-edge"/>
      ${label}
    </g>`;
  }).join('');
  const nodes = visibleNodes().map((n) => {
    const meta = typeMeta(n.type);
    const color = colorOf(n.type);
    const active = state.activeId === n.id ? ' is-active' : '';
    const hot = state.highlight.has(n.id) ? ' is-hot' : '';
    const star = n.starred ? ' is-starred' : '';
    const picked = state.picked.has(n.id) ? ' is-picked' : '';
    const label = String(n.label || '').slice(0, 22);
    const starMark = n.starred
      ? '<polygon class="ox-star" points="12,-30 14,-24 20,-24 15,-20 17,-14 12,-18 7,-14 9,-20 4,-24 10,-24"/>'
      : '';
    return `<g class="ox-node${active}${hot}${star}${picked}" data-node="${esc(n.id)}" transform="translate(${n.x},${n.y})" tabindex="0" role="button" aria-label="${esc(typeLabel(n.type) + ' ' + label)}">
      <circle class="ox-node-halo" r="30" fill="${color}"/>
      <circle class="ox-node-ring" r="23" fill="none" stroke="${color}"/>
      <circle class="ox-node-disk" r="19" fill="${color}"/>
      <circle class="ox-node-shine" r="19" cx="-5" cy="-6"/>
      <g class="ox-node-icon" fill="none" stroke="#0a0a0a" stroke-width="1.8" transform="translate(-10,-10) scale(0.84)">${iconInner(meta.icon)}</g>
      ${starMark}
      <circle class="ox-port" r="4.5" cx="22" cy="0" data-port="${esc(n.id)}"/>
      <text class="ox-node-label" text-anchor="middle" y="38">${esc(label)}</text>
    </g>`;
  }).join('');
  world.innerHTML = `<g class="ox-edges">${edges}</g><g class="ox-nodes">${nodes}</g>`;
  applyView();
}

function refreshEdges() {
  const g = graph();
  const byId = new Map(g.nodes.map((n) => [n.id, n]));
  document.querySelectorAll('[data-edge]').forEach((el) => {
    const e = g.edges[Number(el.dataset.edge)];
    if (!e) return;
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return;
    el.querySelectorAll('path').forEach((p) => p.setAttribute('d', edgePath(a, b)));
    const label = el.querySelector('.ox-edge-label');
    if (label) {
      label.setAttribute('x', String((a.x + b.x) / 2));
      label.setAttribute('y', String((a.y + b.y) / 2 - 16));
    }
  });
  renderMinimap();
}

function renderMinimap() {
  const mini = document.querySelector('[data-ox="mini"]');
  const svg = document.querySelector('[data-ox="canvas"]');
  if (!mini || !svg) return;
  const nodes = visibleNodes();
  const box = svg.getBoundingClientRect();
  const mw = 148;
  const mh = 96;
  mini.setAttribute('viewBox', `0 0 ${mw} ${mh}`);
  if (!nodes.length) {
    mini.innerHTML = '';
    return;
  }
  const bounds = graphBounds({ nodes, edges: [] }, 40);
  const sx = mw / bounds.width;
  const sy = mh / bounds.height;
  const s = Math.min(sx, sy);
  const ox = (mw - bounds.width * s) / 2 - bounds.minX * s;
  const oy = (mh - bounds.height * s) / 2 - bounds.minY * s;
  const dots = nodes.map((n) => {
    const fill = colorOf(n.type);
    return `<circle cx="${n.x * s + ox}" cy="${n.y * s + oy}" r="2.2" fill="${fill}"/>`;
  }).join('');
  const vx = (-state.panX / state.zoom) * s + ox;
  const vy = (-state.panY / state.zoom) * s + oy;
  const vw = (box.width / state.zoom) * s;
  const vh = (box.height / state.zoom) * s;
  mini.innerHTML = `${dots}<rect class="ox-mini-view" x="${vx}" y="${vy}" width="${vw}" height="${vh}"/>`;
}

function setTray(name) {
  state.tray = name;
  document.querySelectorAll('[data-tray]').forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.tray === name);
  });
  const hits = document.querySelector('[data-ox="hits"]');
  const hist = document.querySelector('[data-ox="history"]');
  const col = document.querySelector('[data-ox="collection"]');
  if (hits) hits.hidden = name !== 'hits';
  if (hist) hist.hidden = name !== 'history';
  if (col) col.hidden = name !== 'collection';
}

function renderHits() {
  const el = document.querySelector('[data-ox="hits"]');
  if (!el) return;
  if (state.searching) {
    el.innerHTML = `<p class="empty-state">${t('Пошук…')}</p>`;
    return;
  }
  if (!state.hits.length) {
    el.innerHTML = state.query
      ? `<p class="empty-state">${t('Нічого не знайдено. Спробуйте інший ідентифікатор.')}</p>`
      : `<p class="empty-state">${t('Результати трансформів з’являться тут. Клік — додати на граф.')}</p>`;
    return;
  }
  el.innerHTML = `
    <div class="ox-hit-bar">
      <span>${state.hits.length} ${t('збігів')}</span>
      <button type="button" class="btn btn--sm" data-ox="add-all">${t('Додати всі')}</button>
    </div>
    <div class="ox-hit-list">
      ${state.hits.map((hit, i) => {
        const preview = Object.entries(hit.fields).slice(0, 5)
          .map(([k, v]) => `<span><em>${esc(k)}</em>${esc(String(v).slice(0, 42))}</span>`).join('');
        return `<button type="button" class="ox-hit" data-hit="${i}">
          <strong>${esc(hit.dataset_name)} <span>#${hit.record_id}</span></strong>
          <div class="ox-hit-fields">${preview}</div>
        </button>`;
      }).join('')}
    </div>`;
}

function renderHistory() {
  const el = document.querySelector('[data-ox="history"]');
  if (!el) return;
  if (!state.history.length) {
    el.innerHTML = `<p class="empty-state">${t('Ще не запускали трансформи.')}</p>`;
    return;
  }
  el.innerHTML = `<ol class="ox-log">${state.history.map((h, i) =>
    `<li data-hist="${i}"><strong>${esc(h.transform)}</strong> → ${esc(h.query)} <span>${h.count}</span></li>`).join('')}</ol>`;
}

function renderCollection() {
  const el = document.querySelector('[data-ox="collection"]');
  if (!el) return;
  const nodes = graph().nodes;
  if (!nodes.length) {
    el.innerHTML = `<p class="empty-state">${t('Колекція порожня. Додайте сутності на граф.')}</p>`;
    return;
  }
  el.innerHTML = `<table class="ox-table">
    <thead><tr><th>${t('Тип')}</th><th>${t('Значення')}</th><th></th></tr></thead>
    <tbody>
      ${nodes.map((n) => `<tr data-focus-node="${esc(n.id)}" class="${state.activeId === n.id ? 'is-active' : ''}">
        <td><span class="ox-dot" style="--ox-c:${colorOf(n.type)}"></span>${esc(typeLabel(n.type))}</td>
        <td>${esc(n.label)}</td>
        <td>${n.starred ? icon('star', 'ico ico--sm') : ''}</td>
      </tr>`).join('')}
    </tbody>
  </table>`;
}

function renderDetail() {
  const el = document.querySelector('[data-ox="detail"]');
  if (!el) return;
  if (state.activeEdge != null) {
    const edge = graph().edges[state.activeEdge];
    const from = graph().nodes.find((n) => n.id === edge?.from);
    const to = graph().nodes.find((n) => n.id === edge?.to);
    if (!edge || !from || !to) {
      state.activeEdge = null;
    } else {
      el.innerHTML = `
        <header class="ox-inspect-head">
          <div class="ox-inspect-ico">${icon('link', 'ico')}</div>
          <div>
            <p class="ox-type">${t('Зв’язок')}</p>
            <h3>${esc(edge.label || 'link')}</h3>
          </div>
        </header>
        <button type="button" class="ox-prop" data-focus-node="${esc(from.id)}"><span>${t('Від')}</span><strong>${esc(from.label)}</strong></button>
        <button type="button" class="ox-prop" data-focus-node="${esc(to.id)}"><span>${t('До')}</span><strong>${esc(to.label)}</strong></button>
        <div class="ox-inspect-actions">
          <button type="button" class="ox-icon-btn" data-ox="delete-edge" title="${esc(t('Видалити зв’язок'))}">${icon('trash', 'ico ico--sm')}</button>
        </div>`;
      return;
    }
  }
  if (state.picked.size > 1) {
    el.innerHTML = `
      <div class="ox-empty-inspect">
        <p>${state.picked.size} ${t('сутностей обрано')}</p>
        <div class="ox-inspect-actions">
          <button type="button" class="btn btn--primary btn--sm" data-ox="merge">${t('Злити')}</button>
          <button type="button" class="btn btn--sm" data-ox="link-picked">${t('Зв’язати')}</button>
          <button type="button" class="btn btn--sm" data-ox="isolate">${t('Ізолювати')}</button>
          <button type="button" class="ox-icon-btn" data-ox="delete-picked">${icon('trash', 'ico ico--sm')}</button>
        </div>
      </div>`;
    return;
  }
  const node = activeNode();
  if (!node) {
    el.innerHTML = `
      <div class="ox-empty-inspect">
        ${icon('target', 'ico ico--lg')}
        <p>${t('Оберіть вузол, щоб побачити поля і трансформації.')}</p>
        <p class="ox-muted">${t('ПКМ по вузлу відкриває Run Transform.')}</p>
      </div>`;
    return;
  }
  const meta = typeMeta(node.type);
  const color = colorOf(node.type);
  const transforms = applicableTransforms(node.type);
  const def = defaultTransform(node.type);
  const fields = node.fields
    ? Object.entries(node.fields).map(([k, v]) => `
        <button type="button" class="ox-prop" data-pivot="${esc(v)}">
          <span>${esc(k)}</span><strong>${esc(String(v))}</strong>
        </button>`).join('')
    : '';
  const typeOpts = Object.entries(ENTITY_TYPES).map(([id, m]) =>
    `<option value="${id}" ${id === node.type ? 'selected' : ''}>${esc(t(m.uk))}</option>`).join('');
  el.innerHTML = `
    <header class="ox-inspect-head" style="--ox-c:${color}">
      <div class="ox-inspect-ico">${icon(meta.icon, 'ico')}</div>
      <div>
        <p class="ox-type">${esc(typeLabel(node.type))}</p>
        <h3>${esc(node.label)}</h3>
      </div>
    </header>
    <label class="ox-type-swap">
      <span>${t('Тип сутності')}</span>
      <select data-ox="type">${typeOpts}</select>
    </label>
    <div class="ox-inspect-actions">
      <button type="button" class="btn btn--primary btn--sm" data-run="${esc(def.id)}">${icon('zap', 'ico ico--sm')}${esc(t(def.label))}</button>
      <button type="button" class="ox-icon-btn" data-ox="copy" title="${esc(t('Копіювати'))}">${icon('notes', 'ico ico--sm')}</button>
      <button type="button" class="ox-icon-btn${node.starred ? ' is-on' : ''}" data-ox="star" title="${esc(t('Закладка'))}">${icon('star', 'ico ico--sm')}</button>
      <button type="button" class="ox-icon-btn" data-ox="center" title="${esc(t('Центрувати'))}">${icon('target', 'ico ico--sm')}</button>
      <button type="button" class="ox-icon-btn" data-ox="isolate" title="${esc(t('Ізолювати'))}">${icon('pin', 'ico ico--sm')}</button>
      <button type="button" class="ox-icon-btn" data-ox="delete-node" title="${esc(t('Прибрати з графа'))}">${icon('trash', 'ico ico--sm')}</button>
    </div>
    <h4>${t('Run Transform')}</h4>
    <div class="ox-transform-list">
      ${transforms.map((tr) => `
        <button type="button" class="ox-machine" data-run="${tr.id}" title="${esc(t(tr.hint))}">
          ${icon('zap', 'ico ico--sm')}<span>${esc(t(tr.label))}</span>
        </button>`).join('')}
    </div>
    ${fields ? `<h4>${t('Властивості')}</h4><div class="ox-props">${fields}</div>` : ''}
    <label class="ox-notes">
      <span>${t('Нотатка')}</span>
      <textarea data-ox="notes" rows="3" placeholder="${esc(t('Спостереження аналітика…'))}">${esc(node.notes || '')}</textarea>
    </label>
  `;
}

function renderAllGraph() {
  renderCanvas();
  renderDetail();
  renderLegend();
  renderCollection();
  renderHud();
}

function toast(msg) {
  const el = document.querySelector('[data-ox="toast"]');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 1800);
}

function setRunning(on, label) {
  const el = document.querySelector('[data-ox="run"]');
  const text = document.querySelector('[data-ox="run-label"]');
  if (text && label) text.textContent = label;
  if (el) el.hidden = !on;
}

function selectNode(id, { additive = false } = {}) {
  state.activeEdge = null;
  if (!id) {
    state.activeId = null;
    if (!additive) state.picked.clear();
    state.highlight = new Set();
    renderAllGraph();
    hideMenu();
    return;
  }
  if (additive) {
    if (state.picked.has(id)) state.picked.delete(id);
    else state.picked.add(id);
    state.activeId = id;
  } else {
    state.activeId = id;
    state.picked = new Set([id]);
  }
  const node = activeNode();
  if (node) {
    const neigh = neighborhoodIds(graph(), id, 1);
    state.highlight = new Set(neigh);
  } else state.highlight = new Set();
  renderAllGraph();
  hideMenu();
}

function centerOn(id) {
  const svg = document.querySelector('[data-ox="canvas"]');
  const node = graph().nodes.find((n) => n.id === id);
  if (!svg || !node) return;
  const box = svg.getBoundingClientRect();
  state.panX = box.width / 2 - node.x * state.zoom;
  state.panY = box.height / 2 - node.y * state.zoom;
  applyView();
}

function fitGraph() {
  const svg = document.querySelector('[data-ox="canvas"]');
  if (!svg) return;
  const box = svg.getBoundingClientRect();
  const view = fitTransform(graphBounds({ nodes: visibleNodes(), edges: [] }), box.width || 900, box.height || 520);
  state.zoom = view.zoom;
  state.panX = view.panX;
  state.panY = view.panY;
  applyView();
}

function applyLayout(kind) {
  snapshot();
  const svg = document.querySelector('[data-ox="canvas"]');
  const box = svg?.getBoundingClientRect();
  applyNamedLayout(graph(), kind, state.activeId, box?.width || 960, box?.height || 560);
  renderCanvas();
  fitGraph();
  persist();
}

function download(name, body, type) {
  const blob = new Blob([body], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function exportPng() {
  const svg = document.querySelector('[data-ox="canvas"]');
  if (!svg) return;
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const xml = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(svg.clientWidth, 960);
    canvas.height = Math.max(svg.clientHeight, 560);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#070707';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    canvas.toBlob((out) => {
      if (!out) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(out);
      a.download = 'osint-graph.png';
      a.click();
      URL.revokeObjectURL(a.href);
    });
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

function hideMenu() {
  const menu = document.querySelector('[data-ox="menu"]');
  if (menu) menu.hidden = true;
  state.menu = null;
}

function clampMenu(menu, x, y, stage) {
  const rect = stage.getBoundingClientRect();
  menu.style.left = `${Math.min(x, rect.width - 240)}px`;
  menu.style.top = `${Math.min(y, rect.height - 80)}px`;
}

function showMenu(x, y, node) {
  const menu = document.querySelector('[data-ox="menu"]');
  const stage = document.querySelector('[data-ox="stage"]');
  if (!menu || !stage) return;
  const items = applicableTransforms(node.type).map((tr) =>
    `<button type="button" data-run="${tr.id}">${icon('zap', 'ico ico--sm')}${esc(t(tr.label))}</button>`).join('');
  const machines = MACHINES.filter((m) => m.types.includes(node.type) || m.types.includes('*')).map((m) =>
    `<button type="button" data-machine="${m.id}">${icon('rocket', 'ico ico--sm')}${esc(t(m.label))}</button>`).join('');
  menu.innerHTML = `
    <p>${esc(typeLabel(node.type))} · ${esc(String(node.label).slice(0, 40))}</p>
    ${items}
    ${machines ? `<p>${t('Machines')}</p>${machines}` : ''}
    <button type="button" data-ox="copy">${icon('notes', 'ico ico--sm')}${t('Копіювати')}</button>
    <button type="button" data-ox="center">${icon('target', 'ico ico--sm')}${t('Центрувати')}</button>
    <button type="button" data-ox="isolate">${icon('pin', 'ico ico--sm')}${t('Ізолювати')}</button>
    <button type="button" data-ox="delete-node">${icon('trash', 'ico ico--sm')}${t('Прибрати з графа')}</button>
  `;
  menu.hidden = false;
  clampMenu(menu, x, y, stage);
  state.menu = node.id;
}

function showCanvasMenu(x, y) {
  const menu = document.querySelector('[data-ox="menu"]');
  const stage = document.querySelector('[data-ox="stage"]');
  if (!menu || !stage) return;
  menu.innerHTML = `
    <p>${t('Полотно')}</p>
    <button type="button" data-ox="add-here">${icon('plus', 'ico ico--sm')}${t('Додати сутність')}</button>
    <button type="button" data-ox="fit">${icon('search', 'ico ico--sm')}${t('Вмістити')}</button>
    <button type="button" data-ox="select-all">${icon('grid', 'ico ico--sm')}${t('Обрати всі')}</button>
  `;
  menu.hidden = false;
  clampMenu(menu, x, y, stage);
  state.menu = 'canvas';
}

async function copyNode(node) {
  const text = String(node?.value || node?.label || '');
  try {
    await navigator.clipboard.writeText(text);
    toast(t('Скопійовано'));
  } catch {
    toast(text);
  }
}

function isolateActive() {
  const ids = state.picked.size > 1
    ? [...state.picked]
    : neighborhoodIds(graph(), state.activeId, 1);
  if (!ids.length) return;
  snapshot();
  const keep = new Set(ids);
  graph().nodes = graph().nodes.filter((n) => keep.has(n.id));
  graph().edges = graph().edges.filter((e) => keep.has(e.from) && keep.has(e.to));
  renderAllGraph();
  persist();
}

function mergePicked() {
  const ids = [...state.picked];
  if (ids.length < 2) return;
  snapshot();
  const keepId = state.activeId && ids.includes(state.activeId) ? state.activeId : ids[0];
  for (const id of ids) {
    if (id !== keepId) mergeNodes(graph(), keepId, id);
  }
  state.picked = new Set([keepId]);
  state.activeId = keepId;
  renderAllGraph();
  persist();
  toast(t('Сутності злито'));
}

function linkPicked() {
  const ids = [...state.picked];
  if (ids.length < 2) return;
  snapshot();
  for (let i = 1; i < ids.length; i += 1) upsertEdge(graph(), ids[0], ids[i], 'linked');
  renderAllGraph();
  persist();
}

function deletePicked() {
  snapshot();
  for (const id of state.picked) removeNode(graph(), id);
  if (state.activeId && state.picked.has(state.activeId)) state.activeId = null;
  state.picked.clear();
  renderAllGraph();
  persist();
}

async function runTransform(transformId, node = activeNode()) {
  if (!node) {
    toast(t('Оберіть вузол для трансформу'));
    return;
  }
  snapshot();
  const local = applyLocalTransform(graph(), node, transformId);
  if (local.local) {
    if (local.highlight) state.highlight = new Set(local.highlight);
    renderAllGraph();
    persist();
    return;
  }
  const query = local.query;
  if (!query || String(query).length < 2) {
    state.undo.pop();
    return;
  }
  if (state.demo) {
    const hit = {
      dataset_id: 'demo-diia',
      dataset_name: 'DIIA',
      record_id: Date.now() % 100000,
      fields: { seed: query, email: 'demo@lab.dev', phone: '380501112233' },
      entities: [
        { type: detectEntityType(query) || 'alias', value: query, column: 'seed' },
        { type: 'email', value: 'demo@lab.dev', column: 'email' },
      ],
    };
    state.hits = [hit];
    addHitToGraph(graph(), hit, node.id);
    state.history.unshift({ transform: TRANSFORMS.find((tr) => tr.id === transformId)?.label || transformId, query, count: 1 });
    renderHits();
    renderHistory();
    renderAllGraph();
    return;
  }
  state.query = query;
  state.transformId = transformId;
  state.searching = true;
  setRunning(true, t(TRANSFORMS.find((tr) => tr.id === transformId)?.label || 'Run Transform'));
  renderHits();
  setTray('hits');
  const input = document.querySelector('[data-ox="query"]');
  if (input) input.value = query;
  try {
    const ids = [...state.selected];
    const res = await api('/lab/osint/search', {
      method: 'POST',
      body: JSON.stringify({ query, datasetIds: ids.length ? ids : undefined }),
    });
    const hits = filterHitsForTransform(res.hits || [], transformId);
    state.hits = hits;
    for (const hit of hits) addHitToGraph(graph(), hit, node.id);
    state.history.unshift({
      transform: TRANSFORMS.find((tr) => tr.id === transformId)?.label || transformId,
      query,
      count: hits.length,
    });
    state.history = state.history.slice(0, 24);
    await persist();
    renderCanvas();
    renderHits();
    renderHistory();
    renderLegend();
    renderCollection();
    if (hits[0]) selectNode(`record:${hits[0].dataset_id}:${hits[0].record_id}`);
  } catch (err) {
    state.hits = [];
    renderHits();
    const el = document.querySelector('[data-ox="hits"]');
    if (el) el.innerHTML = `<p class="empty-state">${esc(err.message)}</p>`;
  } finally {
    state.searching = false;
    setRunning(false);
  }
}

async function runMachine(machineId, node = activeNode()) {
  const machine = MACHINES.find((m) => m.id === machineId);
  if (!machine) return;
  if (!node) {
    const q = document.querySelector('[data-ox="query"]')?.value?.trim();
    if (q) {
      const id = addManualEntity(graph(), { type: detectEntityType(q) || 'alias', value: q });
      selectNode(id);
      node = graph().nodes.find((n) => n.id === id);
    }
  }
  if (!node) {
    toast(t('Оберіть вузол для трансформу'));
    return;
  }
  const source = node;
  setRunning(true, t(machine.label));
  try {
    for (const step of machine.steps) {
      await runTransform(step, source);
    }
  } finally {
    setRunning(false);
  }
}

async function runSearch(query) {
  const q = String(query || '').trim();
  if (q.length < 2) return;
  const type = detectEntityType(q) || 'alias';
  snapshot();
  const id = addManualEntity(graph(), { type, value: q });
  selectNode(id);
  await runTransform('search-all', graph().nodes.find((n) => n.id === id));
}

function addAllHits() {
  if (!state.hits.length) return;
  snapshot();
  let last = state.activeId;
  for (const hit of state.hits) last = addHitToGraph(graph(), hit, state.activeId);
  persist();
  selectNode(last);
  toast(`${state.hits.length} ${t('додано на граф')}`);
}

function focusFind(q) {
  state.find = q;
  const hits = searchGraph(graph(), q);
  state.highlight = new Set(hits.map((n) => n.id));
  if (hits[0]) {
    state.activeId = hits[0].id;
    state.picked = new Set([hits[0].id]);
    centerOn(hits[0].id);
  }
  renderAllGraph();
}

function bindCanvas(root) {
  const svg = root.querySelector('[data-ox="canvas"]');
  const stage = root.querySelector('[data-ox="stage"]');
  const rubber = root.querySelector('[data-ox="rubber"]');
  const marquee = root.querySelector('[data-ox="marquee"]');
  const tip = root.querySelector('[data-ox="tip"]');
  if (!svg || svg.dataset.bound) return;
  svg.dataset.bound = '1';

  svg.addEventListener('pointerdown', (e) => {
    if (e.button === 2) return;
    const nodeEl = e.target.closest('[data-node]');
    const edgeEl = e.target.closest('[data-edge]');
    const port = e.target.closest('[data-port]');
    const world = clientToWorld(svg, e.clientX, e.clientY);
    hideMenu();
    if (tip) tip.hidden = true;
    if (port || (e.altKey && nodeEl)) {
      const id = port?.dataset.port || nodeEl?.dataset.node;
      const node = graph().nodes.find((n) => n.id === id);
      if (!node) return;
      selectNode(id);
      state.link = { from: id, x: e.clientX, y: e.clientY };
      if (rubber) {
        const rect = stage.getBoundingClientRect();
        rubber.setAttribute('x1', String(e.clientX - rect.left));
        rubber.setAttribute('y1', String(e.clientY - rect.top));
        rubber.setAttribute('x2', String(e.clientX - rect.left));
        rubber.setAttribute('y2', String(e.clientY - rect.top));
        rubber.hidden = false;
      }
      svg.setPointerCapture(e.pointerId);
      return;
    }
    if (nodeEl) {
      const node = graph().nodes.find((n) => n.id === nodeEl.dataset.node);
      if (!node) return;
      const additive = e.shiftKey;
      if (!additive && !state.picked.has(node.id)) selectNode(node.id);
      else if (additive) selectNode(node.id, { additive: true });
      else {
        state.activeId = node.id;
        renderDetail();
      }
      const moving = state.picked.has(node.id) ? [...state.picked] : [node.id];
      snapshot();
      state.drag = {
        ids: moving,
        origin: moving.map((id) => {
          const n = graph().nodes.find((x) => x.id === id);
          return { id, x: n.x, y: n.y };
        }),
        wx: world.x,
        wy: world.y,
        moved: false,
      };
      svg.setPointerCapture(e.pointerId);
      return;
    }
    if (edgeEl) {
      state.activeId = null;
      state.picked.clear();
      state.activeEdge = Number(edgeEl.dataset.edge);
      const edge = graph().edges[state.activeEdge];
      state.highlight = new Set(edge ? [edge.from, edge.to] : []);
      renderAllGraph();
      return;
    }
    if (e.shiftKey) {
      const rect = stage.getBoundingClientRect();
      state.box = { cx1: e.clientX, cy1: e.clientY, cx2: e.clientX, cy2: e.clientY };
      if (marquee) {
        marquee.hidden = false;
        Object.assign(marquee.style, { left: `${e.clientX - rect.left}px`, top: `${e.clientY - rect.top}px`, width: '0', height: '0' });
      }
      svg.setPointerCapture(e.pointerId);
      return;
    }
    state.pan = { x: e.clientX - state.panX, y: e.clientY - state.panY };
    svg.setPointerCapture(e.pointerId);
    stage.classList.add('is-panning');
  });

  svg.addEventListener('pointermove', (e) => {
    if (tip && !state.drag && !state.pan && !state.box && !state.link) {
      const nodeEl = e.target.closest('[data-node]');
      if (nodeEl) {
        const node = graph().nodes.find((n) => n.id === nodeEl.dataset.node);
        if (node) {
          const rect = stage.getBoundingClientRect();
          tip.hidden = false;
          tip.innerHTML = `<strong>${esc(typeLabel(node.type))}</strong><span>${esc(node.label)}</span>`;
          tip.style.left = `${e.clientX - rect.left + 14}px`;
          tip.style.top = `${e.clientY - rect.top + 14}px`;
        }
      } else tip.hidden = true;
    }
    if (state.link && rubber) {
      const rect = stage.getBoundingClientRect();
      rubber.setAttribute('x2', String(e.clientX - rect.left));
      rubber.setAttribute('y2', String(e.clientY - rect.top));
      return;
    }
    if (state.box && marquee) {
      const rect = stage.getBoundingClientRect();
      state.box.cx2 = e.clientX;
      state.box.cy2 = e.clientY;
      const left = Math.min(state.box.cx1, state.box.cx2) - rect.left;
      const top = Math.min(state.box.cy1, state.box.cy2) - rect.top;
      const w = Math.abs(state.box.cx2 - state.box.cx1);
      const h = Math.abs(state.box.cy2 - state.box.cy1);
      Object.assign(marquee.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` });
      return;
    }
    if (state.drag) {
      const world = clientToWorld(svg, e.clientX, e.clientY);
      const dx = world.x - state.drag.wx;
      const dy = world.y - state.drag.wy;
      if (Math.abs(dx) + Math.abs(dy) > 1) state.drag.moved = true;
      for (const orig of state.drag.origin) {
        const node = graph().nodes.find((n) => n.id === orig.id);
        if (!node) continue;
        node.x = orig.x + dx;
        node.y = orig.y + dy;
        const g = svg.querySelector(`[data-node="${cssSel(node.id)}"]`);
        if (g) g.setAttribute('transform', `translate(${node.x},${node.y})`);
      }
      refreshEdges();
      return;
    }
    if (state.pan) {
      state.panX = e.clientX - state.pan.x;
      state.panY = e.clientY - state.pan.y;
      applyView();
    }
  });

  svg.addEventListener('pointerup', (e) => {
    if (state.link) {
      const nodeEl = e.target.closest('[data-node]');
      const toId = nodeEl?.dataset.node;
      if (toId && toId !== state.link.from) {
        snapshot();
        upsertEdge(graph(), state.link.from, toId, 'linked');
        persist();
        renderCanvas();
      }
      state.link = null;
      if (rubber) rubber.hidden = true;
    }
    if (state.box) {
      const p1 = clientToWorld(svg, state.box.cx1, state.box.cy1);
      const p2 = clientToWorld(svg, state.box.cx2, state.box.cy2);
      const minX = Math.min(p1.x, p2.x);
      const maxX = Math.max(p1.x, p2.x);
      const minY = Math.min(p1.y, p2.y);
      const maxY = Math.max(p1.y, p2.y);
      const picked = new Set();
      for (const n of visibleNodes()) {
        if (n.x >= minX && n.x <= maxX && n.y >= minY && n.y <= maxY) picked.add(n.id);
      }
      state.picked = picked;
      state.activeId = [...picked][0] || null;
      state.activeEdge = null;
      state.highlight = picked;
      state.box = null;
      if (marquee) marquee.hidden = true;
      renderAllGraph();
    }
    if (state.drag?.moved) persist();
    else if (state.drag) state.undo.pop();
    state.drag = null;
    state.pan = null;
    stage.classList.remove('is-panning');
  });

  svg.addEventListener('dblclick', (e) => {
    const nodeEl = e.target.closest('[data-node]');
    if (nodeEl) {
      const node = graph().nodes.find((n) => n.id === nodeEl.dataset.node);
      if (node) runTransform(defaultTransform(node.type).id, node);
      return;
    }
    const world = clientToWorld(svg, e.clientX, e.clientY);
    showPrompt(t('Значення сутності')).then((value) => {
      if (!value) return;
      snapshot();
      const id = addManualEntity(graph(), { type: detectEntityType(value) || 'alias', value });
      const node = graph().nodes.find((n) => n.id === id);
      if (node) {
        node.x = world.x;
        node.y = world.y;
      }
      persist();
      selectNode(id);
    });
  });

  svg.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const rect = stage.getBoundingClientRect();
    const nodeEl = e.target.closest('[data-node]');
    if (nodeEl) {
      const node = graph().nodes.find((n) => n.id === nodeEl.dataset.node);
      if (!node) return;
      selectNode(node.id);
      showMenu(e.clientX - rect.left + 8, e.clientY - rect.top + 8, node);
      return;
    }
    showCanvasMenu(e.clientX - rect.left + 8, e.clientY - rect.top + 8);
  });

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const next = Math.min(2.6, Math.max(0.22, state.zoom * factor));
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const p = pt.matrixTransform(ctm.inverse());
    const wx = (p.x - state.panX) / state.zoom;
    const wy = (p.y - state.panY) / state.zoom;
    state.zoom = next;
    state.panX = p.x - wx * next;
    state.panY = p.y - wy * next;
    applyView();
  }, { passive: false });

  root.querySelector('[data-ox="mini"]')?.addEventListener('click', (e) => {
    const mini = e.currentTarget;
    const svgBox = svg.getBoundingClientRect();
    const nodes = visibleNodes();
    if (!nodes.length) return;
    const bounds = graphBounds({ nodes, edges: [] }, 40);
    const mw = 148;
    const mh = 96;
    const s = Math.min(mw / bounds.width, mh / bounds.height);
    const ox = (mw - bounds.width * s) / 2 - bounds.minX * s;
    const oy = (mh - bounds.height * s) / 2 - bounds.minY * s;
    const rect = mini.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (mw / rect.width);
    const my = (e.clientY - rect.top) * (mh / rect.height);
    const wx = (mx - ox) / s;
    const wy = (my - oy) / s;
    state.panX = svgBox.width / 2 - wx * state.zoom;
    state.panY = svgBox.height / 2 - wy * state.zoom;
    applyView();
  });
}

function bindPanel(root) {
  root.querySelector('[data-ox="search-form"]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    runSearch(root.querySelector('[data-ox="query"]')?.value);
  });
  root.querySelector('[data-ox="find"]')?.addEventListener('input', (e) => {
    focusFind(e.target.value);
  });
  root.querySelector('[data-ox="new-inv"]')?.addEventListener('click', async () => {
    const name = `OSINT ${new Date().toLocaleString('uk-UA')}`;
    if (state.demo) {
      state.investigation = { id: `demo-${Date.now()}`, name, graph: emptyGraph() };
      state.investigations.unshift({ id: state.investigation.id, name });
      renderInvestigations();
      renderAllGraph();
      return;
    }
    const res = await api('/lab/osint/investigations', { method: 'POST', body: JSON.stringify({ name }) });
    state.investigation = res.investigation;
    state.investigations.unshift({ id: res.investigation.id, name: res.investigation.name });
    renderInvestigations();
    renderAllGraph();
  });
  root.querySelector('[data-ox="rename-inv"]')?.addEventListener('click', async () => {
    const name = await showPrompt(t('Назва графа'), state.investigation?.name || '');
    if (!name || !state.investigation) return;
    state.investigation.name = name.slice(0, 80);
    await persist();
    const row = state.investigations.find((i) => i.id === state.investigation.id);
    if (row) row.name = state.investigation.name;
    renderInvestigations();
  });
  root.querySelector('[data-ox="investigation"]')?.addEventListener('change', async (e) => {
    const id = e.target.value;
    if (!id) return;
    if (state.demo) {
      const row = state.investigations.find((i) => i.id === id);
      state.investigation = { id, name: row?.name || id, graph: state.investigation?.id === id ? graph() : emptyGraph() };
      state.activeId = null;
      renderAllGraph();
      fitGraph();
      return;
    }
    const res = await api(`/lab/osint/investigations/${id}`);
    state.investigation = res.investigation;
    state.activeId = null;
    renderAllGraph();
    fitGraph();
  });
  root.querySelector('[data-ox="datasets"]')?.addEventListener('change', (e) => {
    const box = e.target.closest('input[type="checkbox"]');
    if (!box) return;
    if (box.checked) state.selected.add(box.value);
    else state.selected.delete(box.value);
  });
  root.querySelector('[data-ox="legend"]')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter-type]');
    if (!btn) return;
    const type = btn.dataset.filterType;
    if (state.hiddenTypes.has(type)) state.hiddenTypes.delete(type);
    else state.hiddenTypes.add(type);
    renderAllGraph();
  });
  root.querySelectorAll('[data-add-type]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = await showPrompt(t('Значення сутності'));
      if (!value) return;
      snapshot();
      const id = addManualEntity(graph(), { type: btn.dataset.addType, value });
      persist();
      selectNode(id);
    });
  });
  root.querySelectorAll('[data-layout]').forEach((btn) => {
    btn.addEventListener('click', () => applyLayout(btn.dataset.layout));
  });
  root.querySelector('[data-ox="zoom-in"]')?.addEventListener('click', () => {
    state.zoom = Math.min(2.6, state.zoom * 1.15);
    applyView();
  });
  root.querySelector('[data-ox="zoom-out"]')?.addEventListener('click', () => {
    state.zoom = Math.max(0.22, state.zoom / 1.15);
    applyView();
  });
  root.querySelector('[data-ox="fit"]')?.addEventListener('click', fitGraph);
  root.querySelector('[data-ox="undo"]')?.addEventListener('click', undo);
  root.querySelector('[data-ox="export-json"]')?.addEventListener('click', () => {
    download('osint-graph.json', exportGraphJson(graph(), state.investigation?.name), 'application/json');
  });
  root.querySelector('[data-ox="export-csv"]')?.addEventListener('click', () => {
    download('osint-graph.csv', exportGraphCsv(graph()), 'text/csv');
  });
  root.querySelector('[data-ox="export-png"]')?.addEventListener('click', exportPng);
  root.querySelector('[data-ox="help"]')?.addEventListener('click', () => {
    const keys = root.querySelector('[data-ox="keys"]');
    if (keys) keys.hidden = !keys.hidden;
  });
  root.querySelector('[data-ox="clear"]')?.addEventListener('click', async () => {
    const ok = await showConfirm(t('Прибрати всі вузли з цього графа?'), { title: t('Очистити граф'), danger: true });
    if (!ok) return;
    snapshot();
    graph().nodes = [];
    graph().edges = [];
    state.activeId = null;
    state.picked.clear();
    renderAllGraph();
    persist();
  });
  root.querySelector('[data-ox="hits"]')?.addEventListener('click', (e) => {
    if (e.target.closest('[data-ox="add-all"]')) {
      addAllHits();
      return;
    }
    const btn = e.target.closest('[data-hit]');
    if (!btn) return;
    const hit = state.hits[Number(btn.dataset.hit)];
    if (!hit) return;
    snapshot();
    const recId = addHitToGraph(graph(), hit, state.activeId);
    persist();
    selectNode(recId);
  });
  root.querySelector('[data-ox="collection"]')?.addEventListener('click', (e) => {
    const row = e.target.closest('[data-focus-node]');
    if (!row) return;
    selectNode(row.dataset.focusNode);
    centerOn(row.dataset.focusNode);
  });
  root.querySelectorAll('[data-tray]').forEach((tab) => {
    tab.addEventListener('click', () => setTray(tab.dataset.tray));
  });

  const inspect = root.querySelector('[data-ox="detail"]');
  inspect?.addEventListener('click', (e) => {
    const run = e.target.closest('[data-run]');
    if (run) {
      runTransform(run.dataset.run);
      return;
    }
    const pivot = e.target.closest('[data-pivot]');
    if (pivot) {
      runSearch(pivot.dataset.pivot);
      return;
    }
    const focus = e.target.closest('[data-focus-node]');
    if (focus) {
      selectNode(focus.dataset.focusNode);
      centerOn(focus.dataset.focusNode);
      return;
    }
    if (e.target.closest('[data-ox="copy"]')) {
      copyNode(activeNode());
      return;
    }
    if (e.target.closest('[data-ox="star"]')) {
      const node = activeNode();
      if (!node) return;
      node.starred = !node.starred;
      renderAllGraph();
      persist();
      return;
    }
    if (e.target.closest('[data-ox="center"]')) {
      if (state.activeId) centerOn(state.activeId);
      return;
    }
    if (e.target.closest('[data-ox="isolate"]')) {
      isolateActive();
      return;
    }
    if (e.target.closest('[data-ox="merge"]')) {
      mergePicked();
      return;
    }
    if (e.target.closest('[data-ox="link-picked"]')) {
      linkPicked();
      return;
    }
    if (e.target.closest('[data-ox="delete-picked"]')) {
      deletePicked();
      return;
    }
    if (e.target.closest('[data-ox="delete-edge"]')) {
      if (state.activeEdge == null) return;
      snapshot();
      graph().edges.splice(state.activeEdge, 1);
      state.activeEdge = null;
      renderAllGraph();
      persist();
      return;
    }
    if (e.target.closest('[data-ox="delete-node"]')) {
      if (!state.activeId) return;
      snapshot();
      removeNode(graph(), state.activeId);
      state.picked.delete(state.activeId);
      state.activeId = null;
      renderAllGraph();
      persist();
    }
  });
  inspect?.addEventListener('change', (e) => {
    if (e.target.matches('[data-ox="notes"]')) {
      const node = activeNode();
      if (!node) return;
      node.notes = e.target.value.slice(0, 2000);
      persist();
    }
    if (e.target.matches('[data-ox="type"]')) {
      const node = activeNode();
      if (!node) return;
      snapshot();
      const updated = setNodeType(graph(), node.id, e.target.value);
      state.activeId = updated?.id || node.id;
      state.picked = new Set([state.activeId]);
      renderAllGraph();
      persist();
    }
  });
  root.querySelectorAll('[data-machine]').forEach((btn) => {
    btn.addEventListener('click', () => runMachine(btn.dataset.machine));
  });
  const menu = root.querySelector('[data-ox="menu"]');
  menu?.addEventListener('click', (e) => {
    const run = e.target.closest('[data-run]');
    if (run) {
      runTransform(run.dataset.run);
      hideMenu();
      return;
    }
    const machine = e.target.closest('[data-machine]');
    if (machine) {
      runMachine(machine.dataset.machine);
      hideMenu();
      return;
    }
    if (e.target.closest('[data-ox="copy"]')) {
      copyNode(activeNode());
      hideMenu();
      return;
    }
    if (e.target.closest('[data-ox="center"]')) {
      if (state.activeId) centerOn(state.activeId);
      hideMenu();
      return;
    }
    if (e.target.closest('[data-ox="isolate"]')) {
      isolateActive();
      hideMenu();
      return;
    }
    if (e.target.closest('[data-ox="add-here"]')) {
      hideMenu();
      root.querySelector('[data-add-type="alias"]')?.click();
      return;
    }
    if (e.target.closest('[data-ox="select-all"]')) {
      state.picked = new Set(visibleNodes().map((n) => n.id));
      state.activeId = [...state.picked][0] || null;
      renderAllGraph();
      hideMenu();
      return;
    }
    if (e.target.closest('[data-ox="fit"]')) {
      fitGraph();
      hideMenu();
      return;
    }
    if (e.target.closest('[data-ox="delete-node"]')) {
      if (state.activeId) {
        snapshot();
        removeNode(graph(), state.activeId);
        state.picked.delete(state.activeId);
        state.activeId = null;
        renderAllGraph();
        persist();
      }
      hideMenu();
    }
  });
  if (!root.dataset.keysBound) {
    root.dataset.keysBound = '1';
    document.addEventListener('keydown', (e) => {
      if (!root.isConnected || root.closest('[hidden]')) return;
      if (isTyping(e.target)) {
        if (e.key === 'Escape') e.target.blur();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        state.picked = new Set(visibleNodes().map((n) => n.id));
        renderAllGraph();
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        root.querySelector('[data-ox="find"]')?.focus();
        return;
      }
      if (e.key === '?' || e.key === 'F1') {
        const keys = root.querySelector('[data-ox="keys"]');
        if (keys) keys.hidden = !keys.hidden;
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        if (state.picked.size > 1) deletePicked();
        else if (state.activeEdge != null) {
          snapshot();
          graph().edges.splice(state.activeEdge, 1);
          state.activeEdge = null;
          renderAllGraph();
          persist();
        } else if (state.activeId) {
          snapshot();
          removeNode(graph(), state.activeId);
          state.picked.delete(state.activeId);
          state.activeId = null;
          renderAllGraph();
          persist();
        }
      }
      if ((e.key === '+' || e.key === '=') && !e.ctrlKey) {
        state.zoom = Math.min(2.6, state.zoom * 1.15);
        applyView();
      }
      if (e.key === '-' && !e.ctrlKey) {
        state.zoom = Math.max(0.22, state.zoom / 1.15);
        applyView();
      }
      if (e.key === 'f' || e.key === 'F') fitGraph();
      if (e.key === 'i' || e.key === 'I') isolateActive();
      if (e.key === 'm' || e.key === 'M') mergePicked();
      if (e.key === 'Escape') {
        hideMenu();
        const keys = root.querySelector('[data-ox="keys"]');
        if (keys) keys.hidden = true;
        selectNode(null);
      }
    });
  }
  root.querySelector('[data-ox="hud"]')?.addEventListener('click', (e) => {
    if (e.target.closest('[data-ox="fit"]')) fitGraph();
  });
  bindCanvas(root);
}

function seedDemo() {
  state.demo = true;
  state.datasets = [
    { id: 'demo-diia', name: 'DIIA', row_count: 999950 },
    { id: 'demo-express', name: 'express.net.ua', row_count: 18420 },
  ];
  state.selected = new Set(state.datasets.map((d) => d.id));
  state.investigation = { id: 'demo-1', name: t('Розслідування 1'), graph: demoGraph() };
  state.investigations = [{ id: 'demo-1', name: state.investigation.name }];
  state.hits = [{
    dataset_id: 'demo-diia',
    dataset_name: 'DIIA',
    record_id: 42,
    fields: { fio: 'Іван Петренко', email: 'ivan@lab.dev', phone: '+380501112233' },
    entities: [],
  }];
}

export async function initOsintExplorer(root) {
  if (!root) return;
  state.demo = Boolean(window.__OSINT_DEMO__ || root.dataset.demo === '1');
  if (!root.dataset.ready) {
    root.innerHTML = renderOsintShell();
    bindPanel(root);
    root.dataset.ready = '1';
  }
  if (state.demo) {
    seedDemo();
    renderDatasets();
    renderInvestigations();
    renderHits();
    renderHistory();
    renderAllGraph();
    requestAnimationFrame(fitGraph);
    return;
  }
  try {
    const [{ datasets }, { investigations }] = await Promise.all([
      api('/lab/osint/catalog'),
      api('/lab/osint/investigations'),
    ]);
    state.datasets = datasets || [];
    state.selected = new Set(state.datasets.map((d) => d.id));
    state.investigations = investigations || [];
    if (state.investigations.length) {
      const res = await api(`/lab/osint/investigations/${state.investigations[0].id}`);
      state.investigation = res.investigation;
    } else {
      const res = await api('/lab/osint/investigations', {
        method: 'POST',
        body: JSON.stringify({ name: t('Розслідування 1') }),
      });
      state.investigation = res.investigation;
      state.investigations = [{ id: res.investigation.id, name: res.investigation.name }];
    }
    renderDatasets();
    renderInvestigations();
    renderHits();
    renderHistory();
    renderAllGraph();
    requestAnimationFrame(fitGraph);
  } catch (err) {
    const datasets = root.querySelector('[data-ox="datasets"]');
    if (datasets) datasets.innerHTML = `<p class="empty-state">${esc(err.message)}</p>`;
  }
}
