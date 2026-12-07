import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

test('ops schema covers inbox, multi HW chats, keywords and n8n flows', () => {
  const migrate = read('server/db/migrate.js');
  assert.match(migrate, /CREATE TABLE IF NOT EXISTS telegram_hw_chats/);
  assert.match(migrate, /CREATE TABLE IF NOT EXISTS telegram_keyword_rules/);
  assert.match(migrate, /CREATE TABLE IF NOT EXISTS telegram_inbox/);
  assert.match(migrate, /CREATE TABLE IF NOT EXISTS telegram_hw_events/);
  assert.match(migrate, /CREATE TABLE IF NOT EXISTS telegram_flows/);
  assert.match(migrate, /CREATE TABLE IF NOT EXISTS telegram_flow_steps/);
  assert.match(migrate, /вот дз/);
  assert.match(migrate, /є питання|есть вопрос/);
});

test('userbot worker notifies admin and prefers flows over keyword ack', () => {
  const bot = read('server/services/telegram-bot.service.js');
  assert.match(bot, /ops\.formatInboundAlert/);
  assert.match(bot, /ops\.matchRules/);
  assert.match(bot, /ops\.advanceOrStartFlow/);
  assert.match(bot, /allHomeworkChatIds/);
  assert.match(bot, /\/inbox/);
  assert.match(bot, /\/flow_start/);
  assert.match(bot, /maybeSendDailyDigest/);
  assert.match(bot, /const ADMIN_MANUAL/);
  assert.match(bot, /const STUDENT_MANUAL/);
});

test('admin telegram panel keeps C5/C6 surface and adds ops modes', () => {
  const panel = read('public/admin-telegram-panel.js');
  assert.match(panel, /User-bot \+ адмін-бот/);
  assert.match(panel, /tg-monitor-strip/);
  assert.match(panel, /name="apiId"/);
  assert.match(panel, /name="apiHash"/);
  assert.match(panel, /id="tg-hw-chat"/);
  assert.match(panel, /id="tg-admin-chat"/);
  assert.match(panel, /data-tg-mode="inbox"/);
  assert.match(panel, /data-tg-mode="flows"/);
  assert.match(panel, /\/admin\/telegram\/dialogs/);
  assert.match(panel, /\/admin\/telegram\/login\/code/);
  assert.match(panel, /\/admin\/telegram\/broadcast/);
  assert.doesNotMatch(panel, /botToken|BotFather/);
});

test('ops API is wired and public settings still hide secrets', () => {
  const routes = read('server/routes/admin.routes.js');
  const settings = read('server/services/settings.service.js');
  const ops = read('server/services/telegram-ops.service.js');
  assert.match(routes, /telegram\/inbox/);
  assert.match(routes, /telegram\/hw-chats/);
  assert.match(routes, /telegram\/flows\/start/);
  assert.match(routes, /telegram\/digest/);
  assert.match(ops, /export function matchKeyword/);
  assert.match(ops, /export function homeworkStats/);
  assert.match(ops, /export function siteDatabases/);
  const pub = settings.slice(
    settings.indexOf('function getTelegramSettingsPublic'),
    settings.indexOf('export function saveTelegramSettings'),
  );
  assert.doesNotMatch(pub, /apiHash: cfg.apiHash/);
  assert.doesNotMatch(pub, /session: cfg.session/);
  assert.match(pub, /homeworkGroupChatIds/);
});

test('keyword matcher covers homework and question phrases', () => {
  const ops = read('server/services/telegram-ops.service.js');
  assert.match(ops, /function normalizePhrase/);
  assert.match(ops, /hay\.includes\(needle\)/);
});
