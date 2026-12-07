import db from '../db/index.js';
import * as proxmox from './proxmox.service.js';
import * as settings from './settings.service.js';
import * as labAgent from './lab-agent.service.js';
import { NotFoundError, ConflictError, ValidationError } from '../utils/errors.js';
import { assertSafeDockerImage } from '../utils/docker-ref.js';
import { buildVmAccess, buildVmPortAccess, enrichDeploymentUrl } from '../utils/publicUrl.js';
import { getLabPublicConfig } from './settings.service.js';
import { notifyUser } from './notification.service.js';

function mapUserLab(row) {
  if (!row) return null;
  const access = buildVmAccess(row.ip, undefined, { userId: row.user_id });
  return {
    ...row,
    ...access,
    proxmoxEnabled: proxmox.isEnabled(),
    proxmoxConfigured: proxmox.isConfigured(),
    agentEnabled: labAgent.isAgentEnabled(),
    consoleUrl: row.proxmox_vmid ? proxmox.getConsoleUrl(row.proxmox_vmid, row.node) : null,
    consoleEmbed: !!row.proxmox_vmid,
  };
}

export function getUserLab(userId) {
  const row = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (!row) {
    const c = settings.getProxmoxConfig();
    return mapUserLab({
      user_id: userId,
      status: proxmox.isEnabled() ? 'provisioning' : 'pending',
      proxmox_vmid: null,
      node: c.node,
      hostname: null,
      ip: null,
      error_message: proxmox.isEnabled() ? null : 'Очікує налаштування Proxmox адміністратором',
    });
  }
  return mapUserLab(row);
}

export function listDockerDeployments(userId) {
  const cfg = getLabPublicConfig();
  const mock = !labAgent.isAgentEnabled();
  return db.prepare(`
    SELECT * FROM docker_deployments WHERE user_id = ? ORDER BY created_at DESC LIMIT 20
  `).all(userId).map(row => enrichDeploymentUrl(row, cfg, {
    userId,
    resourceType: 'docker',
    resourceId: row.id,
    mock,
  }));
}

export async function provisionVm(userId, handle) {
  const existing = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (existing && existing.status === 'provisioning') {
    return getUserLab(userId);
  }
  if (existing && ['running', 'stopped'].includes(existing.status) && existing.proxmox_vmid) {
    return getUserLab(userId);
  }

  const c = settings.getProxmoxConfig();
  const hostname = `lab-${handle}`.slice(0, 32).replace(/[^a-zA-Z0-9-]/g, '');

  // Mark 'provisioning' before any Proxmox call so a failure below (including
  // getNextVmid, which used to run unguarded and could reject before any row
  // existed) always lands as a visible 'error' row instead of vanishing —
  // otherwise provisionMissingStudents silently retries forever with 0 visible result.
  if (existing) {
    db.prepare(`
      UPDATE user_labs SET node = ?, hostname = ?, ip = NULL,
        status = 'provisioning', error_message = NULL, updated_at = datetime('now')
      WHERE user_id = ?
    `).run(c.node, hostname, userId);
  } else {
    db.prepare(`
      INSERT INTO user_labs (user_id, node, hostname, status)
      VALUES (?, ?, ?, 'provisioning')
    `).run(userId, c.node, hostname);
  }

  try {
    const vmid = await proxmox.getNextVmid();
    db.prepare(`
      UPDATE user_labs SET proxmox_vmid = ? WHERE user_id = ?
    `).run(vmid, userId);

    const cloned = await proxmox.cloneVm({ vmid, name: hostname, userId });
    // Leave clones stopped: the hypervisor only has a few GB free after the
    // kept lab VMs. Students start (or the console auto-starts) on demand.
    const ip = cloned.ip || null;

    db.prepare(`
      UPDATE user_labs SET status = 'stopped', node = ?, ip = ?, updated_at = datetime('now')
      WHERE user_id = ?
    `).run(cloned.node || c.node, ip, userId);

    return getUserLab(userId);
  } catch (err) {
    db.prepare(`
      UPDATE user_labs SET status = 'error', error_message = ?, updated_at = datetime('now')
      WHERE user_id = ?
    `).run(err.message, userId);
    throw err;
  }
}

/** Автоматичне створення VM для нового учня (фоново) — жодного request/response
 * тут немає, тому сповіщення про результат — єдиний спосіб для учня дізнатися,
 * що сталося, і сповіщати треба саме тут, а не на виклику controller. */
export function scheduleProvisionForStudent(userId, handle) {
  if (!proxmox.isEnabled()) return;
  setImmediate(() => {
    provisionVm(userId, handle)
      .then((vm) => {
        notifyUser(userId, {
          type: 'lab_ready',
          title: 'Ваша лабораторна машина готова',
          body: vm?.ip ? `IP: ${vm.ip}` : 'Запустіть її в кабінеті, щоб відкрити консоль',
          link: '/dashboard.html?tab=lab',
        });
      })
      .catch((err) => {
        console.error(`[lab] auto-provision user ${userId}:`, err.message);
      });
  });
}

/** Створити VM усім учням без машини (після налаштування Proxmox) */
export async function provisionMissingStudents() {
  const students = db.prepare(`
    SELECT u.id, u.handle FROM users u
    WHERE u.role = 'student'
      AND u.id NOT IN (SELECT user_id FROM user_labs WHERE status IN ('provisioning','running','stopped'))
  `).all();

  let started = 0;
  for (const s of students) {
    scheduleProvisionForStudent(s.id, s.handle);
    started += 1;
  }
  return { started };
}

export async function startVm(userId) {
  const lab = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (!lab?.proxmox_vmid) throw new NotFoundError('Машина ще створюється');
  await proxmox.startVm(lab.proxmox_vmid, lab.node);
  db.prepare(`UPDATE user_labs SET status = 'running', updated_at = datetime('now') WHERE user_id = ?`).run(userId);
  return getUserLab(userId);
}

export async function stopVm(userId) {
  const lab = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (!lab?.proxmox_vmid) throw new NotFoundError('Машина не знайдена');
  await proxmox.stopVm(lab.proxmox_vmid, lab.node);
  db.prepare(`UPDATE user_labs SET status = 'stopped', updated_at = datetime('now') WHERE user_id = ?`).run(userId);
  return getUserLab(userId);
}

export async function resetVm(userId, handle) {
  const lab = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (lab?.proxmox_vmid) {
    await proxmox.deleteVm(lab.proxmox_vmid, lab.node).catch(() => {});
    db.prepare('DELETE FROM user_labs WHERE user_id = ?').run(userId);
  }
  return provisionVm(userId, handle);
}

/** На відміну від resetVm — видаляє машину без повторного створення. */
export async function deleteLab(userId) {
  const lab = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (lab?.proxmox_vmid) {
    await proxmox.deleteVm(lab.proxmox_vmid, lab.node).catch(() => {});
  }
  db.prepare('DELETE FROM user_labs WHERE user_id = ?').run(userId);
  db.prepare(`DELETE FROM vm_backups WHERE user_id = ? AND resource_type = 'vm'`).run(userId);
  return { ok: true };
}

/** Передає вже існуючу машину (і її бекапи) іншому учню без звернень до Proxmox. */
export function transferLab(fromUserId, toUserId) {
  if (fromUserId === toUserId) throw new ValidationError('Оберіть іншого учня');

  const lab = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(fromUserId);
  if (!lab) throw new NotFoundError('У цього учня немає машини');

  const target = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'student'").get(toUserId);
  if (!target) throw new NotFoundError('Учня-отримувача не знайдено');

  const existing = db.prepare('SELECT id FROM user_labs WHERE user_id = ?').get(toUserId);
  if (existing) throw new ConflictError('У обраного учня вже є своя машина — спочатку видаліть або передайте її');

  db.prepare(`UPDATE user_labs SET user_id = ?, updated_at = datetime('now') WHERE user_id = ?`).run(toUserId, fromUserId);
  db.prepare(`UPDATE vm_backups SET user_id = ? WHERE user_id = ? AND resource_type = 'vm'`).run(toUserId, fromUserId);

  return getUserLab(toUserId);
}

/** Прив'язує вже існуючу на Proxmox VM (створену вручну) до учня замість автоклонування. */
export async function linkExistingVm(userId, vmid, ip) {
  if (!proxmox.isEnabled()) throw new ValidationError('Proxmox не налаштовано');

  const existing = db.prepare('SELECT id FROM user_labs WHERE user_id = ?').get(userId);
  if (existing) throw new ConflictError('У цього учня вже є машина — спочатку видаліть її');

  const parsedVmid = parseInt(vmid, 10);
  if (!Number.isInteger(parsedVmid) || parsedVmid <= 0) throw new ValidationError('Вкажіть коректний VMID');

  const c = settings.getProxmoxConfig();
  const info = await proxmox.getVmStatus(parsedVmid, c.node);
  const status = info?.status === 'running' ? 'running' : 'stopped';

  db.prepare(`
    INSERT INTO user_labs (user_id, proxmox_vmid, node, hostname, ip, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(userId, parsedVmid, c.node, info?.name || null, ip?.trim() || null, status);

  return getUserLab(userId);
}

export async function createVmBackup(userId, label, source = 'manual') {
  const lab = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (!lab?.proxmox_vmid) throw new NotFoundError('Машина ще не створена');

  const snapname = `backup_${Date.now()}`;
  const { lastInsertRowid: id } = db.prepare(`
    INSERT INTO vm_backups (user_id, resource_type, resource_id, label, ref, source, status)
    VALUES (?, 'vm', NULL, ?, ?, ?, 'creating')
  `).run(userId, label || null, snapname, source);

  try {
    await proxmox.createSnapshot(lab.proxmox_vmid, lab.node, snapname, label || undefined);
    db.prepare(`UPDATE vm_backups SET status = 'ready' WHERE id = ?`).run(id);
  } catch (err) {
    db.prepare(`UPDATE vm_backups SET status = 'error', error_message = ? WHERE id = ?`).run(err.message, id);
    throw err;
  }
  return db.prepare('SELECT * FROM vm_backups WHERE id = ?').get(id);
}

export function listVmBackups(userId) {
  return db.prepare(`
    SELECT * FROM vm_backups WHERE user_id = ? AND resource_type = 'vm' ORDER BY created_at DESC
  `).all(userId);
}

export async function restoreVmBackup(userId, backupId) {
  const backup = db.prepare(`
    SELECT * FROM vm_backups WHERE id = ? AND user_id = ? AND resource_type = 'vm'
  `).get(backupId, userId);
  if (!backup) throw new NotFoundError('Бекап не знайдено');
  const lab = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (!lab?.proxmox_vmid) throw new NotFoundError('Машина не знайдена');

  await proxmox.rollbackSnapshot(lab.proxmox_vmid, lab.node, backup.ref);
  db.prepare(`
    UPDATE user_labs SET status = 'running', error_message = NULL, updated_at = datetime('now') WHERE user_id = ?
  `).run(userId);
  return getUserLab(userId);
}

export async function deleteVmBackup(userId, backupId) {
  const backup = db.prepare(`
    SELECT * FROM vm_backups WHERE id = ? AND user_id = ? AND resource_type = 'vm'
  `).get(backupId, userId);
  if (!backup) throw new NotFoundError('Бекап не знайдено');
  const lab = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (lab?.proxmox_vmid) {
    await proxmox.deleteSnapshot(lab.proxmox_vmid, lab.node, backup.ref).catch(() => {});
  }
  db.prepare('DELETE FROM vm_backups WHERE id = ?').run(backupId);
  return { ok: true };
}

/** Прибирає найстаріші авто/ручні бекапи понад ліміт retention. */
export async function pruneVmBackups(userId, retention) {
  const keep = Math.max(1, parseInt(retention, 10) || 3);
  const rows = db.prepare(`
    SELECT * FROM vm_backups WHERE user_id = ? AND resource_type = 'vm' AND status = 'ready'
    ORDER BY created_at DESC
  `).all(userId);
  for (const b of rows.slice(keep)) {
    await deleteVmBackup(userId, b.id).catch(() => {});
  }
}

/** Список усіх учнів з їхніми лабораторними машинами та Docker-деплоями (для адмін-панелі). */
export function adminListLabs() {
  const students = db.prepare(`
    SELECT id, handle, name, email FROM users WHERE role = 'student' ORDER BY name COLLATE NOCASE
  `).all();
  return students.map((s) => ({
    userId: s.id,
    handle: s.handle,
    name: s.name,
    email: s.email,
    vm: getUserLab(s.id),
    dockerDeployments: listDockerDeployments(s.id),
  }));
}

export async function deployDocker(userId, { image, name }) {
  const imageName = assertSafeDockerImage(image);

  const deployName = (name?.trim() || `user-${userId}-${Date.now()}`).replace(/[^a-zA-Z0-9-_]/g, '-');
  const port = labAgent.allocatePort(userId + Date.now());

  const result = db.prepare(`
    INSERT INTO docker_deployments (user_id, name, image, host_port, status)
    VALUES (?, ?, ?, ?, 'deploying')
  `).run(userId, deployName, imageName, port);

  const deployId = result.lastInsertRowid;

  try {
    const deployed = await labAgent.deployContainer({
      name: deployName,
      image: imageName,
      port,
    });

    db.prepare(`
      UPDATE docker_deployments SET container_id = ?, target_url = ?, host_port = ?,
        status = 'running', updated_at = datetime('now')
      WHERE id = ?
    `).run(deployed.containerId, deployed.targetUrl, deployed.hostPort, deployId);

    return enrichDeploymentUrl(
      db.prepare('SELECT * FROM docker_deployments WHERE id = ?').get(deployId),
      getLabPublicConfig(),
      { userId, resourceType: 'docker', resourceId: deployId, mock: !labAgent.isAgentEnabled() },
    );
  } catch (err) {
    db.prepare(`
      UPDATE docker_deployments SET status = 'error', error_message = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(err.message, deployId);
    throw err;
  }
}

export async function stopDocker(userId, deployId) {
  const row = db.prepare('SELECT * FROM docker_deployments WHERE id = ? AND user_id = ?').get(deployId, userId);
  if (!row) throw new NotFoundError('Деплой не знайдено');
  await labAgent.stopContainer(row.container_id);
  db.prepare(`UPDATE docker_deployments SET status = 'stopped', updated_at = datetime('now') WHERE id = ?`).run(deployId);
  return enrichDeploymentUrl(
    db.prepare('SELECT * FROM docker_deployments WHERE id = ?').get(deployId),
    getLabPublicConfig(),
    { userId, resourceType: 'docker', resourceId: deployId, mock: !labAgent.isAgentEnabled() },
  );
}

export async function createDockerBackup(userId, deployId, label, source = 'manual') {
  const dep = db.prepare('SELECT * FROM docker_deployments WHERE id = ? AND user_id = ?').get(deployId, userId);
  if (!dep?.container_id) throw new NotFoundError('Деплой не знайдено');

  const tag = `lab-backup-${userId}-${deployId}-${Date.now()}`;
  const { lastInsertRowid: id } = db.prepare(`
    INSERT INTO vm_backups (user_id, resource_type, resource_id, label, ref, source, status)
    VALUES (?, 'docker', ?, ?, ?, ?, 'creating')
  `).run(userId, deployId, label || null, tag, source);

  try {
    await labAgent.backupContainer(dep.container_id, tag);
    db.prepare(`UPDATE vm_backups SET status = 'ready' WHERE id = ?`).run(id);
  } catch (err) {
    db.prepare(`UPDATE vm_backups SET status = 'error', error_message = ? WHERE id = ?`).run(err.message, id);
    throw err;
  }
  return db.prepare('SELECT * FROM vm_backups WHERE id = ?').get(id);
}

export function listDockerBackups(userId, deployId) {
  return db.prepare(`
    SELECT * FROM vm_backups WHERE user_id = ? AND resource_type = 'docker' AND resource_id = ?
    ORDER BY created_at DESC
  `).all(userId, deployId);
}

export async function restoreDockerBackup(userId, backupId) {
  const backup = db.prepare(`
    SELECT * FROM vm_backups WHERE id = ? AND user_id = ? AND resource_type = 'docker'
  `).get(backupId, userId);
  if (!backup) throw new NotFoundError('Бекап не знайдено');
  const dep = db.prepare('SELECT * FROM docker_deployments WHERE id = ? AND user_id = ?').get(backup.resource_id, userId);
  if (!dep) throw new NotFoundError('Деплой не знайдено');

  const deployed = await labAgent.deployContainer({ name: dep.name, image: backup.ref, port: dep.host_port });

  db.prepare(`
    UPDATE docker_deployments SET container_id = ?, target_url = ?, host_port = ?,
      status = 'running', error_message = NULL, updated_at = datetime('now')
    WHERE id = ?
  `).run(deployed.containerId, deployed.targetUrl, deployed.hostPort, dep.id);

  return enrichDeploymentUrl(
    db.prepare('SELECT * FROM docker_deployments WHERE id = ?').get(dep.id),
    getLabPublicConfig(),
    { userId, resourceType: 'docker', resourceId: dep.id, mock: !labAgent.isAgentEnabled() },
  );
}

export async function deleteDockerBackup(userId, backupId) {
  const backup = db.prepare(`
    SELECT * FROM vm_backups WHERE id = ? AND user_id = ? AND resource_type = 'docker'
  `).get(backupId, userId);
  if (!backup) throw new NotFoundError('Бекап не знайдено');
  await labAgent.deleteBackupImage(backup.ref).catch(() => {});
  db.prepare('DELETE FROM vm_backups WHERE id = ?').run(backupId);
  return { ok: true };
}

/** Прибирає найстаріші бекапи контейнера понад ліміт retention. */
export async function pruneDockerBackups(userId, deployId, retention) {
  const keep = Math.max(1, parseInt(retention, 10) || 3);
  const rows = db.prepare(`
    SELECT * FROM vm_backups WHERE user_id = ? AND resource_type = 'docker' AND resource_id = ? AND status = 'ready'
    ORDER BY created_at DESC
  `).all(userId, deployId);
  for (const b of rows.slice(keep)) {
    await deleteDockerBackup(userId, b.id).catch(() => {});
  }
}

export function getLabOverview(userId, handle) {
  const pub = getLabPublicConfig();
  return {
    vm: getUserLab(userId),
    dockerDeployments: listDockerDeployments(userId),
    infra: {
      proxmoxEnabled: proxmox.isEnabled(),
      proxmoxConfigured: proxmox.isConfigured(),
      agentEnabled: labAgent.isAgentEnabled(),
      mockMode: !proxmox.isConfigured() && !labAgent.isAgentEnabled(),
      publicAccess: {
        useSslip: pub.useSslip,
        sslipDomain: pub.sslipDomain,
        scheme: pub.scheme,
        dockerHostIp: pub.dockerHostIp,
        useSecureTunnel: pub.useSecureTunnel,
        tunnelGatewayIp: pub.tunnelGatewayIp,
      },
    },
  };
}

function requireOwnVm(userId) {
  const lab = db.prepare('SELECT * FROM user_labs WHERE user_id = ?').get(userId);
  if (!lab?.proxmox_vmid) throw new NotFoundError('Машина ще не створена');
  return lab;
}

const consoleSessions = new Map();
const CONSOLE_TTL_MS = 60_000;

function storeConsoleSession(userId, session) {
  consoleSessions.set(Number(userId), { ...session, exp: Date.now() + CONSOLE_TTL_MS });
}

export function consumeConsoleSession(userId) {
  const key = Number(userId);
  const session = consoleSessions.get(key);
  if (!session) return null;
  if (session.exp < Date.now()) {
    consoleSessions.delete(key);
    return null;
  }
  // Keep it for a reconnect during the same page load; expire naturally.
  return session;
}

/** Start the VM if needed, then mint a short-lived VNC proxy ticket. */
export async function prepareVmConsole(userId) {
  const lab = requireOwnVm(userId);
  if (!proxmox.isEnabled()) {
    const session = {
      mock: true,
      vmid: lab.proxmox_vmid,
      node: lab.node,
      port: 0,
      ticket: 'mock-ticket',
    };
    storeConsoleSession(userId, session);
    return { ok: true, mock: true, vmid: lab.proxmox_vmid, consoleUrl: '/lab-console.html' };
  }

  const current = await proxmox.getVmStatusCurrent(lab.proxmox_vmid, lab.node).catch(() => null);
  if (current?.status !== 'running') {
    await startVm(userId);
  }

  const proxy = await proxmox.createVncProxy(lab.proxmox_vmid, lab.node);
  storeConsoleSession(userId, {
    mock: false,
    vmid: lab.proxmox_vmid,
    node: lab.node || proxy.node,
    port: proxy.port,
    ticket: proxy.ticket,
  });
  return { ok: true, mock: false, vmid: lab.proxmox_vmid, consoleUrl: '/lab-console.html' };
}

export async function getVmSystemInfo(userId) {
  const lab = requireOwnVm(userId);
  return proxmox.getSystemInfo(lab.proxmox_vmid, lab.node);
}

export async function listVmFiles(userId, path) {
  const lab = requireOwnVm(userId);
  const cleanPath = path?.trim() || '/root';
  return { path: cleanPath, entries: await proxmox.agentListDir(lab.proxmox_vmid, lab.node, cleanPath) };
}

export async function readVmFile(userId, path) {
  const lab = requireOwnVm(userId);
  if (!path?.trim()) throw new ValidationError('Вкажіть шлях до файлу');
  return proxmox.agentReadFile(lab.proxmox_vmid, lab.node, path.trim());
}

export async function writeVmFile(userId, path, content) {
  const lab = requireOwnVm(userId);
  if (!path?.trim()) throw new ValidationError('Вкажіть шлях до файлу');
  return proxmox.agentWriteFile(lab.proxmox_vmid, lab.node, path.trim(), content ?? '');
}

const MAX_EXPOSED_PORTS = 5;

export function listExposedPorts(userId) {
  const lab = db.prepare('SELECT ip FROM user_labs WHERE user_id = ?').get(userId);
  const rows = db.prepare('SELECT * FROM vm_exposed_ports WHERE user_id = ? ORDER BY port').all(userId);
  return rows.map((r) => ({
    ...r,
    ...buildVmPortAccess(lab?.ip, r.port, undefined, { userId, resourceId: r.id }),
  }));
}

export function addExposedPort(userId, port, label) {
  requireOwnVm(userId);
  const p = parseInt(port, 10);
  if (!Number.isInteger(p) || p < 1 || p > 65535) throw new ValidationError('Некоректний порт (1-65535)');

  const count = db.prepare('SELECT COUNT(*) as c FROM vm_exposed_ports WHERE user_id = ?').get(userId).c;
  if (count >= MAX_EXPOSED_PORTS) throw new ValidationError(`Максимум ${MAX_EXPOSED_PORTS} портів`);

  try {
    db.prepare('INSERT INTO vm_exposed_ports (user_id, port, label) VALUES (?, ?, ?)').run(userId, p, label?.trim() || null);
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) throw new ConflictError('Цей порт вже додано');
    throw err;
  }
  return listExposedPorts(userId);
}

export function removeExposedPort(userId, id) {
  db.prepare('DELETE FROM vm_exposed_ports WHERE id = ? AND user_id = ?').run(id, userId);
  return listExposedPorts(userId);
}
