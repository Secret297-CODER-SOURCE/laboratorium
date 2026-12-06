# syntax=docker/dockerfile:1
# Debian (glibc) so DuckDB wheels work — OSINT parquet search runs on the site itself.

FROM node:22-bookworm-slim AS base
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

# --- dependencies (native modules: better-sqlite3) ---
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# --- production image ---
FROM node:22-bookworm-slim AS runner
WORKDIR /app

ARG STATIC_VERSION=
ARG TARGETARCH

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    python3 python3-pip ca-certificates curl gosu \
  && pip3 install --break-system-packages --no-cache-dir 'duckdb>=1.2,<3' \
  && groupadd -g 1001 lab \
  && useradd -m -u 1001 -g lab -s /usr/sbin/nologin lab \
  && set -eux \
  && case "${TARGETARCH:-amd64}" in amd64) darch=x86_64 ;; arm64) darch=aarch64 ;; *) darch=x86_64 ;; esac \
  && curl -fsSL "https://download.docker.com/linux/static/stable/${darch}/docker-27.5.1.tgz" \
    | tar -xz -C /tmp \
  && mv /tmp/docker/docker /usr/local/bin/docker \
  && rm -rf /tmp/docker \
  && rm -rf /var/lib/apt/lists/*

COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY server ./server
COPY public ./public
COPY challenges ./challenges
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

RUN mkdir -p /app/data/uploads/recordings /app/data/uploads/chat /app/data/osint-explorer/datasets \
  && chown -R lab:lab /app \
  && chmod +x /usr/local/bin/docker-entrypoint.sh /app/server/scripts/osint-parquet-search.py

ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0 \
    STATIC_VERSION=${STATIC_VERSION} \
    DATABASE_PATH=/app/data/laboratorium.db \
    UPLOADS_DIR=/app/data/uploads \
    RECORDINGS_DIR=/app/data/uploads/recordings \
    CHAT_UPLOADS_DIR=/app/data/uploads/chat \
    SEED_DATABASE=true \
    OSINT_EXTERNAL_CATALOG=/app/data/osint-explorer/catalog.sqlite \
    OSINT_EXTERNAL_DATASETS=/app/data/osint-explorer/datasets \
    OSINT_DUCKDB_PYTHON=python3

EXPOSE 3000

VOLUME ["/app/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Starts as root only long enough to grant `lab` access to a mounted
# /var/run/docker.sock (needed for LAB_USE_LOCAL_DOCKER=true), then drops to
# `lab` via gosu before running the app. No-op if the socket isn't mounted.
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server/index.js"]
