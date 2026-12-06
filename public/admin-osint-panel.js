import { api, getToken } from '/auth.js';
import { icon } from '/icons.js';
import { showConfirm } from '/dialog.js';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function fmtSize(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export async function loadOsintAdminData() {
  return api('/admin/osint');
}

export function renderOsintPanel(data = {}) {
  const datasets = data.datasets || [];
  const inbox = data.inbox || [];
  return `<section class="admin-panel admin-panel--wide osint-admin">
    <div class="admin-panel-head">
      <h2>${icon('target', 'ico ico--md')}Бази розвідки</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn--outline btn--sm" id="osint-ingest-local">${icon('upload', 'ico ico--sm')}Імпортувати локальні дампи</button>
        <label class="btn btn--primary btn--sm" style="cursor:pointer">
          ${icon('plus', 'ico ico--sm')}Додати файл
          <input type="file" id="osint-file" accept=".csv,.txt,.tsv,.psv" hidden>
        </label>
      </div>
    </div>
    <p class="admin-header-sub">Великі архіви (parquet, сотні мільйонів рядків) підхоплюються самі при старті — без повторного імпорту. CSV можна додати кнопкою нижче. Учні шукають у Лаб → Розвідка.</p>
    <div id="osint-job-status" class="empty-state" hidden></div>
    <div class="stats-table-wrap">
      <table class="stats-table">
        <thead><tr><th>Назва</th><th>Файл</th><th>Рядків</th><th>Колонок</th><th>Статус</th><th></th></tr></thead>
        <tbody>
          ${datasets.length ? datasets.map((d) => `
            <tr data-osint-id="${esc(d.id)}">
              <td><input class="admin-inp" data-osint-name value="${esc(d.name)}"></td>
              <td><code>${esc(d.original_filename)}</code></td>
              <td>${Number(d.row_count).toLocaleString('uk-UA')}</td>
              <td>${d.column_count}</td>
              <td><span class="sched-badge">${esc(d.status)}${d.source_format === 'parquet' ? ' · parquet' : ''}</span></td>
              <td>
                <button type="button" class="btn btn--ghost btn--sm osint-save">${icon('check', 'ico ico--sm')}</button>
                <button type="button" class="btn btn--ghost btn--sm osint-del">${icon('trash', 'ico ico--sm')}</button>
              </td>
            </tr>`).join('') : '<tr><td colspan="6" class="empty-state">Немає імпортованих баз</td></tr>'}
        </tbody>
      </table>
    </div>
    <h3>Inbox</h3>
    <ul class="admin-list">
      ${inbox.length ? inbox.map((f) => `
        <li class="admin-list-row">
          <div>
            <strong>${esc(f.filename)}</strong>
            <span class="text-muted">${fmtSize(f.size)}</span>
          </div>
          <button type="button" class="btn btn--outline btn--sm osint-inbox-import" data-filename="${esc(f.filename)}">Імпортувати</button>
        </li>`).join('') : '<li class="empty-state">Inbox порожній — завантажте CSV або натисніть «Імпортувати локальні дампи»</li>'}
    </ul>
  </section>`;
}

async function pollJob(jobId, showToast, reload) {
  const status = document.getElementById('osint-job-status');
  if (status) {
    status.hidden = false;
    status.textContent = 'Імпорт запущено…';
  }
  for (let i = 0; i < 600; i += 1) {
    await new Promise((r) => setTimeout(r, 1500));
    const { job } = await api(`/admin/osint/jobs/${jobId}`);
    if (status) status.textContent = job.status === 'running'
      ? `Імпорт: ${Number(job.progress || 0).toLocaleString('uk-UA')} рядків`
      : (job.error || job.status);
    if (job.status === 'done') {
      showToast(`Імпортовано ${job.result?.rows ?? 0} рядків`);
      reload();
      return;
    }
    if (job.status === 'error') {
      showToast(job.error || 'Імпорт не вдався', 'error');
      return;
    }
  }
}

async function uploadFile(file, showToast, reload) {
  const token = getToken();
  const body = new FormData();
  body.append('file', file);
  const res = await fetch('/api/admin/osint/upload', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Не вдалося завантажити');
  if (data.job?.id) await pollJob(data.job.id, showToast, reload);
}

export function bindOsintPanelEvents(showToast, reload) {
  document.getElementById('osint-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await uploadFile(file, showToast, reload);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('osint-ingest-local')?.addEventListener('click', async () => {
    try {
      const res = await api('/admin/osint/ingest-local', { method: 'POST', body: '{}' });
      const pq = res.parquet || {};
      showToast(`Архіви: ${pq.linked || 0} баз / ${Number(pq.totalRows || 0).toLocaleString('uk-UA')} рядків. CSV: ${res.jobs?.length || 0}`);
      const first = res.jobs?.[0]?.id;
      if (first) await pollJob(first, showToast, reload);
      else reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.querySelectorAll('.osint-inbox-import').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const res = await api('/admin/osint/import-inbox', {
          method: 'POST',
          body: JSON.stringify({ filename: btn.dataset.filename }),
        });
        if (res.job?.id) await pollJob(res.job.id, showToast, reload);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.querySelectorAll('.osint-save').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const row = btn.closest('[data-osint-id]');
      try {
        await api(`/admin/osint/${row.dataset.osintId}`, {
          method: 'PATCH',
          body: JSON.stringify({ name: row.querySelector('[data-osint-name]').value }),
        });
        showToast('Збережено');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.querySelectorAll('.osint-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const row = btn.closest('[data-osint-id]');
      const ok = await showConfirm('Учні втратять можливість шукати по цій таблиці. Файл у inbox не чіпаємо.', { title: 'Видалити базу?', danger: true });
      if (!ok) return;
      try {
        await api(`/admin/osint/${row.dataset.osintId}`, { method: 'DELETE' });
        showToast('Видалено');
        reload();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}
