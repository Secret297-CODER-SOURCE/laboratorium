import { api } from '/auth.js';
import { icon } from '/icons.js';
import { showPrompt } from '/dialog.js';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtBytes(n) {
  const v = Number(n) || 0;
  if (v < 1024) return `${v} B`;
  if (v < 1024 ** 2) return `${(v / 1024).toFixed(1)} KB`;
  if (v < 1024 ** 3) return `${(v / 1024 ** 2).toFixed(1)} MB`;
  return `${(v / 1024 ** 3).toFixed(1)} GB`;
}

function catLabel(cat) {
  return ({
    homework: 'ДЗ',
    question: 'питання',
    lead: 'лід',
    payment: 'оплата',
    otp: 'SMS / код',
    message: 'повідомлення',
  })[cat] || cat || '—';
}

export async function loadTelegramData() {
  return api('/admin/telegram');
}

export function renderTelegramPanel(data = {}) {
  const s = data.settings || {};
  const templates = data.templates || [];
  const autos = data.autoReplies || [];
  const chats = data.chats || [];
  const m = data.monitor || {};
  const stats = data.stats || {};
  const inbox = data.inbox || [];
  const hwEvents = data.hwEvents || [];
  const hwChats = data.hwChats || [];
  const keywords = data.keywords || [];
  const flows = data.flows || [];
  const canned = data.canned || [];
  const dbs = data.databases || {};
  const unread = stats.inboxUnread ?? inbox.filter((i) => i.status === 'unread').length;
  const pendingHw = stats.pendingTotal ?? (hwEvents.filter((e) => e.status === 'pending').length);
  return `<section class="admin-panel admin-panel--wide tg-ops">
    <div class="admin-panel-head">
      <div>
        <h2>${icon('chat', 'ico ico--md')}User-bot + адмін-бот</h2>
        <p class="crm-panel-sub">MTProto-акаунт (my.telegram.org): API ID + Hash. Inbox SMS, кілька чатів ДЗ, ключові фрази і n8n-потоки з однієї консолі.</p>
      </div>
      <span class="status-pill ${s.configured ? 'approved' : 'pending'}">${s.configured ? 'готовий' : 'не налаштовано'}</span>
    </div>
    <div class="tg-monitor-strip">
      <article><strong>${m.users ?? '—'}</strong><span>Користувачі</span></article>
      <article><strong>${m.errors24h ?? 0}</strong><span>Помилки 24h</span></article>
      <article><strong>${m.liveConferences ?? 0}</strong><span>Live кімнати</span></article>
      <article><strong>${m.botEnabled ? 'он' : 'оф'}</strong><span>Telegram</span></article>
      <article><strong>${unread}</strong><span>Inbox</span></article>
      <article><strong>${pendingHw}</strong><span>ДЗ на перевірку</span></article>
    </div>
    <div class="tg-persona-grid">
      <article class="admin-panel">
        <h3>Адмін</h3>
        <p class="crm-panel-sub">/start /monitor /inbox /reply /pay_ask /hw_chats /stats. Ідентичність адміна не змінюється. Відповідь з inbox іде від user-bot.</p>
      </article>
      <article class="admin-panel">
        <h3>User-bot (учні)</h3>
        <p class="crm-panel-sub">/cabinet /tools /ctf /schedule /pay /me. Не бачать адмін-мануал. Привʼязка: username = handle.</p>
      </article>
      <article class="admin-panel">
        <h3>Потоки (n8n-режим)</h3>
        <p class="crm-panel-sub">Діалоги для лідів і учнів: send → wait → branch → notify_admin. Офер курсу від особи user-bot, без другого акаунта.</p>
      </article>
    </div>

    <form class="admin-inline-form tg-settings" id="tg-settings" data-hw-ids="${esc((s.homeworkGroupChatIds || []).join(','))}">
      <label class="admin-check"><input type="checkbox" name="enabled" ${s.enabled ? 'checked' : ''}> Увімкнено</label>
      <input class="admin-inp" name="apiId" inputmode="numeric" placeholder="API ID" value="${esc(s.apiId || '')}" autocomplete="off">
      <input class="admin-inp" name="apiHash" type="password" placeholder="${s.hasApiHash ? 'API Hash збережено — введіть новий щоб змінити' : 'API Hash'}" autocomplete="off">
      <input class="admin-inp" name="adminUsername" placeholder="@username адміна (необовʼязково)" value="${esc(s.adminUsername || '')}">
      <select class="admin-inp" name="adminChatId" id="tg-admin-chat" ${s.hasSession ? '' : 'disabled'}>
        <option value="">Адмін-чат — оберіть зі списку</option>
        ${s.adminChatId ? `<option value="${esc(s.adminChatId)}" selected>Збережено: ${esc(s.adminChatId)}</option>` : ''}
      </select>
      <select class="admin-inp" name="homeworkGroupChatId" id="tg-hw-chat" ${s.hasSession ? '' : 'disabled'}>
        <option value="">Основна група ДЗ</option>
        ${s.homeworkGroupChatId ? `<option value="${esc(s.homeworkGroupChatId)}" selected>Збережено: ${esc(s.homeworkGroupChatId)}</option>` : ''}
      </select>
      <label class="admin-check"><input type="checkbox" name="notifyInbox" ${s.notifyInbox !== false ? 'checked' : ''}> SMS/inbox → адмін</label>
      <input class="admin-inp" name="quietStart" inputmode="numeric" placeholder="Тиша з (год)" value="${esc(s.quietStart ?? '')}" style="max-width:8rem">
      <input class="admin-inp" name="quietEnd" inputmode="numeric" placeholder="Тиша до" value="${esc(s.quietEnd ?? '')}" style="max-width:8rem">
      <input class="admin-inp" name="slaMinutes" inputmode="numeric" placeholder="SLA хв" value="${esc(s.slaMinutes || 45)}" style="max-width:8rem">
      <button type="submit" class="btn btn--primary btn--sm">Зберегти</button>
    </form>
    <form class="admin-inline-form tg-login" id="tg-login">
      <input class="admin-inp" name="phone" placeholder="Телефон +380…" autocomplete="off">
      <button type="submit" class="btn btn--outline btn--sm" id="tg-send-code">Надіслати код</button>
      <input class="admin-inp" name="code" placeholder="Код з Telegram" autocomplete="one-time-code" inputmode="numeric">
      <input class="admin-inp" name="password" type="password" placeholder="Пароль 2FA (якщо є)" autocomplete="off">
      <button type="button" class="btn btn--outline btn--sm" id="tg-confirm-login">Увійти</button>
      ${s.hasSession ? `<button type="button" class="btn btn--ghost btn--sm" id="tg-logout">Вийти з акаунта</button>` : ''}
    </form>
    <p class="billing-hint">${s.hasSession
      ? `Сесія активна${s.phoneMasked ? ` · ${esc(s.phoneMasked)}` : ''}. Оберіть чати зі списку діалогів. Quiet hours глушать ping, окрім ДЗ/оплати/SMS.`
      : 'API ID і Hash беріть на my.telegram.org/apps, збережіть, потім увійдіть номером акаунта. Після входу зʼявиться список чатів.'}</p>

    <nav class="tg-mode-tabs" aria-label="Режими user-bot">
      <button type="button" class="tg-mode-tab is-active" data-tg-mode="inbox">Inbox${unread ? ` · ${unread}` : ''}</button>
      <button type="button" class="tg-mode-tab" data-tg-mode="hw">ДЗ-чати</button>
      <button type="button" class="tg-mode-tab" data-tg-mode="flows">Потоки</button>
      <button type="button" class="tg-mode-tab" data-tg-mode="stats">Статистика</button>
      <button type="button" class="tg-mode-tab" data-tg-mode="dbs">Бази</button>
    </nav>

    <div class="tg-mode-pane is-active" data-tg-pane="inbox">
      ${renderInbox(inbox, canned)}
    </div>
    <div class="tg-mode-pane" data-tg-pane="hw">
      ${renderHwOps({ hwChats, hwEvents, keywords, autos })}
    </div>
    <div class="tg-mode-pane" data-tg-pane="flows">
      ${renderFlows(flows, chats)}
    </div>
    <div class="tg-mode-pane" data-tg-pane="stats">
      ${renderStats(stats, templates)}
    </div>
    <div class="tg-mode-pane" data-tg-pane="dbs">
      ${renderDatabases(dbs)}
    </div>

    <div class="admin-grid" style="margin-top:20px">
      <section class="admin-panel">
        <h3>Шаблони повідомлень</h3>
        <div class="admin-list">
          ${templates.map((t) => `
            <article class="admin-list-item">
              <div>
                <strong>${esc(t.title)}</strong>
                <div class="homework-history-meta">${esc(t.key)}</div>
                <p class="homework-history-note">${esc(t.body)}</p>
              </div>
              <button type="button" class="btn btn--outline btn--sm tg-edit-tpl" data-key="${esc(t.key)}" data-title="${esc(t.title)}">${icon('edit', 'ico ico--sm')}</button>
            </article>`).join('') || '<p class="empty-state">Немає шаблонів</p>'}
        </div>
      </section>

      <section class="admin-panel">
        <h3>Швидкі дії</h3>
        <div class="tg-actions" style="display:flex;flex-wrap:wrap;gap:8px">
          <button type="button" class="btn btn--outline btn--sm" id="tg-send-lead">${icon('plus', 'ico ico--sm')}Лід (зацікавлення)</button>
          <button type="button" class="btn btn--outline btn--sm" id="tg-hw-group">ДЗ у всі групи</button>
          <button type="button" class="btn btn--outline btn--sm" id="tg-pay-ask">Оплата → вибір учнів</button>
          <button type="button" class="btn btn--outline btn--sm" id="tg-reply">Відповісти в чат</button>
          <button type="button" class="btn btn--outline btn--sm" id="tg-digest">Дайджест адміну</button>
          <button type="button" class="btn btn--outline btn--sm" id="tg-followup">Follow-up SLA</button>
          <button type="button" class="btn btn--outline btn--sm" id="tg-broadcast">Розсилка</button>
        </div>
        <h3 style="margin-top:20px">Класичні авто-відповіді</h3>
        <form class="admin-inline-form" id="tg-auto-add">
          <input class="admin-inp" name="trigger" placeholder="Тригер (фраза)" required>
          <input class="admin-inp" name="reply" placeholder="Відповідь" required>
          <button type="submit" class="btn btn--primary btn--sm">Додати</button>
        </form>
        <div class="admin-list" style="margin-top:12px">
          ${autos.map((a) => `
            <div class="admin-list-item">
              <div><strong>«${esc(a.trigger_text)}»</strong> → ${esc(a.reply_text)}
                <div class="homework-history-meta">${a.is_active ? 'активна' : 'вимкнена'} · ${esc(a.match_mode)}</div>
              </div>
              ${a.is_active ? `<button type="button" class="btn btn--ghost btn--sm tg-auto-off" data-id="${a.id}">Вимкнути</button>` : ''}
            </div>`).join('') || '<p class="empty-state">Немає авто-відповідей</p>'}
        </div>
      </section>
    </div>

    <section class="admin-panel admin-panel--wide" style="margin-top:16px">
      <h3>Відомі чати</h3>
      <div class="admin-table-wrap"><table class="admin-table">
        <thead><tr><th>Chat</th><th>Тип</th><th>Username</th><th>Учень</th><th>Прапорці</th><th></th></tr></thead>
        <tbody>
          ${chats.map((c) => `<tr>
            <td><code>${esc(c.chat_id)}</code><div class="billing-user-sub">${esc(c.title || '')}</div></td>
            <td>${esc(c.chat_type)}</td>
            <td>${c.username ? `@${esc(c.username)}` : '—'}</td>
            <td>${c.linked_user_id || '—'}</td>
            <td>${c.is_admin ? 'admin ' : ''}${c.is_group_homework ? 'hw-group' : ''}</td>
            <td><button type="button" class="btn btn--ghost btn--sm tg-link-user" data-chat-id="${esc(c.chat_id)}">Привʼязати user_id</button></td>
          </tr>`).join('') || '<tr><td colspan="6" class="empty-state">Поки ніхто не писав боту</td></tr>'}
        </tbody>
      </table></div>
    </section>
  </section>`;
}

function renderInbox(inbox, canned) {
  return `<section class="admin-panel admin-panel--wide">
    <div class="admin-panel-head">
      <h3>Inbox · SMS і особисті</h3>
      <p class="crm-panel-sub">Адмін пише текст тут — user-bot надсилає людині. Ключові фрази вже класифікують ДЗ / питання / ліда.</p>
    </div>
    ${canned.length ? `<div class="tg-canned">${canned.map((c) => `
      <button type="button" class="tg-canned-chip" data-canned="${esc(c.body)}">${esc(c.title)}</button>`).join('')}</div>` : ''}
    <div class="tg-inbox">
      ${inbox.map((row) => `
        <article class="tg-inbox-card tg-inbox-card--${esc(row.status)}" data-inbox-id="${row.id}" data-chat-id="${esc(row.chat_id)}">
          <header>
            <strong>${row.from_username ? `@${esc(row.from_username)}` : esc(row.chat_id)}</strong>
            <span class="tg-cat tg-cat--${esc(row.category)}">${esc(catLabel(row.category))}</span>
            <span class="homework-history-meta">${esc(row.status)} · ${esc((row.created_at || '').replace('T', ' ').slice(0, 16))}</span>
          </header>
          <p>${esc(row.body || '')}</p>
          <div class="tg-composer">
            <textarea class="admin-inp tg-reply-text" rows="2" placeholder="Відповідь від user-bot…"></textarea>
            <div class="tg-composer-actions">
              <button type="button" class="btn btn--primary btn--sm tg-inbox-send">Надіслати</button>
              <button type="button" class="btn btn--ghost btn--sm tg-inbox-arch">Архів</button>
            </div>
          </div>
        </article>`).join('') || '<p class="empty-state">Немає вхідних. Коли хтось напише боту — зʼявиться тут і в Telegram адміна.</p>'}
    </div>
  </section>`;
}

function renderHwOps({ hwChats, hwEvents, keywords }) {
  return `<div class="admin-grid">
    <section class="admin-panel">
      <h3>Чати для ДЗ (кілька)</h3>
      <p class="crm-panel-sub">Основний селект зверху + додаткові групи. Моніторинг «вот дз / є питання» працює в усіх активних.</p>
      <div id="tg-hw-multi" class="tg-hw-multi"></div>
      <div class="admin-list" style="margin-top:12px">
        ${hwChats.map((c) => `
          <div class="admin-list-item">
            <div>
              <strong>${esc(c.title || c.chat_id)}</strong>
              <div class="homework-history-meta"><code>${esc(c.chat_id)}</code> · ${c.is_active ? 'активний' : 'вимкнений'}</div>
            </div>
            <button type="button" class="btn btn--ghost btn--sm tg-hw-del" data-chat-id="${esc(c.chat_id)}">Прибрати</button>
          </div>`).join('') || '<p class="empty-state">Оберіть групи зі списку діалогів</p>'}
      </div>
      <h3 style="margin-top:20px">Ключові фрази</h3>
      <form class="admin-inline-form" id="tg-kw-add">
        <input class="admin-inp" name="phrase" placeholder="фраза (вот дз)" required>
        <select class="admin-inp" name="category">
          <option value="homework">ДЗ</option>
          <option value="question">питання</option>
          <option value="lead">лід</option>
          <option value="payment">оплата</option>
        </select>
        <select class="admin-inp" name="audience">
          <option value="any">будь-де</option>
          <option value="hw">лише чати ДЗ</option>
          <option value="private">особисті</option>
        </select>
        <input class="admin-inp" name="auto_reply" placeholder="авто-відповідь (необовʼязково)">
        <label class="admin-check"><input type="checkbox" name="enqueue_hw" checked> У чергу ДЗ</label>
        <button type="submit" class="btn btn--primary btn--sm">Додати фразу</button>
      </form>
      <div class="admin-list" style="margin-top:12px">
        ${keywords.map((k) => `
          <div class="admin-list-item">
            <div>
              <strong>«${esc(k.phrase)}»</strong>
              <div class="homework-history-meta">${esc(catLabel(k.category))} · ${esc(k.audience)} · ${k.enqueue_hw ? 'черга ДЗ' : 'без черги'}${k.auto_reply ? ` · «${esc(k.auto_reply)}»` : ''}</div>
            </div>
            <button type="button" class="btn btn--ghost btn--sm tg-kw-del" data-id="${k.id}">Видалити</button>
          </div>`).join('')}
      </div>
    </section>
    <section class="admin-panel">
      <h3>Черга з чатів</h3>
      <div class="admin-list">
        ${hwEvents.map((e) => `
          <article class="admin-list-item">
            <div>
              <strong>#${e.id} ${esc(catLabel(e.category))}</strong>
              <div class="homework-history-meta">${e.from_username ? `@${esc(e.from_username)}` : esc(e.chat_id)} · ${esc(e.status)}${e.linked_user_id ? ` · user ${e.linked_user_id}` : ''}</div>
              <p class="homework-history-note">${esc(e.body || '')}</p>
            </div>
            <div class="tg-hw-event-actions">
              ${e.status === 'pending' ? `
                <button type="button" class="btn btn--primary btn--sm tg-hw-review" data-id="${e.id}" data-status="reviewed">Прийнято</button>
                <button type="button" class="btn btn--outline btn--sm tg-hw-review" data-id="${e.id}" data-status="needs_fix">Правки</button>
              ` : `<span class="status-pill ${e.status === 'reviewed' ? 'approved' : 'pending'}">${esc(e.status)}</span>`}
            </div>
          </article>`).join('') || '<p class="empty-state">Немає здач із Telegram. Фрази «вот дз», «здаю дз», «є питання» вже в правилах.</p>'}
      </div>
    </section>
  </div>`;
}

function renderFlows(flows, chats) {
  const privateChats = chats.filter((c) => c.chat_type === 'private');
  return `<section class="admin-panel admin-panel--wide">
    <div class="admin-panel-head">
      <div>
        <h3>Конструктор діалогів</h3>
        <p class="crm-panel-sub">Вертикальний пайплайн як у n8n: повідомлення, очікування відповіді, гілка, пін адміну. Лідам — офер курсу, учням — допомога по ДЗ.</p>
      </div>
    </div>
    <form class="tg-flow-new" id="tg-flow-new">
      <input class="admin-inp" name="name" placeholder="Назва потоку" required>
      <select class="admin-inp" name="audience">
        <option value="lead">нові люди / ліди</option>
        <option value="student">існуючі учні</option>
        <option value="all">усі</option>
      </select>
      <select class="admin-inp" name="trigger_kind">
        <option value="keyword">за фразою</option>
        <option value="new_private">перше особисте</option>
        <option value="manual">лише вручну</option>
      </select>
      <input class="admin-inp" name="trigger_phrases" placeholder="тригери через кому: хочу курс, ціна">
      <div class="tg-flow-steps" data-steps>
        ${stepRow(0, 'send', 'Доброго дня! Це лаборатория. Що цікавить — програма, формат чи старт?')}
        ${stepRow(1, 'wait', '')}
        ${stepRow(2, 'notify_admin', 'Лід у діалозі. Відповісти з inbox.')}
        ${stepRow(3, 'end', '')}
      </div>
      <div class="tg-flow-step-add">
        <button type="button" class="btn btn--ghost btn--sm" data-add-step="send">+ send</button>
        <button type="button" class="btn btn--ghost btn--sm" data-add-step="wait">+ wait</button>
        <button type="button" class="btn btn--ghost btn--sm" data-add-step="branch">+ branch</button>
        <button type="button" class="btn btn--ghost btn--sm" data-add-step="notify_admin">+ notify</button>
        <button type="button" class="btn btn--ghost btn--sm" data-add-step="end">+ end</button>
      </div>
      <button type="submit" class="btn btn--primary btn--sm">Зберегти потік</button>
    </form>
    <div class="tg-flow-list">
      ${flows.map((f) => `
        <article class="tg-flow-card">
          <header>
            <strong>${esc(f.name)}</strong>
            <span class="status-pill ${f.is_active ? 'approved' : 'pending'}">${f.is_active ? 'on' : 'off'} · ${esc(f.audience)}</span>
          </header>
          <p class="homework-history-meta">${esc(f.trigger_kind)} · ${esc(f.trigger_phrases || '—')} · ${f.steps?.length || 0} кроків</p>
          <ol class="tg-flow-preview">${(f.steps || []).map((st) => `<li><code>${esc(st.type)}</code> ${esc(st.config?.body || '')}</li>`).join('')}</ol>
          <div class="tg-composer-actions">
            <select class="admin-inp tg-flow-target">${privateChats.map((c) => `<option value="${esc(c.chat_id)}">${esc(c.username ? `@${c.username}` : c.title || c.chat_id)}</option>`).join('') || '<option value="">немає чатів</option>'}</select>
            <button type="button" class="btn btn--outline btn--sm tg-flow-run" data-id="${f.id}">Запустити</button>
            <button type="button" class="btn btn--ghost btn--sm tg-flow-del" data-id="${f.id}">Видалити</button>
          </div>
        </article>`).join('') || '<p class="empty-state">Є дефолтні потоки після міграції: ліди і питання учнів.</p>'}
    </div>
  </section>`;
}

function stepRow(idx, type, body) {
  return `<div class="tg-step" data-step>
    <span class="tg-step-idx">${idx + 1}</span>
    <select class="admin-inp" data-step-type>
      ${['send', 'wait', 'branch', 'notify_admin', 'delay', 'end'].map((t) => `<option value="${t}"${t === type ? ' selected' : ''}>${t}</option>`).join('')}
    </select>
    <input class="admin-inp" data-step-body placeholder="текст / contains→goto" value="${esc(body || '')}">
    <button type="button" class="btn btn--ghost btn--sm" data-step-del aria-label="Прибрати крок">×</button>
  </div>`;
}

function renderStats(stats) {
  const site = stats.site || {};
  const tg = stats.telegram || {};
  return `<section class="admin-panel admin-panel--wide">
    <div class="tg-monitor-strip">
      <article><strong>${site.review ?? 0}</strong><span>Сайт: на перевірку</span></article>
      <article><strong>${site.completed ?? 0}</strong><span>Сайт: здано</span></article>
      <article><strong>${tg.pendingReview ?? 0}</strong><span>TG: на перевірку</span></article>
      <article><strong>${tg.reviewed ?? 0}</strong><span>TG: прийнято</span></article>
      <article><strong>${tg.openQuestions ?? 0}</strong><span>Відкриті питання</span></article>
      <article><strong>${stats.slaOpen ?? 0}</strong><span>SLA прострочено</span></article>
    </div>
    <div class="tg-extra-grid">
      <article class="admin-panel">
        <h3>Нагадування, які вже працюють</h3>
        <ul class="tg-feature-list">
          <li>ДЗ у кілька груп одночасно</li>
          <li>Індивідуальні нагадування з кабінету (homework-reminders)</li>
          <li>Оплата: /pay_ask зі списком учнів</li>
          <li>Quiet hours + SLA follow-up</li>
          <li>Ранковий дайджест inbox / черги ДЗ</li>
          <li>Розсилка учням або лідам від user-bot</li>
          <li>Авто-ack на «вот дз» і «є питання»</li>
        </ul>
      </article>
      <article class="admin-panel">
        <h3>Ще для адміна (наступний шар)</h3>
        <ul class="tg-feature-list">
          <li>Голосові / файли ДЗ як вкладення в чергу перевірки</li>
          <li>Привʼязка здачі TG → конкретне task_assignment</li>
          <li>Кнопки «прийнято / правки» прямо в Telegram адміна</li>
          <li>Календар слотів консультацій у потоці ліда</li>
          <li>Mute окремого чату без архіву inbox</li>
        </ul>
      </article>
    </div>
  </section>`;
}

function renderDatabases(dbs) {
  const sqlite = dbs.sqlite || {};
  const pg = dbs.postgres || {};
  const osint = dbs.osint || {};
  const labs = dbs.labs || {};
  return `<section class="admin-panel admin-panel--wide">
    <h3>Площина даних сайту</h3>
    <p class="crm-panel-sub">SQLite кабінету, Postgres на lab-data, каталог OSINT і машини учнів — в одному статусі. Налаштування хоста: вкладка Proxmox.</p>
    <div class="tg-db-plane">
      <article>
        <h4>SQLite · сайт</h4>
        <strong>${sqlite.present ? fmtBytes(sqlite.bytes) : 'немає файлу'}</strong>
        <span>${esc(sqlite.path || 'laboratorium.db')}</span>
      </article>
      <article>
        <h4>Postgres · lab-data</h4>
        <strong>${pg.configured ? esc(pg.host) : 'не привʼязано'}</strong>
        <span>db ${esc(pg.database || 'laboratorium')} · osint ${esc(pg.osintDb || 'osint')}</span>
      </article>
      <article>
        <h4>OSINT parquet</h4>
        <strong>${osint.catalog?.present ? `каталог ${fmtBytes(osint.catalog.bytes)}` : 'каталог офлайн'}</strong>
        <span>${osint.datasets || 0} датасетів · ${esc(osint.nfsExport || '/data/osint')}</span>
      </article>
      <article>
        <h4>VM учнів</h4>
        <strong>${labs.linked || 0} / ${labs.students || 0}</strong>
        <span>привʼязано · running ${labs.running || 0} · stopped ${labs.stopped || 0}</span>
      </article>
    </div>
  </section>`;
}

function fillChatSelect(sel, dialogs, currentId, emptyLabel) {
  if (!sel) return;
  const current = String(currentId || sel.value || '');
  sel.disabled = false;
  sel.innerHTML = `<option value="">${emptyLabel}</option>` + dialogs.map((d) => {
    const label = `${d.title}${d.username ? ` @${d.username}` : ''} · ${d.type}`;
    const selected = String(d.id) === current ? ' selected' : '';
    return `<option value="${esc(d.id)}"${selected}>${esc(label)}</option>`;
  }).join('');
  if (current && ![...sel.options].some((o) => o.value === current)) {
    sel.insertAdjacentHTML('beforeend', `<option value="${esc(current)}" selected>Збережено: ${esc(current)}</option>`);
  }
}

function fillHwMulti(dialogs, selectedIds) {
  const box = document.getElementById('tg-hw-multi');
  if (!box) return;
  const selected = new Set((selectedIds || []).map(String));
  const groups = (dialogs || []).filter((d) => d.type !== 'user' && d.type !== 'private');
  const list = groups.length ? groups : dialogs || [];
  box.innerHTML = list.map((d) => {
    const checked = selected.has(String(d.id)) ? 'checked' : '';
    return `<label class="tg-hw-chip"><input type="checkbox" name="hwChat" value="${esc(d.id)}" ${checked}> ${esc(d.title || d.id)}</label>`;
  }).join('') || '<p class="empty-state">Немає групових діалогів — напишіть боту з групи або /set_hw_group</p>';
}

async function hydrateTelegramDialogs(settings = {}) {
  const adminSel = document.getElementById('tg-admin-chat');
  const hwSel = document.getElementById('tg-hw-chat');
  if (!adminSel || !settings.hasSession) return;
  try {
    const { dialogs } = await api('/admin/telegram/dialogs');
    const list = dialogs || [];
    fillChatSelect(adminSel, list, settings.adminChatId, 'Адмін-чат — оберіть зі списку');
    fillChatSelect(hwSel, list, settings.homeworkGroupChatId, 'Основна група ДЗ');
    fillHwMulti(list, settings.homeworkGroupChatIds || (settings.homeworkGroupChatId ? [settings.homeworkGroupChatId] : []));
  } catch (err) {
    adminSel.disabled = false;
    if (!adminSel.options.length) {
      adminSel.innerHTML = `<option value="">${esc(err.message || 'Не вдалося завантажити чати')}</option>`;
    }
  }
}

function collectSteps(root) {
  return [...root.querySelectorAll('[data-step]')].map((el, idx) => {
    const type = el.querySelector('[data-step-type]')?.value || 'send';
    const raw = el.querySelector('[data-step-body]')?.value || '';
    const config = {};
    if (type === 'branch') {
      config.matches = raw.split(',').map((part) => {
        const [contains, goto] = part.split('→').map((s) => s.trim());
        return { contains, goto: parseInt(goto, 10) };
      }).filter((m) => m.contains);
    } else if (raw) {
      config.body = raw;
    }
    return { idx, type, config };
  });
}

export function bindTelegramPanelEvents(showToast, reload) {
  const adminSel = document.getElementById('tg-admin-chat');
  const settingsForm = document.getElementById('tg-settings');
  hydrateTelegramDialogs({
    hasSession: !!(adminSel && !adminSel.disabled),
    adminChatId: adminSel?.value,
    homeworkGroupChatId: document.getElementById('tg-hw-chat')?.value,
    homeworkGroupChatIds: (settingsForm?.dataset.hwIds || '').split(',').filter(Boolean),
  });

  document.querySelectorAll('[data-tg-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.tgMode;
      document.querySelectorAll('[data-tg-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('[data-tg-pane]').forEach((p) => p.classList.toggle('is-active', p.dataset.tgPane === mode));
    });
  });

  document.getElementById('tg-settings')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const extra = [...document.querySelectorAll('#tg-hw-multi input:checked')].map((i) => i.value);
    const body = {
      enabled: fd.get('enabled') === 'on',
      apiId: fd.get('apiId'),
      adminUsername: fd.get('adminUsername'),
      adminChatId: fd.get('adminChatId'),
      homeworkGroupChatId: fd.get('homeworkGroupChatId'),
      homeworkGroupChatIds: extra.length ? extra : (fd.get('homeworkGroupChatId') ? [fd.get('homeworkGroupChatId')] : []),
      notifyInbox: fd.get('notifyInbox') === 'on',
      quietStart: fd.get('quietStart'),
      quietEnd: fd.get('quietEnd'),
      slaMinutes: fd.get('slaMinutes'),
    };
    const apiHash = String(fd.get('apiHash') || '').trim();
    if (apiHash) body.apiHash = apiHash;
    try {
      await api('/admin/telegram/settings', { method: 'PATCH', body: JSON.stringify(body) });
      showToast('Збережено');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tg-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/admin/telegram/login/code', {
        method: 'POST',
        body: JSON.stringify({ phone: fd.get('phone') }),
      });
      showToast('Код надіслано');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tg-confirm-login')?.addEventListener('click', async () => {
    const form = document.getElementById('tg-login');
    const fd = new FormData(form);
    const body = { code: fd.get('code') };
    const password = String(fd.get('password') || '').trim();
    if (password) body.password = password;
    try {
      const res = await api('/admin/telegram/login/confirm', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (res.needsPassword) {
        showToast('Введіть пароль 2FA і натисніть Увійти ще раз', 'error');
        return;
      }
      showToast('Увійшли в Telegram');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tg-logout')?.addEventListener('click', async () => {
    try {
      await api('/admin/telegram/logout', { method: 'POST' });
      showToast('Сесію скинуто');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.querySelectorAll('.tg-edit-tpl').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const body = await showPrompt(`Текст шаблону «${btn.dataset.title}»:`);
      if (body === null) return;
      try {
        await api(`/admin/telegram/templates/${btn.dataset.key}`, {
          method: 'PATCH',
          body: JSON.stringify({ body, title: btn.dataset.title }),
        });
        showToast('Шаблон оновлено');
        reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.getElementById('tg-auto-add')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/admin/telegram/auto-replies', {
        method: 'POST',
        body: JSON.stringify({
          trigger_text: fd.get('trigger'),
          reply_text: fd.get('reply'),
        }),
      });
      showToast('Авто-відповідь додано');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.querySelectorAll('.tg-auto-off').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/admin/telegram/auto-replies/${btn.dataset.id}/disable`, { method: 'POST' });
        reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.querySelectorAll('.tg-link-user').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const userId = await showPrompt('user_id учня з адмінки:');
      if (!userId) return;
      try {
        await api('/admin/telegram/link-chat', {
          method: 'POST',
          body: JSON.stringify({ chat_id: btn.dataset.chatId, user_id: parseInt(userId, 10) }),
        });
        showToast('Привʼязано');
        reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.getElementById('tg-send-lead')?.addEventListener('click', async () => {
    const target = await showPrompt('chat_id або @username:');
    if (!target) return;
    try {
      const res = await api('/admin/telegram/send-lead', {
        method: 'POST',
        body: JSON.stringify({ target }),
      });
      showToast(res.ok ? 'Надіслано' : (res.error || 'Помилка'), res.ok ? 'success' : 'error');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tg-hw-group')?.addEventListener('click', async () => {
    try {
      const res = await api('/admin/telegram/hw-group', { method: 'POST' });
      showToast(res.ok ? `Нагадування: ${res.sent || 1} чат(ів)` : (res.error || 'Помилка'), res.ok ? 'success' : 'error');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tg-pay-ask')?.addEventListener('click', async () => {
    try {
      const res = await api('/admin/telegram/pay-ask', { method: 'POST' });
      showToast(res.ok ? 'Список учнів надіслано адміну в Telegram' : (res.error || 'Помилка'), res.ok ? 'success' : 'error');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tg-reply')?.addEventListener('click', async () => {
    const chatId = await showPrompt('chat_id:');
    if (!chatId) return;
    const text = await showPrompt('Текст відповіді:');
    if (!text) return;
    try {
      const res = await api('/admin/telegram/reply', {
        method: 'POST',
        body: JSON.stringify({ chat_id: chatId, text }),
      });
      showToast(res.ok ? 'Відповідь надіслано' : (res.error || 'Помилка'), res.ok ? 'success' : 'error');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tg-digest')?.addEventListener('click', async () => {
    try {
      const res = await api('/admin/telegram/digest', { method: 'POST' });
      showToast(res.ok ? 'Дайджест надіслано' : (res.error || 'Немає admin chat'), res.ok ? 'success' : 'error');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tg-followup')?.addEventListener('click', async () => {
    try {
      const res = await api('/admin/telegram/followup', { method: 'POST' });
      showToast(`Follow-up: ${res.sent || 0}/${res.total || 0}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tg-broadcast')?.addEventListener('click', async () => {
    const audience = await showPrompt('Аудиторія: students або leads');
    if (!audience) return;
    const text = await showPrompt('Текст розсилки від user-bot:');
    if (!text) return;
    try {
      const res = await api('/admin/telegram/broadcast', {
        method: 'POST',
        body: JSON.stringify({ audience: audience.trim(), text }),
      });
      showToast(res.ok ? `Надіслано ${res.sent}/${res.total}` : (res.error || 'Помилка'), res.ok ? 'success' : 'error');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.querySelectorAll('.tg-inbox-send').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('[data-chat-id]');
      const text = card.querySelector('.tg-reply-text')?.value?.trim();
      if (!text) return;
      try {
        const res = await api('/admin/telegram/reply', {
          method: 'POST',
          body: JSON.stringify({
            chat_id: card.dataset.chatId,
            text,
            inbox_id: card.dataset.inboxId,
          }),
        });
        showToast(res.ok ? 'Надіслано' : (res.error || 'Помилка'), res.ok ? 'success' : 'error');
        if (res.ok) reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.querySelectorAll('.tg-inbox-arch').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('[data-inbox-id]');
      try {
        await api(`/admin/telegram/inbox/${card.dataset.inboxId}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'archived' }),
        });
        reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.querySelectorAll('[data-canned]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const first = document.querySelector('.tg-reply-text');
      if (first) first.value = btn.dataset.canned;
    });
  });

  document.querySelectorAll('.tg-hw-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/admin/telegram/hw-chats/${encodeURIComponent(btn.dataset.chatId)}`, { method: 'DELETE' });
        reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.getElementById('tg-kw-add')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/admin/telegram/keywords', {
        method: 'POST',
        body: JSON.stringify({
          phrase: fd.get('phrase'),
          category: fd.get('category'),
          audience: fd.get('audience'),
          autoReply: fd.get('auto_reply'),
          enqueueHw: fd.get('enqueue_hw') === 'on',
        }),
      });
      showToast('Фразу додано');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.querySelectorAll('.tg-kw-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/admin/telegram/keywords/${btn.dataset.id}`, { method: 'DELETE' });
        reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.querySelectorAll('.tg-hw-review').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const note = btn.dataset.status === 'needs_fix'
        ? (await showPrompt('Коментар до правок:'))
        : '';
      try {
        await api(`/admin/telegram/hw-events/${btn.dataset.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: btn.dataset.status, note }),
        });
        reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.querySelectorAll('[data-add-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = document.querySelector('#tg-flow-new [data-steps]');
      if (!box) return;
      box.insertAdjacentHTML('beforeend', stepRow(box.children.length, btn.dataset.addStep, ''));
      box.querySelectorAll('.tg-step-idx').forEach((el, i) => { el.textContent = String(i + 1); });
    });
  });

  document.getElementById('tg-flow-new')?.addEventListener('click', (e) => {
    if (!e.target.closest('[data-step-del]')) return;
    e.target.closest('[data-step]')?.remove();
    document.querySelectorAll('#tg-flow-new .tg-step-idx').forEach((el, i) => { el.textContent = String(i + 1); });
  });

  document.getElementById('tg-flow-new')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/admin/telegram/flows', {
        method: 'POST',
        body: JSON.stringify({
          name: fd.get('name'),
          audience: fd.get('audience'),
          triggerKind: fd.get('trigger_kind'),
          triggerPhrases: fd.get('trigger_phrases'),
          steps: collectSteps(e.target),
        }),
      });
      showToast('Потік збережено');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.querySelectorAll('.tg-flow-run').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const chatId = btn.parentElement.querySelector('.tg-flow-target')?.value;
      if (!chatId) return;
      try {
        await api('/admin/telegram/flows/start', {
          method: 'POST',
          body: JSON.stringify({ flow_id: parseInt(btn.dataset.id, 10), chat_id: chatId }),
        });
        showToast('Потік запущено');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.querySelectorAll('.tg-flow-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/admin/telegram/flows/${btn.dataset.id}`, { method: 'DELETE' });
        reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}
