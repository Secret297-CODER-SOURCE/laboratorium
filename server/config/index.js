import { config as loadEnv } from 'dotenv';
import { existsSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

function readPackageVersion() {
  try {
    const pkgPath = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'package.json');
    return JSON.parse(readFileSync(pkgPath, 'utf8')).version || '0.0.0';
  } catch {
    return '0.0.0';
  }
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const repoRoot = join(__dirname, '..', '..');

if (existsSync(join(repoRoot, '.env'))) {
  loadEnv({ path: join(repoRoot, '.env') });
}
if (existsSync(join(root, '.env'))) {
  loadEnv({ path: join(root, '.env') });
}

function env(key, fallback) {
  const val = process.env[key];
  return val !== undefined && val !== '' ? val : fallback;
}

function envInt(key, fallback) {
  const n = parseInt(process.env[key], 10);
  return Number.isFinite(n) ? n : fallback;
}

function envBool(key, fallback) {
  const val = process.env[key];
  if (val === undefined) return fallback;
  return ['1', 'true', 'yes'].includes(val.toLowerCase());
}

const INSECURE_JWT_SECRETS = new Set([
  'lab-dev-secret-change-in-production',
  'your-super-secret-jwt-key-min-32-chars',
]);

function resolveJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || INSECURE_JWT_SECRETS.has(secret)) {
    throw new Error(
      '[config] JWT_SECRET is required and must not be a published default. Set a unique secret (≥32 characters).',
    );
  }
  return secret;
}

const isProd = env('NODE_ENV', 'development') === 'production';
const jwtSecret = resolveJwtSecret();
if (isProd && jwtSecret.length < 32) {
  throw new Error('[config] JWT_SECRET must be at least 32 characters in production.');
}

const databasePath = env('DATABASE_PATH', join(repoRoot, 'data', 'laboratorium.db'));
const osintDir = env('OSINT_DIR', join(dirname(databasePath), 'osint'));

function defaultOsintExplorerDir() {
  const bundled = join(dirname(databasePath), 'osint-explorer');
  if (existsSync(join(bundled, 'catalog.sqlite'))) return bundled;
  const home = join(process.env.HOME || '', 'multi-database-explorer', 'data');
  if (existsSync(join(home, 'catalog.sqlite'))) return home;
  return bundled;
}

const osintExplorerDir = env('OSINT_EXPLORER_DIR', defaultOsintExplorerDir());
const homeDuckdb = join(process.env.HOME || '', 'multi-database-explorer', '.venv', 'bin', 'python');

export const config = {
  env: env('NODE_ENV', 'development'),
  port: envInt('PORT', 3000),
  host: env('HOST', '0.0.0.0'),

  jwt: {
    secret: jwtSecret,
    expiresIn: env('JWT_EXPIRES_IN', '7d'),
  },

  db: {
    path: databasePath,
    seed: envBool('SEED_DATABASE', true),
  },

  // Set true, redeploy, then unset — prints a fresh owner login+password to
  // the boot log (and OWNER_CREDENTIALS.txt) on next start even if an owner
  // already exists. The one way to recover a lost owner password on a
  // platform like Coolify/Docker where only the deploy log is convenient to
  // check, without needing shell/terminal access to the container.
  resetOwnerPasswordOnBoot: envBool('RESET_OWNER_PASSWORD', false),

  cors: {
    origin: env('CORS_ORIGIN', ''),
  },

  rateLimit: {
    disabled: envBool('RATE_LIMIT_DISABLED', false),
    windowMs: envInt('RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000),
    max: envInt('RATE_LIMIT_MAX', 100),
    authMax: envInt('AUTH_RATE_LIMIT_MAX', 20),
  },

  bcryptRounds: envInt('BCRYPT_ROUNDS', 10),
  isProd,

  appUrl: env('APP_URL', 'https://laboratorium.club'),
  siteUrl: env('SITE_URL', 'https://laboratorium.club'),
  contactEmail: env('CONTACT_EMAIL', 'admin@laboratorium.club'),

  auth: {
    allowPublicRegistration: envBool('ALLOW_PUBLIC_REGISTRATION', true),
    resetTokenHours: envInt('RESET_TOKEN_HOURS', 24),
  },

  googleOAuth: {
    clientId: env('GOOGLE_OAUTH_CLIENT_ID', ''),
    clientSecret: env('GOOGLE_OAUTH_CLIENT_SECRET', ''),
    redirectUri: env('GOOGLE_OAUTH_REDIRECT_URI', `${env('APP_URL', 'https://laboratorium.club').replace(/\/+$/, '')}/api/auth/google/callback`),
  },

  gitOAuth: {
    encryptionKey: env('GIT_TOKEN_ENCRYPTION_KEY', ''),
    github: {
      clientId: env('GITHUB_CLIENT_ID', ''),
      clientSecret: env('GITHUB_CLIENT_SECRET', ''),
      redirectUri: env(
        'GITHUB_OAUTH_REDIRECT_URI',
        `${env('APP_URL', 'https://laboratorium.club').replace(/\/+$/, '')}/api/git-oauth/github/callback`,
      ),
    },
    gitlab: {
      clientId: env('GITLAB_CLIENT_ID', ''),
      clientSecret: env('GITLAB_CLIENT_SECRET', ''),
      redirectUri: env(
        'GITLAB_OAUTH_REDIRECT_URI',
        `${env('APP_URL', 'https://laboratorium.club').replace(/\/+$/, '')}/api/git-oauth/gitlab/callback`,
      ),
      baseUrl: env('GITLAB_BASE_URL', 'https://gitlab.com'),
    },
  },

  smtp: {
    host: env('SMTP_HOST', ''),
    port: envInt('SMTP_PORT', 587),
    secure: envBool('SMTP_SECURE', false),
    user: env('SMTP_USER', ''),
    pass: env('SMTP_PASS', ''),
    from: env('SMTP_FROM', 'noreply@laboratorium.club'),
  },

  uploads: {
    dir: env('UPLOADS_DIR', join(root, 'data', 'uploads')),
    recordingsDir: env('RECORDINGS_DIR', join(root, 'data', 'uploads', 'recordings')),
    chatDir: env('CHAT_UPLOADS_DIR', join(root, 'data', 'uploads', 'chat')),
    ctfDir: env('CTF_ATTACHMENTS_DIR', join(root, 'data', 'uploads', 'ctf-attachments')),
    tasksDir: env('TASK_SUBMISSIONS_DIR', join(root, 'data', 'uploads', 'task-submissions')),
    maxFileSize: envInt('MAX_RECORDING_SIZE_MB', 500) * 1024 * 1024,
    maxChatFileSize: envInt('MAX_CHAT_FILE_SIZE_MB', 50) * 1024 * 1024,
    maxCtfAttachmentSize: envInt('MAX_CTF_ATTACHMENT_SIZE_MB', 25) * 1024 * 1024,
    maxTaskFileSize: envInt('MAX_TASK_FILE_SIZE_MB', 30) * 1024 * 1024,
    maxTaskFiles: envInt('MAX_TASK_FILES', 6),
  },

  osint: {
    dir: osintDir,
    dbPath: env('OSINT_DB_PATH', join(osintDir, 'explorer.sqlite')),
    inboxDir: env('OSINT_INBOX_DIR', join(osintDir, 'inbox')),
    localRoots: env('OSINT_LOCAL_ROOTS', ''),
    explorerDir: osintExplorerDir,
    externalCatalog: env('OSINT_EXTERNAL_CATALOG', join(osintExplorerDir, 'catalog.sqlite')),
    externalDatasets: env('OSINT_EXTERNAL_DATASETS', join(osintExplorerDir, 'datasets')),
    duckdbPython: env(
      'OSINT_DUCKDB_PYTHON',
      existsSync(homeDuckdb) ? homeDuckdb : 'python3',
    ),
    maxUploadSize: envInt('MAX_OSINT_UPLOAD_MB', 2048) * 1024 * 1024,
  },

  proxmox: {
    enabled: envBool('PROXMOX_ENABLED', false),
    host: env('PROXMOX_HOST', 'https://pve.local:8006'),
    tokenId: env('PROXMOX_TOKEN_ID', ''),
    tokenSecret: env('PROXMOX_TOKEN_SECRET', ''),
    node: env('PROXMOX_NODE', 'pve'),
    templateVmid: envInt('PROXMOX_TEMPLATE_VMID', 9000),
    storage: env('PROXMOX_STORAGE', 'new-vg'),
    bridge: env('PROXMOX_BRIDGE', 'vmbr0'),
    vmMemoryMb: envInt('LAB_VM_MEMORY_MB', 4096),
    vmCores: envInt('LAB_VM_CORES', 2),
    rejectUnauthorized: envBool('PROXMOX_REJECT_UNAUTHORIZED', false),
    dataHost: env('LAB_DATA_HOST', ''),
    dataNfsExport: env('LAB_DATA_NFS_EXPORT', '/data/osint'),
    dataPostgresDb: env('LAB_DATA_POSTGRES_DB', 'osint'),
  },

  labAgent: {
    url: env('LAB_AGENT_URL', ''),
    secret: env('LAB_AGENT_SECRET', 'dev-lab-agent-secret'),
    hostIp: env('LAB_DOCKER_HOST_IP', '127.0.0.1'),
    portRangeStart: envInt('LAB_DOCKER_PORT_START', 31000),
    portRangeEnd: envInt('LAB_DOCKER_PORT_END', 32000),
    useLocalDocker: envBool('LAB_USE_LOCAL_DOCKER', false),
    ctfImage: env('CTF_DOCKER_IMAGE', 'laboratorium/ctf-lab:latest'),
  },

  labPublic: {
    useSslip: envBool('LAB_USE_SSLIP', true),
    sslipDomain: env('LAB_SSLIP_DOMAIN', 'sslip.io'),
    scheme: env('LAB_PUBLIC_SCHEME', 'http'),
    dockerHostIp: env('LAB_DOCKER_HOST_IP', '10.10.10.1'),
    vmSshUser: env('LAB_VM_SSH_USER', 'lab'),
    vmSshPort: envInt('LAB_VM_SSH_PORT', 22),
    useSecureTunnel: envBool('LAB_SECURE_TUNNEL', true),
    tunnelGatewayIp: env('LAB_TUNNEL_GATEWAY_IP', ''),
    tunnelTokenHours: envInt('LAB_TUNNEL_TOKEN_HOURS', 72),
  },

  billing: {
    graceDays: envInt('BILLING_GRACE_DAYS', 4),
    defaultBillingDay: envInt('BILLING_DEFAULT_DAY', 1),
  },

  vapid: {
    // Optional — if unset, webpush.service.js auto-generates a keypair on
    // first boot and persists it in platform_settings so it survives restarts.
    publicKey: env('VAPID_PUBLIC_KEY', ''),
    privateKey: env('VAPID_PRIVATE_KEY', ''),
    subject: env('VAPID_SUBJECT', `mailto:${env('CONTACT_EMAIL', 'admin@laboratorium.club')}`),
  },

  staticVersion: env('STATIC_VERSION', readPackageVersion()),
};

if (config.isProd) {
  const corsRaw = String(config.cors.origin || '').trim();
  if (!corsRaw || corsRaw === '*' || corsRaw.split(',').map((s) => s.trim()).includes('*')) {
    throw new Error('[config] CORS_ORIGIN must be an explicit origin list in production (not *).');
  }
}

export default config;
