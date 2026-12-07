import RFB from '/vendor/novnc/core/rfb.js';
import { getToken } from '/auth.js';

const statusEl = document.getElementById('status');
const screen = document.getElementById('screen');

function setStatus(text, ok = false) {
  if (!statusEl) return;
  statusEl.textContent = text;
  statusEl.dataset.ok = ok ? '1' : '0';
}

function wsUrl() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const token = encodeURIComponent(getToken() || '');
  return `${proto}//${location.host}/api/lab/vm/vnc?token=${token}`;
}

function showMock() {
  screen.innerHTML = `<div class="lab-console-mock">
    <strong>Демо-консоль</strong>
    <div>Proxmox ще не підключено або машина в mock-режимі</div>
    <code>lab@vm</code>
  </div>`;
  setStatus('demo', true);
}

async function connect() {
  const token = getToken();
  if (!token) {
    setStatus('Увійдіть, щоб відкрити консоль');
    return;
  }

  try {
    const res = await fetch('/api/lab/vm/console', {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(data.error || 'Не вдалося відкрити консоль');
      return;
    }
    if (data.mock) {
      showMock();
      return;
    }
  } catch (err) {
    setStatus(err.message || 'Помилка консолі');
    return;
  }

  const rfb = new RFB(screen, wsUrl(), {
    wsProtocols: ['binary'],
    scaleViewport: true,
    resizeSession: false,
  });
  rfb.background = '#0b1016';
  rfb.addEventListener('connect', () => setStatus('підключено', true));
  rfb.addEventListener('disconnect', (ev) => {
    const clean = ev?.detail?.clean;
    setStatus(clean ? 'відключено' : 'зʼєднання розірвано');
  });
  rfb.addEventListener('securityfailure', () => setStatus('помилка автентифікації VNC'));
  rfb.addEventListener('credentialsrequired', () => {
    rfb.sendCredentials({ password: '' });
  });
}

connect();
