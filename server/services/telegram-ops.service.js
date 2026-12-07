import fs from 'node:fs';
import path from 'node:path';
import db from '../db/index.js';
import config from '../config/index.js';
import { ValidationError } from '../utils/errors.js';
import { getProxmoxConfig, getTelegramConfig } from './settings.service.js';

const INBOX_STATUSES = new Set(['unread', 'open', 'replied', 'archived']);
const HW_STATUSES = new Set(['pending', 'reviewed', 'needs_fix']);
const FLOW_TYPES = new Set(['send', 'wait', 'branch', 'notify_admin', 'delay', 'end']);
const AUDIENCES = new Set(['any', 'private', 'group', 'hw', 'lead', 'student', 'all']);

const CATEGORY_LABEL = {
  homework: 'ДЗ',
  question: 'питання',
  lead: 'лід',
  payment: 'оплата',
  message: 'повідомлення',
  otp: 'SMS / код',
};

function str(v) {
  return v == null ? '' : String(v);
}

function parseJson(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function normalizePhrase(s) {
  return str(s).trim().toLowerCase().replace(/\s+/g, ' ');
}

export function matchKeyword(text, rule) {
  const hay = normalizePhrase(text);
  const needle = normalizePhrase(rule.phrase);
  if (!hay || !needle) return false;
  const mode = rule.match_mode || 'contains';
  if (mode === 'exact') return hay === needle;
  if (mode === 'starts') return hay.startsWith(needle);
  return hay.includes(needle);
}

export function classifyAudience({ isPrivate, isHwChat }) {
  if (isHwChat) return 'hw';
  if (isPrivate) return 'private';
  return 'group';
}

function audienceMatches(ruleAudience, ctx) {
  const a = ruleAudience || 'any';
  if (a === 'any' || a === 'all') return true;
  if (a === 'hw') return ctx.isHwChat;
  if (a === 'private') return ctx.isPrivate;
  if (a === 'group') return !ctx.isPrivate;
  if (a === 'lead') return ctx.isPrivate && !ctx.isStudent;
  if (a === 'student') return ctx.isStudent;
  return true;
}

export function listKeywordRules() {
  return db.prepare('SELECT * FROM telegram_keyword_rules ORDER BY category, id').all();
}

export function matchRules(text, ctx) {
  const rules = db.prepare('SELECT * FROM telegram_keyword_rules WHERE is_active = 1').all();
  return rules.filter((rule) => audienceMatches(rule.audience, ctx) && matchKeyword(text, rule));
}

export function listHwChats() {
  return db.prepare('SELECT * FROM telegram_hw_chats ORDER BY created_at DESC').all();
}

export function hwChatIdSet() {
  return new Set(
    db.prepare('SELECT chat_id FROM telegram_hw_chats WHERE is_active = 1').all().map((r) => str(r.chat_id)),
  );
}

export function upsertHwChat({ chatId, title, kind = 'homework', isActive = true }) {
  const id = str(chatId).trim();
  if (!id) throw new ValidationError('Потрібен chat id групи ДЗ');
  db.prepare(`
    INSERT INTO telegram_hw_chats (chat_id, title, kind, is_active)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(chat_id) DO UPDATE SET
      title = COALESCE(excluded.title, telegram_hw_chats.title),
      kind = excluded.kind,
      is_active = excluded.is_active
  `).run(id, str(title).trim() || null, kind || 'homework', isActive ? 1 : 0);
  return db.prepare('SELECT * FROM telegram_hw_chats WHERE chat_id = ?').get(id);
}

export function removeHwChat(chatId) {
  db.prepare('DELETE FROM telegram_hw_chats WHERE chat_id = ?').run(str(chatId));
}

function linkedUserId(username, chatId) {
  const u = str(username).replace(/^@/, '').trim();
  if (u) {
    const row = db.prepare(`
      SELECT linked_user_id FROM telegram_chats
      WHERE lower(username) = lower(?) AND linked_user_id IS NOT NULL
      LIMIT 1
    `).get(u);
    if (row?.linked_user_id) return row.linked_user_id;
  }
  if (chatId) {
    const row = db.prepare(`
      SELECT linked_user_id FROM telegram_chats
      WHERE chat_id = ? AND linked_user_id IS NOT NULL LIMIT 1
    `).get(str(chatId));
    if (row?.linked_user_id) return row.linked_user_id;
  }
  return null;
}

export function recordInbox({ chatId, fromUsername, body, category = 'message', tgMessageId }) {
  const info = db.prepare(`
    INSERT INTO telegram_inbox (chat_id, from_username, body, category, status, tg_message_id)
    VALUES (?, ?, ?, ?, 'unread', ?)
  `).run(str(chatId), str(fromUsername) || null, str(body), category, tgMessageId ? str(tgMessageId) : null);
  return db.prepare('SELECT * FROM telegram_inbox WHERE id = ?').get(info.lastInsertRowid);
}

export function listInbox({ status, limit = 80 } = {}) {
  const cap = Math.min(Number(limit) || 80, 200);
  if (status && INBOX_STATUSES.has(status)) {
    return db.prepare('SELECT * FROM telegram_inbox WHERE status = ? ORDER BY id DESC LIMIT ?').all(status, cap);
  }
  return db.prepare('SELECT * FROM telegram_inbox ORDER BY id DESC LIMIT ?').all(cap);
}

export function setInboxStatus(id, status) {
  if (!INBOX_STATUSES.has(status)) throw new ValidationError('Невідомий статус inbox');
  const extra = status === 'replied' ? ", replied_at = datetime('now')" : '';
  db.prepare(`UPDATE telegram_inbox SET status = ?${extra} WHERE id = ?`).run(status, Number(id));
  return db.prepare('SELECT * FROM telegram_inbox WHERE id = ?').get(Number(id));
}

export function markInboxRepliedByChat(chatId) {
  db.prepare(`
    UPDATE telegram_inbox
    SET status = 'replied', replied_at = datetime('now')
    WHERE chat_id = ? AND status IN ('unread', 'open')
  `).run(str(chatId));
}

export function staleInbox(minutes = 45) {
  const mins = Math.min(Math.max(Number(minutes) || 45, 10), 24 * 60);
  return db.prepare(`
    SELECT * FROM telegram_inbox
    WHERE status IN ('unread', 'open')
      AND created_at <= datetime('now', ?)
    ORDER BY id ASC
    LIMIT 40
  `).all(`-${mins} minutes`);
}

export function formatDigest() {
  const stats = homeworkStats();
  const unread = listInbox({ status: 'unread', limit: 6 });
  const pending = listHwEvents({ status: 'pending', limit: 6 });
  const lines = [
    '📊 Дайджест user-bot',
    `Inbox непрочитаних: ${stats.inboxUnread} · SLA >45 хв: ${stats.slaOpen}`,
    `ДЗ на перевірку (сайт): ${stats.site.review} · здано: ${stats.site.completed}`,
    `ДЗ з Telegram: ${stats.telegram.pendingReview} pending · питань: ${stats.telegram.openQuestions}`,
  ];
  if (unread.length) {
    lines.push('', 'Вхідні:');
    for (const row of unread) {
      lines.push(`• ${row.from_username ? `@${row.from_username}` : row.chat_id} [${row.category}] ${(row.body || '').slice(0, 80)}`);
    }
  }
  if (pending.length) {
    lines.push('', 'ДЗ / питання з чатів:');
    for (const row of pending) {
      lines.push(`• #${row.id} ${row.category} ${row.from_username ? `@${row.from_username}` : row.chat_id}`);
    }
  }
  return lines.join('\n');
}

export function recordHwEvent({ chatId, fromUsername, phrase, category, body }) {
  const linked = linkedUserId(fromUsername, chatId);
  const info = db.prepare(`
    INSERT INTO telegram_hw_events
      (chat_id, from_username, linked_user_id, phrase, category, body, status)
    VALUES (?, ?, ?, ?, ?, ?, 'pending')
  `).run(str(chatId), str(fromUsername) || null, linked, str(phrase), category, str(body));
  return db.prepare('SELECT * FROM telegram_hw_events WHERE id = ?').get(info.lastInsertRowid);
}

export function listHwEvents({ status, limit = 80 } = {}) {
  const cap = Math.min(Number(limit) || 80, 200);
  if (status && HW_STATUSES.has(status)) {
    return db.prepare('SELECT * FROM telegram_hw_events WHERE status = ? ORDER BY id DESC LIMIT ?').all(status, cap);
  }
  return db.prepare('SELECT * FROM telegram_hw_events ORDER BY id DESC LIMIT ?').all(cap);
}

export function reviewHwEvent(id, { status = 'reviewed', note } = {}) {
  if (!HW_STATUSES.has(status)) throw new ValidationError('Невідомий статус ДЗ');
  db.prepare(`
    UPDATE telegram_hw_events
    SET status = ?, reviewer_note = ?, reviewed_at = datetime('now')
    WHERE id = ?
  `).run(status, str(note) || null, Number(id));
  return db.prepare('SELECT * FROM telegram_hw_events WHERE id = ?').get(Number(id));
}

export function listCanned() {
  return db.prepare('SELECT * FROM telegram_canned ORDER BY id').all();
}

export function saveKeywordRule(body) {
  const phrase = str(body.phrase).trim();
  const category = str(body.category).trim() || 'message';
  if (!phrase) throw new ValidationError('Потрібна фраза');
  const payload = [
    phrase,
    category,
    AUDIENCES.has(body.audience) ? body.audience : 'any',
    body.matchMode === 'exact' || body.match_mode === 'exact' ? 'exact' : 'contains',
    body.notifyAdmin === false || body.notify_admin === 0 ? 0 : 1,
    body.enqueueHw || body.enqueue_hw ? 1 : 0,
    body.startFlowId || body.start_flow_id || null,
    str(body.autoReply || body.auto_reply) || null,
    body.isActive === false ? 0 : 1,
  ];
  if (body.id) {
    db.prepare(`
      UPDATE telegram_keyword_rules SET
        phrase=?, category=?, audience=?, match_mode=?, notify_admin=?,
        enqueue_hw=?, start_flow_id=?, auto_reply=?, is_active=?
      WHERE id=?
    `).run(...payload, Number(body.id));
    return db.prepare('SELECT * FROM telegram_keyword_rules WHERE id = ?').get(Number(body.id));
  }
  const info = db.prepare(`
    INSERT INTO telegram_keyword_rules
      (phrase, category, audience, match_mode, notify_admin, enqueue_hw, start_flow_id, auto_reply, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(...payload);
  return db.prepare('SELECT * FROM telegram_keyword_rules WHERE id = ?').get(info.lastInsertRowid);
}

export function deleteKeywordRule(id) {
  db.prepare('DELETE FROM telegram_keyword_rules WHERE id = ?').run(Number(id));
}

export function listFlows() {
  const flows = db.prepare('SELECT * FROM telegram_flows ORDER BY id').all();
  const steps = db.prepare('SELECT * FROM telegram_flow_steps ORDER BY flow_id, idx').all();
  const byFlow = new Map();
  for (const step of steps) {
    const list = byFlow.get(step.flow_id) || [];
    list.push({ ...step, config: parseJson(step.config_json, {}) });
    byFlow.set(step.flow_id, list);
  }
  return flows.map((f) => ({ ...f, steps: byFlow.get(f.id) || [] }));
}

export function saveFlow(body) {
  const name = str(body.name).trim();
  if (!name) throw new ValidationError('Потрібна назва потоку');
  const audience = ['lead', 'student', 'all'].includes(body.audience) ? body.audience : 'lead';
  const triggerKind = ['keyword', 'new_private', 'manual'].includes(body.triggerKind || body.trigger_kind)
    ? (body.triggerKind || body.trigger_kind)
    : 'keyword';
  const phrases = str(body.triggerPhrases || body.trigger_phrases);
  const isActive = body.isActive === false ? 0 : 1;
  let id = body.id ? Number(body.id) : null;
  if (id) {
    db.prepare(`
      UPDATE telegram_flows
      SET name=?, audience=?, trigger_kind=?, trigger_phrases=?, is_active=?, updated_at=datetime('now')
      WHERE id=?
    `).run(name, audience, triggerKind, phrases, isActive, id);
  } else {
    const info = db.prepare(`
      INSERT INTO telegram_flows (name, audience, trigger_kind, trigger_phrases, is_active)
      VALUES (?, ?, ?, ?, ?)
    `).run(name, audience, triggerKind, phrases, isActive);
    id = info.lastInsertRowid;
  }
  if (Array.isArray(body.steps)) {
    db.prepare('DELETE FROM telegram_flow_steps WHERE flow_id = ?').run(id);
    const ins = db.prepare('INSERT INTO telegram_flow_steps (flow_id, idx, type, config_json) VALUES (?, ?, ?, ?)');
    body.steps.forEach((step, idx) => {
      const type = FLOW_TYPES.has(step.type) ? step.type : 'send';
      ins.run(id, Number.isInteger(step.idx) ? step.idx : idx, type, JSON.stringify(step.config || {}));
    });
  }
  return listFlows().find((f) => f.id === id);
}

export function deleteFlow(id) {
  db.prepare('DELETE FROM telegram_flow_sessions WHERE flow_id = ?').run(Number(id));
  db.prepare('DELETE FROM telegram_flow_steps WHERE flow_id = ?').run(Number(id));
  db.prepare('DELETE FROM telegram_flows WHERE id = ?').run(Number(id));
}

export function getSession(chatId) {
  return db.prepare('SELECT * FROM telegram_flow_sessions WHERE chat_id = ?').get(str(chatId));
}

function writeSession(chatId, flowId, stepIdx, waiting) {
  db.prepare(`
    INSERT INTO telegram_flow_sessions (chat_id, flow_id, step_idx, waiting, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(chat_id) DO UPDATE SET
      flow_id = excluded.flow_id,
      step_idx = excluded.step_idx,
      waiting = excluded.waiting,
      updated_at = datetime('now')
  `).run(str(chatId), flowId, stepIdx, waiting ? 1 : 0);
}

export function clearSession(chatId) {
  db.prepare('DELETE FROM telegram_flow_sessions WHERE chat_id = ?').run(str(chatId));
}

function flowById(id) {
  return listFlows().find((f) => f.id === Number(id));
}

function audienceOk(flow, ctx) {
  if (flow.audience === 'all') return true;
  if (flow.audience === 'student') return ctx.isStudent;
  if (flow.audience === 'lead') return ctx.isPrivate && !ctx.isStudent;
  return true;
}

export function findTriggeredFlow(text, ctx) {
  const hay = normalizePhrase(text);
  for (const flow of listFlows()) {
    if (!flow.is_active) continue;
    if (flow.trigger_kind === 'manual') continue;
    if (!audienceOk(flow, ctx)) continue;
    if (flow.trigger_kind === 'new_private' && ctx.isPrivate && ctx.isNewChat) return flow;
    if (flow.trigger_kind === 'keyword') {
      const phrases = str(flow.trigger_phrases).split(',').map(normalizePhrase).filter(Boolean);
      if (phrases.some((p) => hay.includes(p))) return flow;
    }
  }
  return null;
}

export async function runFlowFrom(chatId, flow, startIdx, { sendText, notifyAdmin, inboundText }) {
  if (!flow?.steps?.length) return { done: true };
  let idx = startIdx;
  let sent = 0;
  while (idx < flow.steps.length && sent < 6) {
    const step = flow.steps[idx];
    const cfg = step.config || parseJson(step.config_json, {});
    if (step.type === 'wait') {
      writeSession(chatId, flow.id, idx, true);
      return { waiting: true, idx };
    }
    if (step.type === 'branch') {
      const hay = normalizePhrase(inboundText);
      const matches = Array.isArray(cfg.matches) ? cfg.matches : [];
      const hit = matches.find((m) => hay.includes(normalizePhrase(m.contains)));
      idx = hit && Number.isInteger(hit.goto) ? hit.goto : idx + 1;
      continue;
    }
    if (step.type === 'send') {
      if (cfg.body) await sendText(cfg.body);
      sent += 1;
      idx += 1;
      continue;
    }
    if (step.type === 'notify_admin') {
      if (notifyAdmin && cfg.body) await notifyAdmin(cfg.body);
      idx += 1;
      continue;
    }
    if (step.type === 'delay') {
      idx += 1;
      continue;
    }
    if (step.type === 'end') {
      clearSession(chatId);
      return { done: true };
    }
    idx += 1;
  }
  if (idx >= flow.steps.length) clearSession(chatId);
  else writeSession(chatId, flow.id, idx, false);
  return { done: idx >= flow.steps.length, idx };
}

export async function advanceOrStartFlow(chatId, text, ctx, io) {
  const session = getSession(chatId);
  if (session) {
    const flow = flowById(session.flow_id);
    if (!flow) {
      clearSession(chatId);
      return { started: false };
    }
    const from = session.waiting ? session.step_idx + 1 : session.step_idx;
    return runFlowFrom(chatId, flow, from, io);
  }
  const flow = findTriggeredFlow(text, ctx);
  if (!flow) return { started: false };
  writeSession(chatId, flow.id, 0, false);
  const result = await runFlowFrom(chatId, flow, 0, io);
  return { started: true, flowId: flow.id, ...result };
}

export async function startFlowManual(chatId, flowId, io) {
  const flow = flowById(flowId);
  if (!flow) throw new ValidationError('Потік не знайдено');
  writeSession(chatId, flow.id, 0, false);
  return runFlowFrom(chatId, flow, 0, io);
}

export function homeworkStats() {
  const byStatus = db.prepare(`
    SELECT status, COUNT(*) AS n FROM task_assignments GROUP BY status
  `).all();
  const map = Object.fromEntries(byStatus.map((r) => [r.status, r.n]));
  const tgPending = db.prepare(`SELECT COUNT(*) AS n FROM telegram_hw_events WHERE status = 'pending'`).get()?.n || 0;
  const tgReviewed = db.prepare(`SELECT COUNT(*) AS n FROM telegram_hw_events WHERE status = 'reviewed'`).get()?.n || 0;
  const tgQuestions = db.prepare(`
    SELECT COUNT(*) AS n FROM telegram_hw_events WHERE category = 'question' AND status = 'pending'
  `).get()?.n || 0;
  const siteReview = map.review || 0;
  const siteDone = map.completed || 0;
  const inboxUnread = db.prepare(`SELECT COUNT(*) AS n FROM telegram_inbox WHERE status = 'unread'`).get()?.n || 0;
  const slaMins = Math.min(Math.max(getTelegramConfig().slaMinutes || 45, 10), 24 * 60);
  const slaOpen = db.prepare(`
    SELECT COUNT(*) AS n FROM telegram_inbox
    WHERE status IN ('unread', 'open')
      AND created_at <= datetime('now', ?)
  `).get(`-${slaMins} minutes`)?.n || 0;
  return {
    site: {
      available: map.available || 0,
      taken: map.taken || 0,
      review: siteReview,
      completed: siteDone,
      revision: map.revision || 0,
    },
    telegram: {
      pendingReview: tgPending,
      reviewed: tgReviewed,
      openQuestions: tgQuestions,
    },
    inboxUnread,
    slaOpen,
    submittedTotal: siteDone + tgReviewed,
    pendingTotal: siteReview + tgPending,
  };
}

export function inQuietHours(settings) {
  const start = Number(settings?.quietStart);
  const end = Number(settings?.quietEnd);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return false;
  const hour = new Date().getHours();
  if (start === end) return false;
  if (start < end) return hour >= start && hour < end;
  return hour >= start || hour < end;
}

function fileMeta(filePath) {
  try {
    const st = fs.statSync(filePath);
    return { present: true, bytes: st.size, mtime: st.mtime.toISOString() };
  } catch {
    return { present: false, bytes: 0, mtime: null };
  }
}

export function siteDatabases() {
  const sqlitePath = config.db?.path;
  const sqlite = fileMeta(sqlitePath);
  const pve = getProxmoxConfig();
  const explorerDir = config.osint?.explorerDir;
  const catalog = explorerDir ? fileMeta(path.join(explorerDir, 'catalog.sqlite')) : { present: false };
  let datasets = 0;
  try {
    if (explorerDir) {
      datasets = fs.readdirSync(path.join(explorerDir, 'datasets')).length;
    }
  } catch {
    datasets = 0;
  }
  const labs = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN proxmox_vmid IS NOT NULL THEN 1 ELSE 0 END) AS linked,
      SUM(CASE WHEN status = 'running' THEN 1 ELSE 0 END) AS running,
      SUM(CASE WHEN status = 'stopped' THEN 1 ELSE 0 END) AS stopped
    FROM user_labs
  `).get();
  const students = db.prepare(`SELECT COUNT(*) AS n FROM users WHERE role = 'student'`).get()?.n || 0;
  return {
    sqlite: { path: sqlitePath, ...sqlite },
    postgres: {
      host: pve.dataHost || '',
      database: pve.dataPostgresDb || 'laboratorium',
      osintDb: 'osint',
      configured: Boolean(pve.dataHost),
    },
    osint: {
      explorerDir: explorerDir || '',
      catalog,
      datasets,
      nfsExport: pve.dataNfsExport || '/data/osint',
    },
    labs: {
      students,
      total: labs?.total || 0,
      linked: labs?.linked || 0,
      running: labs?.running || 0,
      stopped: labs?.stopped || 0,
    },
  };
}

export function opsSnapshot() {
  return {
    inbox: listInbox({ limit: 40 }),
    hwEvents: listHwEvents({ limit: 40 }),
    hwChats: listHwChats(),
    keywords: listKeywordRules(),
    flows: listFlows(),
    canned: listCanned(),
    stats: homeworkStats(),
    databases: siteDatabases(),
    sessions: db.prepare('SELECT * FROM telegram_flow_sessions').all(),
  };
}

export function categoryLabel(category) {
  return CATEGORY_LABEL[category] || category || 'повідомлення';
}

export function formatInboundAlert({ from, chatId, text, category, isPrivate, hw }) {
  const kind = isPrivate ? 'особисте / SMS-канал' : (hw ? 'чат ДЗ' : 'група');
  const cat = categoryLabel(category);
  const preview = str(text).slice(0, 900);
  return [
    `📩 Вхідне (${cat})`,
    `Канал: ${kind}`,
    `Від: ${from || '—'} · chat ${chatId}`,
    preview ? `Текст:\n${preview}` : 'Медіа / порожнє',
    '',
    `Відповісти: /reply ${chatId} текст`,
    'Або inbox в адмінці → User-bot / Telegram.',
  ].join('\n');
}
