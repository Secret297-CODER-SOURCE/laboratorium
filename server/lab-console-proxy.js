import { WebSocketServer, WebSocket } from 'ws';
import jwt from 'jsonwebtoken';
import config from './config/index.js';
import db from './db/index.js';
import * as settings from './services/settings.service.js';
import * as proxmox from './services/proxmox.service.js';
import * as labService from './services/lab.service.js';

const PATH = '/api/lab/vm/vnc';

function readToken(req, url) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return url.searchParams.get('token') || url.searchParams.get('access_token') || '';
}

function loadUser(token) {
  const payload = jwt.verify(token, config.jwt.secret);
  const row = db.prepare('SELECT id, role, is_frozen, is_restricted FROM users WHERE id = ?').get(payload.id);
  if (!row || row.is_frozen) throw new Error('forbidden');
  if (row.is_restricted) throw new Error('restricted');
  return row;
}

function reject(socket, message = 'HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n') {
  try { socket.write(message); } catch { /* already closed */ }
  try { socket.destroy(); } catch { /* already closed */ }
}

export function attachLabConsole(server) {
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (req, socket, head) => {
    let url;
    try {
      url = new URL(req.url, 'http://127.0.0.1');
    } catch {
      return;
    }
    if (url.pathname !== PATH) return;

    let user;
    try {
      user = loadUser(readToken(req, url));
    } catch {
      reject(socket);
      return;
    }

    wss.handleUpgrade(req, socket, head, (client) => {
      openUpstream(user, client).catch((err) => {
        try { client.close(1011, (err.message || 'console').slice(0, 120)); } catch { /* ignore */ }
      });
    });
  });
}

async function openUpstream(user, client) {
  let session = labService.consumeConsoleSession(user.id);
  if (!session) {
    await labService.prepareVmConsole(user.id);
    session = labService.consumeConsoleSession(user.id);
  }
  if (!session) {
    client.close(1011, 'no session');
    return;
  }

  if (session.mock || !proxmox.isEnabled()) {
    client.send(JSON.stringify({ type: 'lab-console-mock' }));
    const timer = setInterval(() => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type: 'lab-console-mock', ts: Date.now() }));
      }
    }, 5000);
    client.on('close', () => clearInterval(timer));
    return;
  }

  const cfg = settings.getProxmoxConfig();
  const target = proxmox.buildPveVncWsUrl({
    host: cfg.host,
    node: session.node || cfg.node,
    vmid: session.vmid,
    port: session.port,
    ticket: session.ticket,
  });

  const upstream = new WebSocket(target, {
    rejectUnauthorized: config.proxmox.rejectUnauthorized,
    headers: {
      Authorization: `PVEAPIToken=${cfg.tokenId}=${cfg.tokenSecret}`,
    },
  });

  const pending = [];
  client.on('message', (data, isBinary) => {
    if (upstream.readyState === WebSocket.OPEN) {
      upstream.send(data, { binary: isBinary });
    } else {
      pending.push({ data, isBinary });
    }
  });
  client.on('close', () => {
    if (upstream.readyState === WebSocket.OPEN) upstream.close();
  });
  client.on('error', () => {
    if (upstream.readyState === WebSocket.OPEN) upstream.close();
  });

  upstream.on('open', () => {
    try {
      // PVE vncwebsocket expects the ticket as the first frame before RFB.
      upstream.send(session.ticket);
    } catch { /* continue piping */ }
    for (const item of pending) {
      if (upstream.readyState === WebSocket.OPEN) {
        upstream.send(item.data, { binary: item.isBinary });
      }
    }
    pending.length = 0;
    upstream.on('message', (data, isBinary) => {
      if (client.readyState === WebSocket.OPEN) client.send(data, { binary: isBinary });
    });
  });
  upstream.on('close', (code, reason) => {
    if (client.readyState === WebSocket.OPEN) client.close(code, reason);
  });
  upstream.on('error', () => {
    if (client.readyState === WebSocket.OPEN) client.close(1011, 'upstream');
  });
}
