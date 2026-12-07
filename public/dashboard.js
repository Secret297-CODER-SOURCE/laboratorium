import {
  api, getToken, getUser, setSession, clearSession, requireAuthAsync, handleSessionError,
  initTheme,
} from '/auth.js';
import { icon, initNavIcons } from '/icons.js';
import { initSiteHeader, refreshAppNav } from '/site-header.js';
import { loadTabAccess, dashTabAllowed, firstAllowedDashTab, setAllowedTabs } from '/tab-access.js';
import { initI18n, t, getLocale } from '/i18n.js';
import { initLabTools } from '/lab-tools.js';
import { initOsintExplorer } from '/osint-explorer.js';
import { showConfirm, showForm } from '/dialog.js';
import { loadSandboxInfo, initCodeEditor } from '/code-editor.js';
import { loadCircuitsInfo, initCircuitsLab } from '/circuits-lab.js';
import { getAttribution } from '/marketing-attribution.js';
import { trackPageView } from '/analytics.js';
import { renderAchievementCard } from '/achievement-cards.js';
import { mountUnifiedCalendar } from '/unified-calendar.js';

function dateLocale() {
  return { uk: 'uk-UA', en: 'en-US', ru: 'ru-RU' }[getLocale()] || 'uk-UA';
}

function timerHtml(left) {
  const label = left <= 0 ? t('Час вийшов') : formatTimerRemaining(left);
  return `${icon('clock', 'ico ico--sm')} ${label}`;
}

function setTimerElement(el, left) {
  el.innerHTML = timerHtml(left);
}

function statusMark(ok) {
  return icon(ok ? 'check' : 'x', `ico ico--sm ${ok ? 'ico--ok' : 'ico--err'}`);
}

if (!(await requireAuthAsync())) throw new Error('auth');

initTheme();
initI18n();
initSiteHeader({ showLogout: true, navMode: 'app' });
initNavIcons();

let dashboardData = null;
let activeDashTab = new URLSearchParams(location.search).get('tab') || 'home';

const ARTICLE_STATUS_LABELS = {
  draft: 'Чернетка',
  submitted: 'Надіслано',
  published: 'Опубліковано',
};

function showToast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast toast--${type}`;
  el.hidden = false;
  setTimeout(() => { el.hidden = true; }, 3500);
}

let taskTimerIntervals = [];
let quizTimerInterval = null;
let activeSupportThreadId = null;

function clearTaskTimers() {
  taskTimerIntervals.forEach(clearInterval);
  taskTimerIntervals = [];
}

function formatDurationLabel(seconds) {
  if (seconds == null || seconds < 0) return '—';
  if (seconds < 60) return t('{s} с', { s: seconds });
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? t('{m} хв {s} с', { m, s }) : t('{m} хв', { m });
}

function formatTimerRemaining(ms) {
  if (ms <= 0) return '00:00';
  const totalSec = Math.ceil(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function parseTaskDate(str) {
  if (!str) return null;
  const d = new Date(String(str).replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? null : d;
}

function initTaskTimers(tasks) {
  clearTaskTimers();
  tasks.forEach(t => {
    if (t.status !== 'taken' || !t.time_limit_minutes || !t.taken_at) return;
    const el = document.getElementById(`task-timer-${t.id}`);
    if (!el) return;
    const start = parseTaskDate(t.taken_at);
    if (!start) return;
    const deadline = start.getTime() + t.time_limit_minutes * 60000;
    const tick = () => {
      const left = deadline - Date.now();
      setTimerElement(el, left);
      el.classList.toggle('task-timer--expired', left <= 0);
    };
    tick();
    taskTimerIntervals.push(setInterval(tick, 1000));
  });
}

function stopQuizTimer() {
  if (quizTimerInterval) {
    clearInterval(quizTimerInterval);
    quizTimerInterval = null;
  }
  const el = document.getElementById('quiz-timer');
  if (el) el.hidden = true;
}

function startQuizTimer(startedAt, limitMinutes, onExpire) {
  stopQuizTimer();
  if (!limitMinutes || !startedAt) return;
  const el = document.getElementById('quiz-timer');
  if (!el) return;
  const start = parseTaskDate(startedAt);
  if (!start) return;
  el.hidden = false;
  const deadline = start.getTime() + limitMinutes * 60000;
  const tick = () => {
    const left = deadline - Date.now();
    el.innerHTML = timerHtml(left);
    el.classList.toggle('quiz-timer--warn', left > 0 && left < 60000);
    el.classList.toggle('quiz-timer--expired', left <= 0);
    if (left <= 0) {
      stopQuizTimer();
      onExpire?.();
    }
  };
  tick();
  quizTimerInterval = setInterval(tick, 1000);
}

let ctfTimerIntervals = [];
let ctfAllChallenges = [];
let ctfFiltersBound = false;
let ctfActivityInterval = null;

const CTF_CATEGORY_LABELS = {
  web: 'Web', network: 'Network / Pwn', crypto: 'Crypto',
  forensics: 'Forensics', reverse: 'Reverse', osint: 'OSINT', misc: 'Misc',
};

function clearCtfTimers() {
  ctfTimerIntervals.forEach(clearInterval);
  ctfTimerIntervals = [];
}

function initCtfTimers(challenges) {
  clearCtfTimers();
  challenges.forEach(c => {
    if (c.completed || !c.time_limit_minutes || !c.started_at) return;
    const el = document.getElementById(`ctf-timer-${c.id}`);
    if (!el) return;
    const start = parseTaskDate(c.started_at);
    if (!start) return;
    const deadline = start.getTime() + c.time_limit_minutes * 60000;
    const tick = () => {
      const left = deadline - Date.now();
      setTimerElement(el, left);
      el.classList.toggle('task-timer--expired', left <= 0);
    };
    tick();
    ctfTimerIntervals.push(setInterval(tick, 1000));
  });
}

const TASK_COLUMNS = [
  { status: 'available', label: 'Задача' },
  { status: 'taken', label: 'Взяв задачу' },
  { status: 'review', label: 'На перевірку' },
  { status: 'completed', label: 'Завершено' },
];

function renderDashboard(data) {
  dashboardData = data;
  const {
    user, rank, tier, nextTier, enrollments, bountyLog, challenges, tasks, stats,
    canWriteArticles, articles, ctfAwards,
  } = data;

  document.getElementById('avatar').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('user-name').textContent = user.name;
  document.getElementById('user-handle').textContent = `@${user.handle}`;
  document.getElementById('user-tier').textContent = user.tier;
  document.getElementById('stat-points').textContent = user.bounty_points.toLocaleString(dateLocale());
  document.getElementById('stat-rank').textContent = `#${rank}`;
  document.getElementById('stat-challenges').textContent = `${stats.challenges_completed}/${stats.challenges_total}`;
  document.getElementById('stat-programs').textContent = stats.programs_count;

  document.getElementById('tier-current').textContent = tier.name;
  if (nextTier) {
    const remaining = nextTier.min - user.bounty_points;
    document.getElementById('tier-next-label').textContent = t('до {tier}: {remaining} pts', { tier: nextTier.name, remaining });
    const range = nextTier.min - tier.min;
    const progress = ((user.bounty_points - tier.min) / range) * 100;
    document.getElementById('tier-progress').style.width = `${Math.min(100, progress)}%`;
  } else {
    document.getElementById('tier-next-label').textContent = t('максимальний ранг');
    document.getElementById('tier-progress').style.width = '100%';
  }

  document.getElementById('profile-name').value = user.name;
  document.getElementById('profile-handle').value = user.handle;
  document.getElementById('profile-email').value = user.email;
  document.getElementById('profile-bio').value = user.profile_bio || '';
  document.getElementById('profile-public').checked = user.profile_public !== false;
  document.getElementById('profile-share-solutions').checked = user.profile_share_solutions === true;
  renderProfileAwardControls(data);
  const publicProfileLink = document.getElementById('public-profile-link');
  publicProfileLink.href = `/student-profile.html?handle=${encodeURIComponent(user.handle)}`;
  publicProfileLink.hidden = false;
  publicProfileLink.title = user.profile_public === false
    ? 'Профіль прихований від інших учасників'
    : 'Переглянути, як профіль бачать інші учасники';

  renderEnrollments(enrollments);
  renderGroupContent(data.groupContent || []);
  loadSchedule();
  renderChallenges(challenges);
  renderQuizzes(data.quizzes || []);
  renderTasks(tasks || [], stats);
  renderLearningHistory(data.learningHistory || {});
  renderBountyLog(bountyLog);
  renderCtfAwards(ctfAwards || []);
  loadReferralSummary();
  loadSupportCenter();
  setupDashTabs(canWriteArticles);
  if (canWriteArticles) {
    renderArticles(articles || []);
  }

  async function loadReferralSummary() {
    const panel = document.getElementById('student-referral-panel');
    if (!panel) return;
    try {
      const { referral } = await api('/referrals/me');
      document.getElementById('student-referral-description').textContent = referral.enabled
        ? 'Поділіться посиланням потрібної програми. Заявка має бути оформлена за ним і схвалена власником, щоб була нарахована відповідна винагорода.'
        : 'Базові реферальні нагороди вимкнені. Якщо вам призначено окрему активну програму, її посилання та умови показані нижче.';
      const programList = document.getElementById('student-referral-program-list');
      programList.innerHTML = referral.programs.length
        ? referral.programs.map(program => {
          const rewards = [
            Number(program.reward_points) > 0
              ? `${Number(program.reward_points).toLocaleString(dateLocale())} bounty-балів`
              : '',
            Number(program.credit_amount) > 0
              ? `${Number(program.credit_amount).toLocaleString(dateLocale())} кредиту-знижки`
              : '',
          ].filter(Boolean).join(' і ');
          return `<article class="student-referral-program">
            <div><h3>${escapeHtml(program.name)}</h3>
              <p>${escapeHtml(program.description || 'Винагорода нараховується після схвалення заявки власником.')}</p>
              <small>За схвалену заявку: ${escapeHtml(rewards || 'без винагороди')}</small>
            </div>
            <div class="referral-link-row">
              <input class="admin-inp" readonly value="${escapeHtml(program.link)}" aria-label="Реферальне посилання: ${escapeHtml(program.name)}">
              <button type="button" class="btn btn--outline btn--sm student-referral-copy" data-ref-link="${escapeHtml(program.link)}">Копіювати</button>
            </div>
          </article>`;
        }).join('')
        : `<article class="student-referral-program">
            <div><h3>Особисте запрошення</h3>
              <p>Поділіться цим посиланням з другом. Коли заявку за ним схвалять, ми зарахуємо її до вашого запрошення; винагороду нараховують за правилами активних програм.</p>
            </div>
            <div class="referral-link-row">
              <input class="admin-inp" readonly value="${escapeHtml(referral.link)}" aria-label="Особисте реферальне посилання">
              <button type="button" class="btn btn--outline btn--sm student-referral-copy" data-ref-link="${escapeHtml(referral.link)}">Копіювати</button>
            </div>
          </article>`;
      document.getElementById('student-referral-summary').textContent =
        `Прийняті заявки: ${referral.referrals} · Доступний кредит: ${Number(referral.credits.available || 0).toLocaleString(dateLocale())} · Використано: ${Number(referral.credits.applied || 0).toLocaleString(dateLocale())}`;
      document.getElementById('student-referral-applications').innerHTML = referral.applications.length
        ? `<h3>Заявки за посиланням</h3><ul>${referral.applications.map(app =>
          `<li>${escapeHtml(app.program)} · ${escapeHtml(APPLICATION_STATUS_LABELS[app.status] || app.status)}${app.rewarded ? ' · нагороду нараховано' : ''}</li>`,
        ).join('')}</ul>`
        : '';
      programList.querySelectorAll('.student-referral-copy').forEach(button => {
        button.onclick = async () => {
          try {
            await navigator.clipboard.writeText(button.dataset.refLink);
            showToast('Посилання скопійовано');
          } catch {
            button.closest('.referral-link-row').querySelector('input').select();
            showToast('Виділіть і скопіюйте посилання');
          }
        };
      });
    } catch (err) {
      panel.hidden = true;
      document.querySelector('.profile-invite-link')?.setAttribute('hidden', '');
      console.error('Could not load referral summary:', err);
    }
  }
  renderMyManuals(data.myManuals || []);
  if (activeDashTab === 'ctf') loadCtfPanel();
  if (activeDashTab === 'tests') loadQuizzesPanel();
  if (activeDashTab === 'lab') loadLabPanel();
  if (activeDashTab === 'code') initCodeEditor();
  if (activeDashTab === 'circuits') initCircuitsLab();
}

function renderCtfAwards(awards) {
  const root = document.getElementById('student-achievements');
  if (!root) return;
  root.innerHTML = awards.map(award => renderAchievementCard(award, { compact: true })).join('');
}

function renderProfileAwardControls(data) {
  const root = document.getElementById('profile-award-controls');
  if (!root) return;
  const { user, ctfAwards = [], stats = {} } = data;
  const hasCompletedHomework = (data.learningHistory?.submissions || [])
    .some((submission) => submission.status === 'completed');
  const candidates = [
    ...(user.bounty_points > 0 ? [{ id: 'first-points', label: 'Перші нагороди' }] : []),
    ...(hasCompletedHomework ? [{ id: 'first-task', label: 'Перше завдання' }] : []),
    ...(stats.challenges_completed > 0 ? [{ id: 'first-challenge', label: 'Перший challenge' }] : []),
    ...(stats.quizzes_passed > 0 ? [{ id: 'first-quiz', label: 'Перша перевірка знань' }] : []),
    ...(data.tier?.min > 0 ? [{ id: `tier-${data.tier.min}`, label: data.tier.name }] : []),
    ...ctfAwards.filter((award) => award.earned),
  ];
  const hidden = new Set(user.profile_hidden_awards || []);
  root.innerHTML = candidates.length
    ? candidates.map((award) => `<label class="profile-award-toggle">
        <input type="checkbox" data-profile-hidden-award="${escapeHtml(award.id)}" ${hidden.has(award.id) ? 'checked' : ''}>
        <span>${t('Приховати «{award}»', { award: escapeHtml(award.label) })}</span>
      </label>`).join('')
    : `<span class="empty-state">${t('Поки немає отриманих нагород.')}</span>`;
}

function renderLearningHistory(history) {
  const root = document.getElementById('learning-history');
  if (!root) return;
  const submissions = history.submissions || [];
  const lessons = history.lessons || [];
  const statusLabels = { review: t('На перевірці'), completed: t('Зараховано') };
  const assignmentsHtml = submissions.length ? submissions.map((item) => `
    <article class="learning-history-item">
      <div class="learning-history-item-head">
        <h3>${escapeHtml(item.title)}</h3>
        <span class="status-pill ${item.status}">${statusLabels[item.status] || escapeHtml(item.status)}</span>
      </div>
      <p>${escapeHtml(item.group_name || 'Навчальна група')} · ${item.completed_at || item.submitted_at ? formatDue(item.completed_at || item.submitted_at) : 'Дата не вказана'}</p>
      ${item.submission_note ? `<div class="learning-history-note">${escapeHtml(item.submission_note)}</div>` : ''}
      ${(item.submission_files || []).length ? `<div class="task-submission-files">${item.submission_files.map((file) => `
        <a href="${escapeHtml(file.url)}" target="_blank" rel="noopener noreferrer" class="task-submission-file">
          ${icon(file.mime_type?.startsWith('image/') ? 'image' : 'notes', 'ico ico--xs')}${escapeHtml(file.original_name)}
        </a>`).join('')}</div>` : ''}
    </article>`).join('') : `<p class="empty-state">${t('Зданих домашніх завдань поки немає.')}</p>`;
  const lessonsHtml = lessons.length ? lessons.map((lesson) => `
    <article class="learning-history-item learning-history-lesson">
      <h3>${escapeHtml(lesson.title)}</h3>
      <p>${escapeHtml(lesson.group_name)} · ${formatDue(lesson.lesson_at)}</p>
      ${lesson.topic ? `<div class="learning-history-note">${escapeHtml(lesson.topic)}</div>` : ''}
      ${lesson.my_absence ? `<span class="status-pill">${t('Ви повідомили про відсутність')}</span>` : ''}
    </article>`).join('') : `<p class="empty-state">${t('Минулі заняття з’являться після уроку.')}</p>`;
  root.innerHTML = `<div class="learning-history-columns">
    <section><h3>${t('Мої здані домашні завдання')}</h3>${assignmentsHtml}</section>
    <section><h3>${t('Уроки, що вже відбулися')}</h3>${lessonsHtml}</section>
  </div>`;
}

const ALL_TABS = ['home', 'ctf', 'tests', 'lab', 'code', 'circuits', 'article', 'manuals'];

function setupDashTabs(canWriteArticles) {
  const tabsEl = document.getElementById('dash-tabs');
  const articleBtn = document.getElementById('tab-article-btn');
  const codeBtn = document.getElementById('tab-code-btn');
  const circuitsBtn = document.getElementById('tab-circuits-btn');
  const articleAllowed = canWriteArticles && dashTabAllowed('article');
  const codeAllowed = canUseCode && dashTabAllowed('code');
  const circuitsAllowed = canUseCircuits && dashTabAllowed('circuits');

  if (!ALL_TABS.includes(activeDashTab)) activeDashTab = 'home';
  if (!dashTabAllowed(activeDashTab)) activeDashTab = firstAllowedDashTab('home');
  if (activeDashTab === 'article' && !articleAllowed) activeDashTab = firstAllowedDashTab('home');
  if (activeDashTab === 'code' && !codeAllowed) activeDashTab = firstAllowedDashTab('home');
  if (activeDashTab === 'circuits' && !circuitsAllowed) activeDashTab = firstAllowedDashTab('home');

  tabsEl.hidden = false;
  tabsEl.querySelectorAll('.dash-tab').forEach(tab => {
    const id = tab.dataset.tab;
    const allowed = dashTabAllowed(id);
    if (id === 'article') {
      tab.hidden = !articleAllowed;
    } else if (id === 'code') {
      tab.hidden = !codeAllowed;
    } else if (id === 'circuits') {
      tab.hidden = !circuitsAllowed;
    } else {
      tab.hidden = !allowed;
    }
    tab.classList.toggle('active', id === activeDashTab && !tab.hidden);
  });

  if (articleBtn) articleBtn.hidden = !articleAllowed;
  if (codeBtn) codeBtn.hidden = !codeAllowed;
  if (circuitsBtn) circuitsBtn.hidden = !circuitsAllowed;

  document.getElementById('dash-panel-home').hidden = activeDashTab !== 'home';
  document.getElementById('dash-panel-ctf').hidden = activeDashTab !== 'ctf';
  document.getElementById('dash-panel-tests').hidden = activeDashTab !== 'tests';
  document.getElementById('dash-panel-lab').hidden = activeDashTab !== 'lab';
  document.getElementById('dash-panel-code').hidden = activeDashTab !== 'code';
  const circuitsPanel = document.getElementById('dash-panel-circuits');
  if (circuitsPanel) circuitsPanel.hidden = activeDashTab !== 'circuits';
  document.getElementById('dash-panel-article').hidden = activeDashTab !== 'article';
  document.getElementById('dash-panel-manuals').hidden = activeDashTab !== 'manuals';
  if (activeDashTab === 'lab') applyLabSubtab();
}

function applyLabSubtab(name) {
  const allowed = ['vm', 'docker', 'tools', 'osint'];
  const fromUrl = new URLSearchParams(location.search).get('lab');
  const lab = allowed.includes(name) ? name : (allowed.includes(fromUrl) ? fromUrl : 'vm');
  document.querySelectorAll('.lab-subtab').forEach((t) => t.classList.toggle('active', t.dataset.lab === lab));
  const vm = document.getElementById('lab-panel-vm');
  const docker = document.getElementById('lab-panel-docker');
  const tools = document.getElementById('lab-panel-tools');
  const osint = document.getElementById('lab-panel-osint');
  if (!vm || !docker || !tools) return;
  vm.hidden = lab !== 'vm';
  docker.hidden = lab !== 'docker';
  tools.hidden = lab !== 'tools';
  if (osint) osint.hidden = lab !== 'osint';
  if (lab === 'tools') initLabTools();
  if (lab === 'osint') initOsintExplorer(document.getElementById('osint-explorer'));
  const url = new URL(location.href);
  if (lab === 'vm') url.searchParams.delete('lab');
  else url.searchParams.set('lab', lab);
  history.replaceState({}, '', url);
}

if (!window.__dashTabsBound) {
  window.__dashTabsBound = true;
  document.getElementById('dash-tabs')?.addEventListener('click', (e) => {
    const tab = e.target.closest('.dash-tab');
    if (!tab) return;
    activeDashTab = tab.dataset.tab;
    const url = new URL(location.href);
    if (activeDashTab === 'home') url.searchParams.delete('tab');
    else url.searchParams.set('tab', activeDashTab);
    history.replaceState(null, '', url);
    trackPageView();
    setupDashTabs(dashboardData?.canWriteArticles);
    stopCtfActivityPolling();
    if (activeDashTab === 'ctf') loadCtfPanel();
    if (activeDashTab === 'tests') loadQuizzesPanel();
    if (activeDashTab === 'lab') loadLabPanel();
    if (activeDashTab === 'code') initCodeEditor();
    if (activeDashTab === 'circuits') initCircuitsLab();
  });
}

function renderArticles(articles) {
  const el = document.getElementById('articles-list');
  if (!el) return;

  if (!articles.length) {
    el.innerHTML = `<p class="empty-state">${t('Поки немає статей. Напишіть першу!')}</p>`;
    return;
  }

  el.innerHTML = articles.map(a => `
    <article class="article-item" data-id="${a.id}">
      <div>
        <h4>${escapeHtml(a.title)}</h4>
        <div class="article-item-meta">
          ${t(ARTICLE_STATUS_LABELS[a.status] || a.status)}
          ${a.group_name ? ` · ${escapeHtml(a.group_name)}` : ''}
          · ${new Date(a.updated_at + 'Z').toLocaleDateString(dateLocale())}
        </div>
      </div>
      <div class="article-item-actions">
        <span class="article-status ${a.status}">${t(ARTICLE_STATUS_LABELS[a.status] || a.status)}</span>
        ${a.status === 'draft' ? `
          <button type="button" class="btn btn--ghost btn--sm article-edit-btn" data-id="${a.id}">${t('Редагувати')}</button>
          <button type="button" class="btn btn--outline btn--sm article-submit-btn" data-id="${a.id}">${t('Надіслати')}</button>
        ` : ''}
      </div>
    </article>
  `).join('');

  el.querySelectorAll('.article-edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const article = articles.find(a => String(a.id) === btn.dataset.id);
      if (!article) return;
      document.getElementById('article-id').value = article.id;
      document.getElementById('article-title').value = article.title;
      document.getElementById('article-content').value = article.content;
      activeDashTab = 'article';
      setupDashTabs(dashboardData?.canWriteArticles);
      document.getElementById('article-title').focus();
    });
  });

  el.querySelectorAll('.article-submit-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/articles/${btn.dataset.id}/submit`, { method: 'POST' });
        await loadDashboard();
        showToast(t('Статтю надіслано викладачу'));
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const MANUAL_STATUS_LABELS = {
  published: 'Опубліковано',
  submitted: 'На перевірці',
  draft: 'Чернетка',
};

function manualStatusKey(m) {
  if (m.is_published) return 'published';
  return m.review_status === 'submitted' ? 'submitted' : 'draft';
}

function renderMyManuals(manuals) {
  const el = document.getElementById('my-manuals-list');
  if (!el) return;

  if (!manuals.length) {
    el.innerHTML = `<p class="empty-state">${t('Поки немає мануалів. Створіть перший!')}</p>`;
    return;
  }

  el.innerHTML = manuals.map(m => {
    const statusKey = manualStatusKey(m);
    const scope = m.group_name || m.direction_name;
    return `
    <article class="article-item" data-id="${m.id}">
      <div>
        <h4>${escapeHtml(m.title)}</h4>
        <div class="article-item-meta">
          ${t(MANUAL_STATUS_LABELS[statusKey])}
          ${scope ? ` · ${escapeHtml(scope)}` : ''}
          · ${new Date(m.updated_at + 'Z').toLocaleDateString(dateLocale())}
        </div>
      </div>
      <div class="article-item-actions">
        <span class="article-status ${statusKey}">${t(MANUAL_STATUS_LABELS[statusKey])}</span>
        <a class="btn btn--ghost btn--sm" href="/content-builder.html?type=manual&id=${m.id}">${t('Редагувати')}</a>
        ${statusKey === 'draft' ? `<button type="button" class="btn btn--outline btn--sm manual-submit-btn" data-id="${m.id}">${t('Надіслати на перевірку')}</button>` : ''}
      </div>
    </article>
  `;
  }).join('');

  el.querySelectorAll('.manual-submit-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/manuals/${btn.dataset.id}/submit`, { method: 'POST' });
        await loadDashboard();
        showToast(t('Мануал надіслано на перевірку'));
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

if (!window.__manualFormBound) {
  window.__manualFormBound = true;
  document.getElementById('manual-new-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('manual-new-title');
    const title = input.value.trim();
    if (!title) return;
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    try {
      const res = await api('/manuals', { method: 'POST', body: JSON.stringify({ title }) });
      window.location.href = `/content-builder.html?type=manual&id=${res.manual.id}`;
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false;
    }
  });
}

function resetArticleForm() {
  document.getElementById('article-id').value = '';
  document.getElementById('article-title').value = '';
  document.getElementById('article-content').value = '';
}

function formatDue(dueAt) {
  if (!dueAt) return '';
  const d = new Date(dueAt.includes('T') ? dueAt : `${dueAt}T00:00:00`);
  return d.toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short' });
}

function renderTasks(tasks, stats) {
  const statsEl = document.getElementById('task-stats');
  if (statsEl && stats) {
    const counts = {
      available: stats.tasks_available ?? 0,
      taken: stats.tasks_in_progress ?? 0,
      review: stats.tasks_review ?? 0,
      completed: stats.tasks_completed ?? 0,
    };
    statsEl.innerHTML = TASK_COLUMNS.map(col => `
      <span class="task-stat-pill">${t(col.label)}: ${counts[col.status]}</span>
    `).join('');
  }

  const board = document.getElementById('tasks-kanban');
  if (!board) return;

  if (!tasks.length) {
    board.innerHTML = `<p class="empty-state">${t("Поки немає задач від викладача. Коли вас додадуть до групи — задачі з'являться тут.")}</p>`;
    return;
  }

  board.innerHTML = TASK_COLUMNS.map(col => {
    const items = tasks.filter(task => task.status === col.status);
    return `
      <div class="tasks-col tasks-col--${col.status}">
        <div class="tasks-col-head">
          <span>${t(col.label)}</span>
          <span class="tasks-col-count">${items.length}</span>
        </div>
        ${items.length ? items.map(task => renderTaskCard(task)).join('') : `<div class="tasks-col-empty">${t('Порожньо')}</div>`}
      </div>`;
  }).join('');

  initTaskTimers(tasks);

  board.querySelectorAll('.task-take-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        await api(`/tasks/${btn.dataset.id}/take`, { method: 'POST' });
        await loadDashboard();
        showToast(t('Задачу взято в роботу'));
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
      }
    });
  });

  board.querySelectorAll('.task-files-input').forEach(input => {
    input.addEventListener('change', () => {
      const namesEl = document.getElementById(`task-file-names-${input.dataset.id}`);
      if (namesEl) namesEl.textContent = input.files.length ? [...input.files].map(f => f.name).join(', ') : '';
    });
  });

  board.querySelectorAll('.task-submit-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const note = board.querySelector(`#task-note-${btn.dataset.id}`)?.value || '';
      const files = board.querySelector(`#task-files-${btn.dataset.id}`)?.files || [];
      if (!note.trim() && !files.length) {
        showToast(t('Додайте коментар, файл або фото'), 'error');
        return;
      }
      btn.disabled = true;
      try {
        const fd = new FormData();
        fd.append('note', note);
        for (const file of files) fd.append('files', file);
        const res = await fetch(`/api/tasks/${btn.dataset.id}/submit`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${getToken()}` },
          body: fd,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || t('Помилка надсилання'));
        await loadDashboard();
        showToast(t('Задачу надіслано на перевірку'));
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
      }
    });
  });
}

function renderTaskCard(task) {
  const due = task.due_at ? `<div class="task-card-meta">${t('Дедлайн: {date}', { date: formatDue(task.due_at) })}</div>` : '';
  const bounty = task.bounty_reward ? `<div class="task-card-meta">+${task.bounty_reward} bounty</div>` : '';
  const group = task.group_name ? `<div class="task-card-meta">${task.group_name}</div>` : '';
  const limit = task.time_limit_minutes
    ? `<div class="task-card-meta">${t('Ліміт: {min} хв', { min: task.time_limit_minutes })}</div>`
    : '';
  const timer = (task.status === 'taken' && task.time_limit_minutes)
    ? `<div class="task-timer ico-inline" id="task-timer-${task.id}">${icon('clock', 'ico ico--sm')} —</div>`
    : '';
  const duration = (task.status === 'completed' && task.duration_seconds != null)
    ? `<div class="task-card-meta">${t('Час виконання: {time}', { time: formatDurationLabel(task.duration_seconds) })}</div>`
    : '';
  const circuit = task.circuit_project_id
    ? `<div class="task-card-meta"><a href="/dashboard.html?tab=circuits&circuit=${task.circuit_project_id}">${t('Відкрити схему Circuits')}</a></div>`
    : '';

  const filesList = (files) => (files || []).length ? `
    <div class="task-submission-files">
      ${files.map(f => `
        <a href="${escapeHtml(f.url)}" target="_blank" rel="noopener" class="task-submission-file" title="${escapeHtml(f.original_name)}">
          ${icon(f.mime_type?.startsWith('image/') ? 'image' : 'notes', 'ico ico--xs')}${escapeHtml(f.original_name)}
        </a>`).join('')}
    </div>` : '';

  let actions = '';
  if (task.status === 'available') {
    actions = `<button class="btn btn--primary btn--sm task-take-btn" data-id="${task.id}">${t('Взяти задачу')}</button>`;
  } else if (task.status === 'taken') {
    actions = `
      <textarea class="task-note-input" id="task-note-${task.id}" placeholder="${t("Коментар до здачі (необов'язково, якщо додаєте файл)")}"></textarea>
      <div class="task-file-row">
        <label class="btn btn--ghost btn--sm" for="task-files-${task.id}">${icon('upload', 'ico ico--sm')}${t('Файл / фото / архів')}</label>
        <input type="file" id="task-files-${task.id}" data-id="${task.id}" class="task-files-input" multiple hidden
          accept="image/*,.zip,.rar,.7z,.tar,.gz,.pdf,.doc,.docx,.txt,.rtf,.xls,.xlsx,.ppt,.pptx">
        <span class="task-file-names" id="task-file-names-${task.id}"></span>
      </div>
      <button type="button" class="btn btn--outline btn--sm task-submit-btn" data-id="${task.id}">${t('На перевірку')}</button>`;
  } else if (task.status === 'review') {
    const work = task.work_duration_seconds != null
      ? ` · ${formatDurationLabel(task.work_duration_seconds)}`
      : '';
    actions = `<span class="task-status-done">${t('Очікує перевірки викладачем')}${work}</span>${filesList(task.submission_files)}`;
  } else if (task.status === 'completed') {
    actions = `<span class="task-status-done ico-inline">${icon('check', 'ico ico--sm')}${t('Завершено')}${task.completed_at ? ` · ${formatDue(task.completed_at)}` : ''}</span>${filesList(task.submission_files)}`;
  }

  return `
    <article class="task-card" style="--group-color:${task.group_color || 'var(--accent)'}">
      <h4>${task.title}</h4>
      ${task.description ? `<p>${task.description}</p>` : ''}
      ${group}${bounty}${due}${limit}${timer}${duration}${circuit}
      <div class="task-card-actions">${actions}</div>
    </article>`;
}

function renderEnrollments(enrollments) {
  const el = document.getElementById('enrollments-list');
  if (!enrollments.length) {
    el.innerHTML = `<p class="empty-state">${t('Заявки на навчання подаються на весь напрям, а не на окремий модуль.')}</p>`;
    return;
  }

  el.innerHTML = enrollments.map(e => `
    <article class="enrollment-card" data-id="${e.id}">
      <div class="enrollment-top">
        <span class="program-level">${e.level}</span>
        <span class="enrollment-status ${e.status}">${e.status === 'completed' ? t('завершено') : t('активна')}</span>
      </div>
      <h3>${e.program_name}</h3>
      <div class="progress-wrap">
        <div class="progress-bar">
          <div class="progress-fill" style="width:${e.progress}%"></div>
        </div>
        <span class="progress-pct">${e.progress}%</span>
      </div>
      <div class="enrollment-actions">
        <button class="btn btn--ghost btn--sm progress-btn" data-id="${e.id}" data-progress="${Math.min(100, e.progress + 10)}">
          ${t('+10% прогрес')}
        </button>
      </div>
    </article>
  `).join('');

  el.querySelectorAll('.progress-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/enrollments/${btn.dataset.id}/progress`, {
          method: 'PATCH',
          body: JSON.stringify({ progress: btn.dataset.progress }),
        });
        await loadDashboard();
        showToast(t('Прогрес оновлено'));
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function renderGroupContent(groups) {
  const panel = document.getElementById('group-content-panel');
  const el = document.getElementById('group-content-list');
  if (!panel || !el) return;

  const relevant = groups.filter(g => g.has_content || g.manuals?.length);
  if (!relevant.length) {
    panel.hidden = true;
    return;
  }

  panel.hidden = false;
  el.innerHTML = relevant.map(g => `
    <div class="group-content-card group-content-card--stack" style="--group-color:${g.color || 'var(--accent)'}">
      ${g.has_content ? `
        <a href="/content.html?type=group&id=${g.id}" class="group-content-link">
          <span class="group-content-name">${escapeHtml(g.name)}</span>
          <span class="group-content-arrow">${icon('chevron-right', 'ico ico--sm')}</span>
        </a>` : `<span class="group-content-name">${escapeHtml(g.name)}</span>`}
      ${g.manuals?.length ? `
        <div class="group-content-manuals">
          <span class="group-content-manuals-label">${escapeHtml(g.direction_name || 'Мануали')}</span>
          ${g.manuals.map(m => `<a href="/manual.html?slug=${encodeURIComponent(m.slug)}">${escapeHtml(m.title)}</a>`).join('')}
        </div>` : ''}
    </div>`).join('');
}

function renderChallenges(challenges) {
  const el = document.getElementById('challenges-list');
  el.innerHTML = challenges.map(c => {
    const timed = c.time_limit_minutes ? `<span class="ico-inline">${icon('clock', 'ico ico--sm')}${t('{min} хв', { min: c.time_limit_minutes })}</span>` : '';
    let action = '';
    if (c.completed) {
      action = `<span class="challenge-done ico-inline">${icon('check', 'ico ico--sm')}${t('виконано')}</span>`;
    } else if (c.ctf_enabled) {
      action = `<a href="/dashboard.html?tab=ctf" class="btn btn--outline btn--sm ico-inline">${icon('chevron-right', 'ico ico--sm')}${t('Відкрити CTF')}</a>`;
    } else if (c.time_limit_minutes && !c.started_at) {
      action = `<button class="btn btn--outline btn--sm challenge-start-btn" data-id="${c.id}">${t('Почати')}</button>`;
    } else {
      action = `<button class="btn btn--primary btn--sm complete-btn" data-id="${c.id}">${t('Здати')}</button>`;
    }
    return `
    <article class="challenge-card ${c.completed ? 'completed' : ''}" data-id="${c.id}">
      <div class="challenge-top">
        <span class="difficulty difficulty--${c.difficulty}">${c.difficulty}</span>
        <span class="challenge-reward">+${c.bounty_reward} pts</span>
      </div>
      <h3>${escapeHtml(c.title)}</h3>
      <p>${escapeHtml(c.description)}</p>
      ${c.program_name ? `<span class="challenge-program">${escapeHtml(c.program_name)}</span>` : ''}
      ${timed}
      ${action}
    </article>`;
  }).join('');

  el.querySelectorAll('.challenge-start-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        await api(`/challenges/${btn.dataset.id}/start`, { method: 'POST' });
        await loadDashboard();
        showToast(t('Таймер запущено'));
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
      }
    });
  });

  el.querySelectorAll('.complete-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        const res = await api(`/challenges/${btn.dataset.id}/complete`, { method: 'POST' });
        setSession(localStorage.getItem('lab_token'), res.user);
        await loadDashboard();
        showToast(res.message);
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
      }
    });
  });
}

let activeQuizId = null;

function renderQuizzes(quizzes) {
  const tag = document.getElementById('quiz-stats-tag');
  const passed = quizzes.filter(q => q.attempt?.passed).length;
  if (tag) tag.textContent = t('{passed}/{total} пройдено', { passed, total: quizzes.length });
}

async function loadQuizzesPanel() {
  const el = document.getElementById('quiz-list');
  if (!el) return;
  try {
    const { quizzes } = await api('/quizzes');
    renderQuizzes(quizzes || []);
    if (!quizzes?.length) {
      el.innerHTML = `<p class="empty-state">${t('Немає доступних тестів. Викладач додасть їх для вашої групи.')}</p>`;
      return;
    }
    el.innerHTML = quizzes.map(q => {
      const done = q.attempt?.submitted_at;
      const passed = q.attempt?.passed;
      return `
        <article class="quiz-card ${passed ? 'quiz-card--passed' : done ? 'quiz-card--failed' : ''}">
          <div>
            <h3>${escapeHtml(q.title)}</h3>
            <p>${escapeHtml(q.description || '')}</p>
            <div class="quiz-card-meta">
              ${q.group_name ? `<span>${escapeHtml(q.group_name)}</span>` : ''}
              <span>${t('{n} пит.', { n: q.question_count })}</span>
              <span>${t('прохід {pct}%', { pct: q.pass_percent })}</span>
              <span>+${q.bounty_reward} pts</span>
              ${q.time_limit_minutes ? `<span class="ico-inline">${icon('clock', 'ico ico--sm')}${t('{min} хв', { min: q.time_limit_minutes })}</span>` : ''}
            </div>
            ${done ? `<div class="quiz-result ${passed ? 'quiz-result--ok' : ''}">${t('Результат: {pct}%', { pct: q.attempt.score_percent })} <span class="ico-inline">${statusMark(passed)}</span>${q.attempt.duration_seconds != null ? ` · ${formatDurationLabel(q.attempt.duration_seconds)}` : ''}</div>` : ''}
          </div>
          ${!done ? `<button type="button" class="btn btn--primary btn--sm quiz-start" data-id="${q.id}">${t('Почати')}</button>` : `<span class="status-pill running">${t('здано')}</span>`}
        </article>`;
    }).join('');

    el.querySelectorAll('.quiz-start').forEach(btn => {
      btn.addEventListener('click', () => openQuizModal(parseInt(btn.dataset.id, 10)));
    });
  } catch (err) {
    el.innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

async function openQuizModal(quizId) {
  activeQuizId = quizId;
  try {
    const [{ quiz }, startRes] = await Promise.all([
      api(`/quizzes/${quizId}`),
      api(`/quizzes/${quizId}/start`, { method: 'POST' }),
    ]);
    document.getElementById('quiz-modal-title').textContent = quiz.title;
    document.getElementById('quiz-modal-meta').textContent =
      `${quiz.group_name || ''} · ${t('{n} питань · прохідний бал {pct}%', { n: quiz.questions.length, pct: quiz.pass_percent })}`;
    const form = document.getElementById('quiz-form');
    form.innerHTML = quiz.questions.map((q, i) => `
      <fieldset class="quiz-q">
        <legend>${i + 1}. ${escapeHtml(q.question_text)}</legend>
        ${q.options.map(o => `
          <label class="quiz-opt-label">
            <input type="radio" name="q-${q.id}" value="${escapeHtml(o.id)}" required>
            <span>${escapeHtml(o.text)}</span>
          </label>`).join('')}
      </fieldset>`).join('');
    document.getElementById('quiz-modal').hidden = false;
    startQuizTimer(startRes.started_at, quiz.time_limit_minutes, () => {
      showToast(t('Час тесту вийшов — відповіді надіслано'), 'error');
      document.getElementById('quiz-form')?.requestSubmit();
    });
  } catch (err) { showToast(err.message, 'error'); }
}

document.getElementById('quiz-cancel')?.addEventListener('click', () => {
  document.getElementById('quiz-modal').hidden = true;
  stopQuizTimer();
  activeQuizId = null;
});

document.getElementById('quiz-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!activeQuizId) return;
  const answers = {};
  e.target.querySelectorAll('fieldset.quiz-q').forEach(field => {
    const checked = field.querySelector('input[type="radio"]:checked');
    if (!checked) return;
    const qId = field.querySelector('input[type="radio"]').name.replace('q-', '');
    answers[qId] = [checked.value];
  });
  try {
    const res = await api(`/quizzes/${activeQuizId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    document.getElementById('quiz-modal').hidden = true;
    stopQuizTimer();
    activeQuizId = null;
    if (res.user) setSession(localStorage.getItem('lab_token'), res.user);
    showToast(res.message, res.passed ? 'success' : 'error');
    await loadDashboard();
    if (activeDashTab === 'tests') loadQuizzesPanel();
  } catch (err) { showToast(err.message, 'error'); }
});

document.getElementById('quiz-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'quiz-modal') e.target.hidden = true;
});

function renderBountyLog(log) {
  const el = document.getElementById('bounty-log');
  if (!log.length) {
    el.innerHTML = `<p class="empty-state">${t('Поки немає нарахувань')}</p>`;
    return;
  }

  el.innerHTML = log.map(entry => `
    <div class="bounty-entry">
      <div class="bounty-entry-info">
        <span class="bounty-reason">${entry.reason}</span>
        <span class="bounty-date">${new Date(entry.created_at + 'Z').toLocaleString(dateLocale())}</span>
      </div>
      <span class="bounty-amount ${entry.amount >= 0 ? 'positive' : 'negative'}">
        ${entry.amount >= 0 ? '+' : ''}${entry.amount}
      </span>
    </div>
  `).join('');
}

let canUseCode = false;
let canUseCircuits = false;

async function loadDashboard() {
  await loadTabAccess();
  refreshAppNav();
  const data = await api('/dashboard');
  setAllowedTabs(data.tabAccess);
  if (data.user.is_restricted) {
    renderRestrictedDashboard(data);
    return;
  }
  try {
    canUseCode = (await loadSandboxInfo()).canUse;
  } catch { canUseCode = false; }
  try {
    canUseCircuits = (await loadCircuitsInfo()).canUse;
  } catch { canUseCircuits = false; }
  renderDashboard(data);
}

const APPLICATION_STATUS_LABELS = {
  pending: 'На розгляді',
  approved: 'Підтверджено',
  rejected: 'Відхилено',
};

function renderRestrictedDashboard(data) {
  dashboardData = data;
  const { user } = data;

  document.getElementById('avatar').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('user-name').textContent = user.name;
  document.getElementById('user-handle').textContent = `@${user.handle}`;

  document.getElementById('dash-tabs').hidden = true;
  document.getElementById('dash-stats-row').hidden = true;
  document.getElementById('tier-progress-wrap').hidden = true;
  document.querySelector('#dash-panel-home .dash-grid').hidden = true;
  document.getElementById('dash-panel-home').hidden = false;
  ['dash-panel-ctf', 'dash-panel-tests', 'dash-panel-lab', 'dash-panel-code', 'dash-panel-circuits', 'dash-panel-article'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
  document.getElementById('dash-restricted-view').hidden = false;
  loadSupportCenter();

  loadRestrictedDirections();
  loadMyApplications();
}

function supportDate(value) {
  return value ? new Date(`${value.replace(' ', 'T')}Z`).toLocaleString(dateLocale(), {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  }) : '';
}

async function loadSupportCenter() {
  const panel = document.getElementById('student-support-panel');
  if (!panel) return;
  const newForm = document.getElementById('support-new-thread');
  const replyForm = document.getElementById('support-user-reply');
  if (!newForm.dataset.bound) {
    newForm.dataset.bound = '1';
    newForm.addEventListener('submit', async event => {
      event.preventDefault();
      const button = newForm.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        const created = await api('/support/threads', {
          method: 'POST',
          body: JSON.stringify(Object.fromEntries(new FormData(newForm))),
        });
        activeSupportThreadId = created.thread.id;
        newForm.reset();
        showToast('Звернення надіслано');
        await loadSupportCenter();
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        button.disabled = false;
      }
    });
  }
  if (!replyForm.dataset.bound) {
    replyForm.dataset.bound = '1';
    replyForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (!activeSupportThreadId) return;
      const button = replyForm.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        await api(`/support/threads/${activeSupportThreadId}/replies`, {
          method: 'POST',
          body: JSON.stringify({ body: new FormData(replyForm).get('body') }),
        });
        replyForm.reset();
        await loadSupportCenter();
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        button.disabled = false;
      }
    });
  }

  try {
    const { threads } = await api('/support/threads');
    if (!threads.some(thread => thread.id === activeSupportThreadId)) {
      activeSupportThreadId = threads[0]?.id || null;
    }
    document.getElementById('support-user-threads').innerHTML = threads.length
      ? threads.map(thread => `<button type="button" class="support-user-thread${thread.id === activeSupportThreadId ? ' is-active' : ''}" data-support-user-thread="${thread.id}">
          <strong>${escapeHtml(thread.subject)}</strong>
          <span>${escapeHtml(thread.last_message || '')}</span>
          <small>${thread.unread_user ? 'Нова відповідь · ' : ''}${supportDate(thread.updated_at)}</small>
        </button>`).join('')
      : '<p class="empty-state">Поки немає звернень. Напишіть нам — відповідь з’явиться тут.</p>';
    document.querySelectorAll('[data-support-user-thread]').forEach(button => {
      button.addEventListener('click', () => {
        activeSupportThreadId = Number(button.dataset.supportUserThread);
        loadSupportCenter();
      });
    });
    if (!activeSupportThreadId) {
      document.getElementById('support-user-messages').innerHTML = '<p class="empty-state">Оберіть звернення або створіть нове.</p>';
      replyForm.hidden = true;
      return;
    }
    const { thread, messages } = await api(`/support/threads/${activeSupportThreadId}`);
    document.getElementById('support-user-messages').innerHTML = `<header class="support-user-thread-head">
      <div><strong>${escapeHtml(thread.subject)}</strong><span>${thread.status === 'closed' ? 'Звернення закрите — нове повідомлення відкриє його знову.' : 'Команда відповість у цьому чаті та на вашу пошту.'}</span></div>
    </header>${messages.map(message => `<article class="support-message support-message--${message.sender_role}">
        <div class="support-message-meta"><strong>${message.sender_role === 'owner' ? 'Команда laboratorium.' : 'Ви'}</strong><time>${supportDate(message.created_at)}</time></div>
        <p>${escapeHtml(message.body)}</p>
      </article>`).join('')}`;
    replyForm.hidden = false;
    const messageList = document.getElementById('support-user-messages');
    messageList.scrollTop = messageList.scrollHeight;
  } catch (err) {
    document.getElementById('support-user-threads').innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

async function loadRestrictedDirections() {
  const select = document.getElementById('restricted-direction-select');
  try {
    const { directions } = await api('/directions');
    select.innerHTML = `<option value="">${t('Оберіть напрямок')}</option>` +
      (directions || []).map(d => `<option value="${d.id}">${escapeHtml(d.name)}</option>`).join('');
  } catch {
    /* keep the empty placeholder option */
  }
}

async function loadMyApplications() {
  const el = document.getElementById('restricted-applications-list');
  try {
    const { applications } = await api('/applications/mine');
    if (!applications?.length) {
      el.innerHTML = `<p class="empty-state" data-i18n="Ви ще не подавали заявок">${t('Ви ще не подавали заявок')}</p>`;
      return;
    }
    el.innerHTML = applications.map(a => `
      <div class="restricted-application-item">
        <div>
          <strong>${escapeHtml(a.program)}</strong>
          ${a.message ? `<p class="empty-state" style="text-align:left;padding:4px 0">${escapeHtml(a.message)}</p>` : ''}
        </div>
        <span class="status-pill ${a.status}">${t(APPLICATION_STATUS_LABELS[a.status] || a.status)}</span>
      </div>
    `).join('');
  } catch (err) {
    el.innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

if (!window.__restrictedFormBound) {
  window.__restrictedFormBound = true;
  document.getElementById('restricted-application-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    const direction_id = document.getElementById('restricted-direction-select').value;
    const message = document.getElementById('restricted-application-message').value;
    if (!direction_id) return showToast(t('Оберіть напрямок'), 'error');

    btn.disabled = true;
    try {
      const res = await api('/applications', {
        method: 'POST',
        body: JSON.stringify({ direction_id: parseInt(direction_id, 10), message, ...getAttribution() }),
      });
      window.labTrackEvent?.('application_submitted');
      e.target.reset();
      showToast(res.message);
      await loadMyApplications();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  });
}

document.getElementById('logout-btn')?.addEventListener('click', () => {
  clearSession();
  window.location.href = '/';
});

document.getElementById('profile-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    const res = await api('/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        name: fd.get('name'),
        handle: fd.get('handle'),
        profile_bio: fd.get('profile_bio'),
        profile_public: fd.get('profile_public') === 'on',
        profile_share_solutions: fd.get('profile_share_solutions') === 'on',
        profile_hidden_awards: [...document.querySelectorAll('[data-profile-hidden-award]:checked')]
          .map((input) => input.dataset.profileHiddenAward),
      }),
    });
    setSession(localStorage.getItem('lab_token'), res.user);
    renderDashboard({ ...dashboardData, user: res.user });
    showToast(t('Профіль оновлено'));
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('article-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('article-id').value;
  const title = document.getElementById('article-title').value;
  const content = document.getElementById('article-content').value;
  const payload = { title, content };

  try {
    if (id) {
      await api(`/articles/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      showToast(t('Чернетку оновлено'));
    } else {
      const res = await api('/articles', { method: 'POST', body: JSON.stringify(payload) });
      document.getElementById('article-id').value = res.article.id;
      showToast(res.message);
    }
    await loadDashboard();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('article-new-btn')?.addEventListener('click', () => {
  resetArticleForm();
  document.getElementById('article-title').focus();
});

loadDashboard().catch(handleSessionError);

// Upcoming conferences
async function loadUpcoming() {
  try {
    const { conferences } = await api('/conferences/upcoming');
    const el = document.getElementById('upcoming-conferences');
    if (!conferences.length) {
      el.innerHTML = `<p class="empty-state">${t('Немає запланованих конференцій')}</p>`;
      return;
    }
    el.innerHTML = conferences.map(c => {
      const d = new Date(c.scheduled_at);
      const month = new Intl.DateTimeFormat(dateLocale(), { month: 'short' }).format(d);
      const time = `${String(d.getDate()).padStart(2, '0')} ${month} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      const isLive = c.status === 'live';
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius);margin-bottom:8px">
          <div>
            <div style="font-weight:500;margin-bottom:4px">${c.title}</div>
            <div style="font-size:0.8rem;color:var(--text-muted)" class="meta-icon">${icon('clock', 'ico ico--sm')}${time} · ${t('{min} хв', { min: c.duration_minutes })} · ${icon('user', 'ico ico--sm')}@${c.host_handle}</div>
          </div>
          <a href="/room.html?id=${c.id}" class="btn ${isLive ? 'btn--primary' : 'btn--outline'} btn--sm">${isLive ? `<span class="live-dot">${icon('live', 'ico ico--sm')} LIVE</span>` : t('Увійти')}</a>
        </div>`;
    }).join('');
  } catch { /* ignore */ }
}
loadUpcoming();

let absenceLessonId = null;

function fmtScheduleDate(iso) {
  const d = new Date(iso.includes('Z') ? iso : `${iso}Z`);
  return d.toLocaleString(dateLocale(), {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

function calendarDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

let studentCalendar = null;

async function loadStudentCalendar() {
  const root = document.getElementById('student-calendar');
  if (!root) return;
  root.setAttribute('aria-label', t('Календар подій учня'));
  if (!studentCalendar) {
    studentCalendar = mountUnifiedCalendar(root, {
      locale: dateLocale(),
      t,
      fetchEvents: async (month) => (await api(`/calendar/events?month=${encodeURIComponent(month)}`)).events,
    });
  }
  await studentCalendar.load();
}

async function loadSchedule() {
  const el = document.getElementById('schedule-list');
  if (!el) return;
  loadStudentCalendar();
  el.innerHTML = `<p class="empty-state">${t('Завантаження...')}</p>`;
  try {
    const { lessons } = await api('/schedule');
    const upcoming = (lessons || []).filter(l => {
      const end = new Date(l.lesson_at);
      end.setMinutes(end.getMinutes() + (l.duration_minutes || 90));
      return end > new Date();
    });

    if (!upcoming.length) {
      el.innerHTML = `<p class="empty-state">${t('Немає запланованих занять у ваших групах')}</p>`;
      return;
    }

    el.innerHTML = upcoming.map(l => {
      const reported = !!l.my_absence;
      return `
        <article class="sched-dash-item" style="--group-color:${l.group_color || 'var(--accent)'}">
          <div>
            <strong>${escapeHtml(l.title)}</strong>
            <div class="sched-dash-meta">${fmtScheduleDate(l.lesson_at)} · ${escapeHtml(l.group_name)} · ${t('{min} хв', { min: l.duration_minutes })}</div>
            ${l.topic ? `<div class="sched-dash-topic">${escapeHtml(l.topic)}</div>` : ''}
            ${l.is_exception ? '<div class="sched-dash-reported">Перенесене заняття</div>' : ''}
            ${reported ? `<div class="sched-dash-reported">${t('Ви повідомили про відсутність: «{reason}»', { reason: escapeHtml(l.my_absence.reason) })}</div>` : ''}
          </div>
          ${!reported ? `<button type="button" class="btn btn--outline btn--sm sched-absence-btn" data-id="${l.id}" data-title="${escapeHtml(l.title)}">${t('Не зможу бути')}</button>` : `<span class="status-pill stopped">${t('відсутність')}</span>`}
        </article>`;
    }).join('');

    el.querySelectorAll('.sched-absence-btn').forEach(btn => {
      btn.addEventListener('click', () => openAbsenceModal(btn.dataset.id, btn.dataset.title));
    });
  } catch (err) {
    el.innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

function openAbsenceModal(lessonId, title) {
  absenceLessonId = parseInt(lessonId, 10);
  document.getElementById('absence-lesson-title').textContent = title;
  document.getElementById('absence-reason').value = '';
  document.getElementById('absence-modal').hidden = false;
}

document.getElementById('absence-cancel')?.addEventListener('click', () => {
  document.getElementById('absence-modal').hidden = true;
  absenceLessonId = null;
});

document.getElementById('absence-submit')?.addEventListener('click', async () => {
  const reason = document.getElementById('absence-reason').value;
  if (!absenceLessonId) return;
  try {
    const res = await api(`/schedule/lessons/${absenceLessonId}/absence`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
    document.getElementById('absence-modal').hidden = true;
    showToast(res.message || t('Відсутність зафіксовано'));
    loadSchedule();
  } catch (err) { showToast(err.message, 'error'); }
});

document.getElementById('absence-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'absence-modal') e.target.hidden = true;
});

function stopCtfActivityPolling() {
  if (ctfActivityInterval) clearInterval(ctfActivityInterval);
  ctfActivityInterval = null;
}

async function loadCtfActivity() {
  const el = document.getElementById('ctf-activity-feed');
  if (!el) return;
  try {
    const { activity } = await api('/lab/ctf/activity?limit=12');
    if (!activity?.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<div class="ctf-activity-title ico-inline">${icon('zap', 'ico ico--sm')}${t('Останні події')}</div>` +
      activity.map(a => `<div class="ctf-activity-item ctf-activity-item--${a.type}">${escapeHtml(a.message)}</div>`).join('');
  } catch { /* тиха відмова — стрічка не критична */ }
}

function renderCtfStageBrief(s, { open = false } = {}) {
  const desc = s.description
    ? `<p class="ctf-stage-desc">${escapeHtml(s.description)}</p>`
    : '';
  const hint = s.hint_unlocked && s.hint_text
    ? `<p class="ctf-stage-hint-text ico-inline">${icon('lightbulb', 'ico ico--sm')}${escapeHtml(s.hint_text)}</p>`
    : '';
  if (!desc && !hint) return '';
  return `<details class="ctf-stage-brief"${open ? ' open' : ''}>
    <summary class="ctf-stage-brief-toggle">${icon('chevron-down', 'ico ico--sm')}${t('Умова етапу')}</summary>
    ${desc}${hint}
  </details>`;
}

function renderCtfStageChain(c) {
  return c.stages.map((s, i) => {
    if (s.completed) {
      return `<div class="ctf-stage-item ctf-stage-item--done">
        <span class="ctf-stage-num">${icon('check', 'ico ico--sm')}</span>
        <div class="ctf-stage-body">
          <strong>${escapeHtml(s.title)}</strong>
          <span class="ctf-stage-pts">+${s.points_awarded ?? s.points} pts</span>
          ${renderCtfStageBrief(s, { open: true })}
        </div>
      </div>`;
    }
    if (!s.unlocked) {
      return `<div class="ctf-stage-item ctf-stage-item--locked">
        <span class="ctf-stage-num">${icon('lock', 'ico ico--sm')}</span>
        <div class="ctf-stage-body">
          <strong>${escapeHtml(s.title)}</strong>
          <span class="ctf-stage-locked-note">${t('Розблокується після попередньої стадії')}</span>
        </div>
      </div>`;
    }
    return `<div class="ctf-stage-item ctf-stage-item--active" data-challenge-id="${c.id}" data-stage-id="${s.id}">
      <span class="ctf-stage-num">${i + 1}</span>
      <div class="ctf-stage-body">
        <strong>${escapeHtml(s.title)}</strong>
        <span class="ctf-stage-pts">${s.points} pts${s.hint_available ? ` · ${t('підказка -{cost}', { cost: s.hint_cost })}` : ''}</span>
        ${s.description ? `<p class="ctf-stage-desc">${escapeHtml(s.description)}</p>` : ''}
        ${s.hint_unlocked && s.hint_text ? `<p class="ctf-stage-hint-text ico-inline">${icon('lightbulb', 'ico ico--sm')}${escapeHtml(s.hint_text)}</p>` : ''}
        <div class="ctf-stage-actions">
          <input type="text" class="ctf-flag-input ctf-stage-flag-input" placeholder="lab{...}">
          <button type="button" class="btn btn--primary btn--sm ctf-stage-submit-btn">${t('Здати flag')}</button>
          ${s.hint_available && !s.hint_unlocked ? `<button type="button" class="btn btn--ghost btn--sm ctf-stage-hint-btn">${icon('lightbulb', 'ico ico--sm')}${t('Підказка (-{cost})', { cost: s.hint_cost })}</button>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
}

function applyCtfFilters() {
  const query = document.getElementById('ctf-filter-search')?.value.trim().toLowerCase() || '';
  const cat = document.getElementById('ctf-filter-category')?.value || '';
  const diff = document.getElementById('ctf-filter-difficulty')?.value || '';
  const status = document.getElementById('ctf-filter-status')?.value || '';
  return ctfAllChallenges.filter(c => {
    if (query && !`${c.title} ${c.description || ''}`.toLowerCase().includes(query)) return false;
    if (cat && (c.category || 'misc') !== cat) return false;
    if (diff && c.difficulty !== diff) return false;
    if (status === 'open' && c.completed) return false;
    if (status === 'completed' && !c.completed) return false;
    return true;
  });
}

function bindCtfFiltersOnce() {
  if (ctfFiltersBound) return;
  ctfFiltersBound = true;
  document.getElementById('ctf-filter-search')?.addEventListener('input', renderCtfList);
  ['ctf-filter-category', 'ctf-filter-difficulty', 'ctf-filter-status'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', renderCtfList);
  });
}

function renderCtfList() {
  const el = document.getElementById('ctf-list');
  if (!el) return;
  const filtered = applyCtfFilters();

  if (!ctfAllChallenges.length) {
    el.innerHTML = `<p class="empty-state">${t('CTF завдань поки немає')}</p>`;
    return;
  }
  if (!filtered.length) {
    el.innerHTML = `<p class="empty-state">${t('Нічого не знайдено за цими фільтрами')}</p>`;
    return;
  }

  el.innerHTML = filtered.map(c => {
    const solvedCount = c.stages.filter(s => s.completed).length;
    const earnedPts = c.stages.reduce((sum, s) => sum + (s.points_awarded || 0), 0);
    const progressPct = c.stages.length ? Math.round((solvedCount / c.stages.length) * 100) : 0;

    return `
      <article class="ctf-card ${c.completed ? 'completed' : ''}" data-id="${c.id}">
        <div class="ctf-card-top">
          <span class="difficulty difficulty--${c.difficulty}">${c.difficulty}</span>
          <span class="ctf-category-badge">${escapeHtml(CTF_CATEGORY_LABELS[c.category] || c.category || 'misc')}</span>
          <span class="challenge-reward">+${c.bounty_reward} pts</span>
        </div>
        <h3>${escapeHtml(c.title)}</h3>
        <p>${escapeHtml(c.description || '')}</p>
        ${c.time_limit_minutes ? `<div class="task-card-meta">${t('Ліміт: {min} хв', { min: c.time_limit_minutes })}</div>` : ''}
        ${c.time_limit_minutes && c.started_at && !c.completed ? `<div class="task-timer ctf-timer ico-inline" id="ctf-timer-${c.id}">${icon('clock', 'ico ico--sm')} —</div>` : ''}
        ${c.docker_image ? (
          c.deployment?.status === 'running' && ctfInfra.mockMode
            ? `<div class="ctf-demo-banner">
                <strong>${t('Demo стенд')}</strong>
                <p>${t('Інтерактивна симуляція завдання — відкрийте стенд, знайдіть flag і здайте його нижче.')}</p>
                <a href="${escapeHtml(c.deployment.target_url)}" target="_blank" rel="noopener" class="btn btn--primary btn--sm ico-inline">${icon('play', 'ico ico--sm')}${t('Відкрити demo-стенд')}</a>
              </div>`
            : (c.deployment?.target_url
              ? `<div class="ctf-target"><a href="${escapeHtml(c.deployment.target_url)}" target="_blank" rel="noopener">${escapeHtml(c.deployment.target_url)}</a>${c.deployment.access_mode === 'secure_tunnel' ? `<span class="ctf-target-host ico-inline">${icon('lock', 'ico ico--sm')}${t('HTTPS тунель')}</span>` : (c.deployment.public_host ? `<span class="ctf-target-host">${escapeHtml(c.deployment.public_host)}</span>` : '')}</div>
                 ${(c.deployment.network_targets || []).map(target => `
                   <div class="lab-access-box">
                     <span class="lab-vm-label">${escapeHtml(target.label)}</span>
                     <code class="lab-ssh-cmd">${escapeHtml(target.hint)}</code>
                   </div>`).join('')}
                 ${c.deployment.ssh_command ? `
                   <div class="lab-access-box">
                     <span class="lab-vm-label">SSH</span>
                     <code class="lab-ssh-cmd">${escapeHtml(c.deployment.ssh_command)}</code>
                   </div>` : ''}
                 ${c.deployment.ssh_password ? `
                   <div class="lab-access-box">
                     <span class="lab-vm-label">${t('Пароль')}</span>
                     <code class="lab-ssh-cmd">${escapeHtml(c.deployment.ssh_password)}</code>
                   </div>` : ''}`
              : `<div class="ctf-actions">
                  ${!c.deployment || c.deployment.status !== 'running'
                    ? `<button type="button" class="btn btn--outline btn--sm ctf-start-btn" data-id="${c.id}">${t('Запустити стенд')}</button>`
                    : `<button type="button" class="btn btn--ghost btn--sm ctf-stop-btn" data-id="${c.id}">${t('Зупинити')}</button>`}
                </div>`)
        ) : ''}
        <div class="ctf-progress-bar"><div class="ctf-progress-fill" style="width:${progressPct}%"></div></div>
        <div class="ctf-progress-label">${t('{solved}/{total} стадій', { solved: solvedCount, total: c.stages.length })} · ${earnedPts}/${c.bounty_reward} pts</div>
        ${c.completed ? `<p class="ctf-all-done ico-inline">${icon('check', 'ico ico--sm')}${t('Усі стадії пройдено 🎉')}</p>` : ''}
        <div class="ctf-stage-chain">
          ${renderCtfStageChain(c)}
        </div>
      </article>`;
  }).join('');

  initCtfTimers(filtered);

  el.querySelectorAll('.ctf-start-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        await api(`/lab/ctf/${btn.dataset.id}/start`, { method: 'POST' });
        showToast(t('CTF стенд запущено'));
        loadCtfPanel();
      } catch (err) { showToast(err.message, 'error'); btn.disabled = false; }
    });
  });
  el.querySelectorAll('.ctf-stop-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/lab/ctf/${btn.dataset.id}/stop`, { method: 'POST' });
        showToast(t('CTF зупинено'));
        loadCtfPanel();
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
  el.querySelectorAll('.ctf-stage-item--active').forEach(item => {
    const challengeId = item.dataset.challengeId;
    const stageId = item.dataset.stageId;
    item.querySelector('.ctf-stage-submit-btn')?.addEventListener('click', async () => {
      const flag = item.querySelector('.ctf-stage-flag-input')?.value;
      try {
        const res = await api(`/lab/ctf/${challengeId}/flag`, {
          method: 'POST',
          body: JSON.stringify({ stageId, flag }),
        });
        setSession(localStorage.getItem('lab_token'), res.user);
        showToast(res.message);
        await loadDashboard();
        loadCtfPanel();
      } catch (err) { showToast(err.message, 'error'); }
    });
    item.querySelector('.ctf-stage-hint-btn')?.addEventListener('click', async () => {
      if (!(await showConfirm(t('Підказка спише частину балів за цю стадію. Відкрити?')))) return;
      try {
        await api(`/lab/ctf/${challengeId}/hint/${stageId}`, { method: 'POST' });
        showToast(t('Підказку відкрито'));
        loadCtfPanel();
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}

let ctfInfra = { mockMode: true };

async function loadCtfPanel() {
  const el = document.getElementById('ctf-list');
  const tag = document.getElementById('ctf-infra-tag');
  try {
    const { challenges, infra } = await api('/lab/ctf');
    ctfInfra = infra;
    tag.textContent = infra.mockMode ? 'demo режим' : 'live';
    ctfAllChallenges = challenges;
    bindCtfFiltersOnce();
    renderCtfList();
    startCtfActivityPolling();
  } catch (err) {
    el.innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

function startCtfActivityPolling() {
  stopCtfActivityPolling();
  loadCtfActivity();
  ctfActivityInterval = setInterval(loadCtfActivity, 20000);
}

function vmStatusLabel(s) {
  const map = {
    none: 'немає',
    pending: 'очікує налаштування',
    provisioning: 'створення...',
    running: 'працює',
    stopped: 'зупинено',
    error: 'помилка',
  };
  return t(map[s] || s);
}

let labPollTimer = null;

async function loadLabPanel() {
  const content = document.getElementById('lab-vm-content');
  const tag = document.getElementById('lab-vm-tag');
  try {
    const { vm, dockerDeployments, infra } = await api('/lab');
    tag.textContent = infra.proxmoxConfigured ? 'Proxmox' : 'demo';

    const showStart = vm.status === 'stopped' && !!vm.proxmox_vmid;
    const showStop = vm.status === 'running' && !!vm.proxmox_vmid;
    const showReset = ['running', 'stopped', 'error'].includes(vm.status);
    const hasVm = !!vm.proxmox_vmid;

    content.innerHTML = `
      <div class="lab-vm-grid">
        <div class="lab-vm-stat"><span class="lab-vm-label">${t('Статус')}</span><span class="lab-vm-val">${vmStatusLabel(vm.status)}</span></div>
        <div class="lab-vm-stat"><span class="lab-vm-label">Hostname</span><span class="lab-vm-val">${escapeHtml(vm.hostname || '—')}</span></div>
        <div class="lab-vm-stat"><span class="lab-vm-label">${t('Доступ')}</span><span class="lab-vm-val">${vm.http_url ? `<a href="${escapeHtml(vm.http_url)}" target="_blank" rel="noopener">${escapeHtml(vm.secure_url ? t('Відкрити (HTTPS тунель)') : vm.public_host || vm.http_url)}</a>` : '—'}</span></div>
        ${vm.public_host && vm.secure_url ? `<div class="lab-vm-stat"><span class="lab-vm-label">sslip ${t('шлюз')}</span><span class="lab-vm-val">${escapeHtml(vm.public_host)}</span></div>` : ''}
        <div class="lab-vm-stat"><span class="lab-vm-label">IP</span><span class="lab-vm-val">${escapeHtml(vm.ip || '—')}</span></div>
        <div class="lab-vm-stat"><span class="lab-vm-label">VMID</span><span class="lab-vm-val">${vm.proxmox_vmid || '—'}</span></div>
      </div>
      ${vm.ssh_command && vm.public_host ? `<div class="lab-access-box"><span class="lab-vm-label">SSH</span><code class="lab-ssh-cmd">${escapeHtml(vm.ssh_command)}</code></div>` : ''}
      ${infra.publicAccess?.useSecureTunnel ? `<p class="lab-hint lab-hint--secure ico-inline">${icon('lock', 'ico ico--sm ico--ok')}<span>${t('Доступ через захищений HTTPS-тунель sslip.io — токен у URL, порти Docker/VM не відкриті в інтернет')}</span></p>` : (infra.publicAccess?.useSslip ? `<p class="lab-hint ico-inline">${icon('globe', 'ico ico--sm')}<span>${t('Доступ через sslip.io')}</span></p>` : '')}
      ${vm.error_message ? `<p class="form-error ico-inline" style="display:flex;align-items:flex-start;gap:8px">${icon('warning', 'ico ico--sm ico--err')}<span>${escapeHtml(vm.error_message)}</span></p>` : ''}
      ${vm.status === 'pending' ? `<p class="lab-status-note ico-inline">${icon('server', 'ico ico--sm')}<span>${t('Машина буде створена автоматично після налаштування Proxmox адміністратором')}</span></p>` : ''}
      ${vm.status === 'provisioning' ? `<p class="lab-status-note ico-inline">${icon('loader', 'ico ico--sm ico--spin')}<span>${t('Створюємо вашу машину, зачекайте...')}</span></p>` : ''}
      <div class="lab-vm-actions">
        ${showStart ? `<button type="button" class="btn btn--outline btn--sm" id="lab-start">${t('Запустити')}</button>` : ''}
        ${showStop ? `<button type="button" class="btn btn--outline btn--sm" id="lab-stop">${t('Зупинити')}</button>` : ''}
        ${showReset ? `<button type="button" class="btn btn--ghost btn--sm" id="lab-reset">${t('Пересоздати')}</button>` : ''}
      </div>
      ${hasVm ? `
        <div class="lab-section lab-console-section">
          <div class="lab-section-head">
            <h4>${icon('server', 'ico ico--sm')}${t('Консоль машини')}</h4>
            <div class="lab-console-actions">
              <button type="button" class="btn btn--ghost btn--sm" id="lab-console-reload" title="${t('Оновити')}">${icon('loader', 'ico ico--sm')}</button>
              <button type="button" class="btn btn--ghost btn--sm" id="lab-console-fs" title="${t('На весь екран')}">${icon('grid', 'ico ico--sm')}</button>
            </div>
          </div>
          <div class="lab-console-wrap" id="lab-console-wrap">
            ${vm.status === 'running'
              ? `<iframe id="lab-console-frame" class="lab-console-frame" src="/lab-console.html" title="${t('Консоль VM')}" allow="clipboard-read; clipboard-write"></iframe>`
              : `<div class="lab-console-placeholder"><p>${t('Запустіть машину, щоб відкрити консоль')}</p>${showStart ? `<button type="button" class="btn btn--primary btn--sm" id="lab-console-start">${t('Запустити')}</button>` : ''}</div>`}
          </div>
        </div>
        <div class="lab-section">
          <div class="lab-section-head">
            <h4>${icon('server', 'ico ico--sm')}${t('Система')}</h4>
            <button type="button" class="btn btn--ghost btn--sm" id="lab-system-refresh" title="${t('Оновити')}">${icon('loader', 'ico ico--sm')}</button>
          </div>
          <div id="lab-system-content"><p class="empty-state">${t('Завантаження...')}</p></div>
        </div>
        <div class="lab-section">
          <div class="lab-section-head">
            <h4>${icon('notes', 'ico ico--sm')}${t('Файлова система')}</h4>
          </div>
          <div id="lab-files-content"><p class="empty-state">${t('Завантаження...')}</p></div>
        </div>
        <div class="lab-section">
          <div class="lab-section-head">
            <h4>${icon('globe', 'ico ico--sm')}${t('Веб-доступ')}</h4>
            <button type="button" class="btn btn--outline btn--sm" id="lab-port-add">${icon('plus', 'ico ico--sm')}${t('Додати порт')}</button>
          </div>
          <p class="lab-hint">${t('Підняли сервіс на порту у своїй VM? Додайте його тут — отримаєте безпечне посилання без відкриття портів назовні.')}</p>
          <div id="lab-ports-content"><p class="empty-state">${t('Завантаження...')}</p></div>
        </div>` : ''}`;

    document.getElementById('lab-start')?.addEventListener('click', () => labAction('start'));
    document.getElementById('lab-stop')?.addEventListener('click', () => labAction('stop'));
    document.getElementById('lab-reset')?.addEventListener('click', async () => {
      if (await showConfirm(t('Пересоздати машину? Усі дані на VM будуть втрачені.'), { danger: true })) labAction('reset');
    });

    if (vm.status === 'provisioning') {
      clearTimeout(labPollTimer);
      labPollTimer = setTimeout(loadLabPanel, 5000);
    } else {
      clearTimeout(labPollTimer);
    }

    renderDockerList(dockerDeployments || []);

    if (hasVm) {
      loadSystemInfo();
      loadFileBrowser('/root');
      loadPorts();
      document.getElementById('lab-system-refresh')?.addEventListener('click', loadSystemInfo);
      document.getElementById('lab-port-add')?.addEventListener('click', addPortFlow);
      document.getElementById('lab-console-reload')?.addEventListener('click', () => {
        const frame = document.getElementById('lab-console-frame');
        if (frame) frame.src = `/lab-console.html?t=${Date.now()}`;
      });
      document.getElementById('lab-console-fs')?.addEventListener('click', () => {
        document.getElementById('lab-console-wrap')?.requestFullscreen?.();
      });
      document.getElementById('lab-console-start')?.addEventListener('click', () => labAction('start'));
    }
  } catch (err) {
    content.innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

function fmtBytes(n) {
  if (n == null || !Number.isFinite(n)) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0; let v = n;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${v.toFixed(v < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
}

function fmtUptime(sec) {
  if (!sec) return '—';
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d}${t('д')} ${h}${t('г')}`;
  if (h > 0) return `${h}${t('г')} ${m}${t('хв')}`;
  return `${m}${t('хв')}`;
}

async function loadSystemInfo() {
  const el = document.getElementById('lab-system-content');
  if (!el) return;
  try {
    const { info } = await api('/lab/vm/system');
    const cpuPct = info.cpu != null ? Math.round(info.cpu * 100) : null;
    const memPct = info.mem != null && info.maxmem ? Math.round((info.mem / info.maxmem) * 100) : null;
    const fsRows = (info.filesystems || []).filter((f) => f['total-bytes']);
    el.innerHTML = `
      <div class="lab-vm-grid">
        <div class="lab-vm-stat"><span class="lab-vm-label">CPU</span><span class="lab-vm-val">${cpuPct != null ? `${cpuPct}%` : '—'}</span></div>
        <div class="lab-vm-stat"><span class="lab-vm-label">RAM</span><span class="lab-vm-val">${fmtBytes(info.mem)} / ${fmtBytes(info.maxmem)}${memPct != null ? ` (${memPct}%)` : ''}</span></div>
        <div class="lab-vm-stat"><span class="lab-vm-label">${t('Аптайм')}</span><span class="lab-vm-val">${fmtUptime(info.uptime)}</span></div>
        ${info.os ? `<div class="lab-vm-stat"><span class="lab-vm-label">OS</span><span class="lab-vm-val">${escapeHtml(info.os['pretty-name'] || info.os.name || '—')}</span></div>` : ''}
      </div>
      ${fsRows.length ? `<div class="lab-fs-list">${fsRows.map((f) => {
        const pct = f['total-bytes'] ? Math.round((f['used-bytes'] / f['total-bytes']) * 100) : 0;
        return `<div class="lab-fs-row">
          <span class="lab-fs-name">${escapeHtml(f.mountpoint || f.name || '/')}</span>
          <div class="lab-fs-bar"><div class="lab-fs-bar-fill" style="width:${pct}%"></div></div>
          <span class="lab-fs-meta">${fmtBytes(f['used-bytes'])} / ${fmtBytes(f['total-bytes'])}</span>
        </div>`;
      }).join('')}</div>` : ''}
      ${!info.agentAvailable ? `<p class="lab-hint ico-inline">${icon('info', 'ico ico--sm')}<span>${t('Встановіть qemu-guest-agent у гостьовій ОС, щоб бачити деталі системи та файлову систему')}</span></p>` : ''}
    `;
  } catch (err) {
    el.innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

let labCurrentPath = '/root';

async function loadFileBrowser(path) {
  labCurrentPath = path || labCurrentPath;
  const el = document.getElementById('lab-files-content');
  if (!el) return;
  el.innerHTML = `<p class="empty-state">${t('Завантаження...')}</p>`;
  try {
    const { entries } = await api(`/lab/vm/files?path=${encodeURIComponent(labCurrentPath)}`);
    const parent = labCurrentPath.replace(/\/[^/]+\/?$/, '') || '/';
    el.innerHTML = `
      <div class="lab-file-path">
        <button type="button" class="btn btn--ghost btn--sm" id="lab-file-up" ${labCurrentPath === '/' ? 'disabled' : ''}>${icon('chevron-left', 'ico ico--sm')}</button>
        <code>${escapeHtml(labCurrentPath)}</code>
      </div>
      <div class="lab-file-list">
        ${entries.length ? entries.map((e) => `
          <div class="lab-file-row${e.type === 'd' ? ' is-dir' : ''}" data-name="${escapeHtml(e.name)}" data-type="${e.type}">
            ${icon(e.type === 'd' ? 'grid' : 'notes', 'ico ico--sm')}
            <span class="lab-file-name">${escapeHtml(e.name)}</span>
            ${e.type !== 'd' ? `<span class="lab-file-size">${fmtBytes(e.size)}</span>` : ''}
          </div>`).join('') : `<p class="empty-state">${t('Порожньо')}</p>`}
      </div>
      <div id="lab-file-viewer" hidden></div>
    `;

    document.getElementById('lab-file-up')?.addEventListener('click', () => loadFileBrowser(parent));
    el.querySelectorAll('.lab-file-row').forEach((row) => {
      row.addEventListener('click', () => {
        const fullPath = `${labCurrentPath.replace(/\/$/, '')}/${row.dataset.name}`;
        if (row.dataset.type === 'd') loadFileBrowser(fullPath);
        else openFileViewer(fullPath);
      });
    });
  } catch (err) {
    el.innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

async function openFileViewer(path) {
  const viewer = document.getElementById('lab-file-viewer');
  if (!viewer) return;
  viewer.hidden = false;
  viewer.innerHTML = `<p class="empty-state">${t('Завантаження...')}</p>`;
  try {
    const { content, truncated } = await api(`/lab/vm/file?path=${encodeURIComponent(path)}`);
    viewer.innerHTML = `
      <div class="lab-file-viewer-head">
        <code>${escapeHtml(path)}</code>
        <button type="button" class="btn btn--ghost btn--sm" id="lab-file-close">${icon('x', 'ico ico--sm')}</button>
      </div>
      ${truncated ? `<p class="lab-hint">${t('Показано частково — файл завеликий')}</p>` : ''}
      <textarea class="lab-file-textarea" id="lab-file-textarea" spellcheck="false">${escapeHtml(content)}</textarea>
      <div class="lab-file-viewer-actions">
        <button type="button" class="btn btn--primary btn--sm" id="lab-file-save">${t('Зберегти')}</button>
      </div>`;

    document.getElementById('lab-file-close').addEventListener('click', () => {
      viewer.hidden = true;
      viewer.innerHTML = '';
    });
    document.getElementById('lab-file-save').addEventListener('click', async () => {
      try {
        const newContent = document.getElementById('lab-file-textarea').value;
        await api('/lab/vm/file', { method: 'PUT', body: JSON.stringify({ path, content: newContent }) });
        showToast(t('Файл збережено'));
      } catch (err) { showToast(err.message, 'error'); }
    });
  } catch (err) {
    viewer.innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

async function loadPorts() {
  const el = document.getElementById('lab-ports-content');
  if (!el) return;
  try {
    const { ports } = await api('/lab/vm/ports');
    el.innerHTML = ports.length ? ports.map((p) => `
      <div class="lab-port-row">
        <div>
          <strong>${p.port}</strong>${p.label ? ` — ${escapeHtml(p.label)}` : ''}
          ${p.url ? `<div><a href="${escapeHtml(p.url)}" target="_blank" rel="noopener">${escapeHtml(p.url)}</a></div>` : `<div class="lab-hint">${t('Немає IP — машина ще не готова')}</div>`}
        </div>
        <button type="button" class="btn btn--ghost btn--sm lab-port-del" data-id="${p.id}">${icon('trash', 'ico ico--sm')}</button>
      </div>`).join('') : `<p class="empty-state">${t('Портів ще не додано')}</p>`;

    el.querySelectorAll('.lab-port-del').forEach((btn) => btn.addEventListener('click', async () => {
      if (!(await showConfirm(t('Видалити порт?')))) return;
      try {
        await api(`/lab/vm/ports/${btn.dataset.id}`, { method: 'DELETE' });
        loadPorts();
      } catch (err) { showToast(err.message, 'error'); }
    }));
  } catch (err) {
    el.innerHTML = `<p class="empty-state">${escapeHtml(err.message)}</p>`;
  }
}

async function addPortFlow() {
  const result = await showForm(t('Додати порт'), [
    { id: 'port', label: t('Порт'), type: 'text', placeholder: '8080' },
    { id: 'label', label: t("Мітка (необов'язково)"), type: 'text', placeholder: 'my-app' },
  ]);
  if (!result?.port) return;
  try {
    await api('/lab/vm/ports', { method: 'POST', body: JSON.stringify(result) });
    showToast(t('Порт додано'));
    loadPorts();
  } catch (err) { showToast(err.message, 'error'); }
}

async function labAction(action) {
  const paths = { start: '/vm/start', stop: '/vm/stop', reset: '/vm/reset' };
  try {
    const res = await api(`/lab${paths[action]}`, { method: 'POST' });
    showToast(res.message);
    loadLabPanel();
  } catch (err) { showToast(err.message, 'error'); }
}

function renderDockerList(deployments) {
  const el = document.getElementById('docker-list');
  if (!el) return;
  if (!deployments.length) {
    el.innerHTML = `<p class="empty-state">${t('Ще немає Docker-деплоїв')}</p>`;
    return;
  }
  el.innerHTML = deployments.map(d => `
    <div class="docker-item">
      <div>
        <strong>${escapeHtml(d.name)}</strong>
        <div class="docker-item-meta">${escapeHtml(d.image)} · ${d.status}</div>
        ${d.target_url ? `<a href="${escapeHtml(d.target_url)}" target="_blank" rel="noopener">${escapeHtml(d.target_url)}</a>` : ''}
      </div>
      ${d.status === 'running' ? `<button type="button" class="btn btn--ghost btn--sm docker-stop" data-id="${d.id}">${t('Зупинити')}</button>` : ''}
    </div>`).join('');

  el.querySelectorAll('.docker-stop').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/lab/docker/${btn.dataset.id}/stop`, { method: 'POST' });
        showToast(t('Контейнер зупинено'));
        loadLabPanel();
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}

if (!window.__labSubtabsBound) {
  window.__labSubtabsBound = true;
  document.querySelector('.lab-subtabs')?.addEventListener('click', (e) => {
    const tab = e.target.closest('.lab-subtab');
    if (!tab) return;
    applyLabSubtab(tab.dataset.lab);
  });
}

document.getElementById('docker-deploy-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const image = document.getElementById('docker-image').value;
  const name = document.getElementById('docker-name').value;
  try {
    await api('/lab/docker/deploy', { method: 'POST', body: JSON.stringify({ image, name }) });
    showToast(t('Docker контейнер розгорнуто'));
    document.getElementById('docker-image').value = '';
    document.getElementById('docker-name').value = '';
    activeDashTab = 'lab';
    setupDashTabs(dashboardData?.canWriteArticles);
    loadLabPanel();
    document.querySelectorAll('.lab-subtab').forEach(t => t.classList.toggle('active', t.dataset.lab === 'docker'));
    document.getElementById('lab-panel-vm').hidden = true;
    document.getElementById('lab-panel-docker').hidden = false;
  } catch (err) { showToast(err.message, 'error'); }
});

window.addEventListener('localechange', () => loadDashboard());

function initDashSections() {
  const links = [...document.querySelectorAll('.dash-jump-btn')];
  const panelFor = (link) => document.querySelector(link.getAttribute('href'));
  const panels = links.map(panelFor).filter(Boolean);
  const referral = document.getElementById('student-referral-panel');
  if (referral && !panels.includes(referral)) panels.push(referral);
  const hero = document.querySelector('.dash-hero');
  hero?.classList.add('dash-sections-ready');

  function open(target) {
    panels.forEach((panel) => panel.classList.toggle('dash-section-closed', panel !== target));
    links.forEach((link) => {
      const active = panelFor(link) === target;
      link.classList.toggle('is-active', active);
      link.setAttribute('aria-pressed', String(active));
    });
  }

  function sync() {
    links.forEach((link) => {
      const target = panelFor(link);
      link.hidden = !target || target.hidden;
    });
  }

  links.forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    const target = panelFor(link);
    const isOpen = target && !target.classList.contains('dash-section-closed');
    open(isOpen ? null : target);
  }));
  document.querySelectorAll('a.profile-invite-link').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    open(referral);
  }));

  [document.getElementById('group-content-panel'), referral].forEach((el) => {
    if (el) new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['hidden'] });
  });
  sync();
  open(panels[0] || null);
}
initDashSections();
