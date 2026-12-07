import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

test('student console URL stays inside the cabinet, not the Proxmox login UI', () => {
  const proxmox = read('server/services/proxmox.service.js');
  assert.match(proxmox, /return '\/lab-console\.html'/);
  assert.doesNotMatch(proxmox, /console=kvm&novnc=1/);

  const dash = read('public/dashboard.js');
  assert.match(dash, /lab-console-frame/);
  assert.match(dash, /lab-console\.html/);
  assert.match(dash, /Консоль машини/);

  const html = read('public/lab-console.html');
  assert.match(html, /lab-console\.js/);

  const js = read('public/lab-console.js');
  assert.match(js, /\/api\/lab\/vm\/vnc/);
  assert.match(js, /\/api\/lab\/vm\/console/);
  assert.match(js, /from '\/vendor\/novnc\/core\/rfb\.js'/);

  const routes = read('server/routes/lab.routes.js');
  assert.match(routes, /\/vm\/console/);
  const index = read('server/index.js');
  assert.match(index, /attachLabConsole/);
  const css = read('public/dashboard.css');
  assert.match(css, /\.lab-console-wrap/);
  const novnc = read('public/vendor/novnc/rfb.js');
  assert.match(novnc, /export default class RFB/);
});

test('PVE VNC websocket helper encodes host, node, vmid and ticket', () => {
  const src = read('server/services/proxmox.service.js');
  assert.match(src, /export function buildPveVncWsUrl/);
  assert.match(src, /vncwebsocket/);
  assert.match(src, /vncticket/);
  assert.match(src, /createVncProxy/);
  assert.match(src, /websocket: 1/);
});
