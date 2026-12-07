#!/usr/bin/env bash
# Copy parquet archives onto the Laboratorium data dir (site host).
# Does not print cell values. Default source: Multi-Database Explorer data/.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${OSINT_SYNC_SRC:-$HOME/multi-database-explorer/data}"
DEST="${1:-$ROOT/data/osint-explorer}"

if [ ! -f "$SRC/catalog.sqlite" ] || [ ! -d "$SRC/datasets" ]; then
  echo "[osint] source catalog missing: $SRC" >&2
  exit 1
fi

echo "[osint] $SRC -> $DEST"
# macOS rsync has no --info=progress2; --progress works on Apple and GNU.
case "$DEST" in
  *:*) ;;
  *) mkdir -p "$DEST/datasets" ;;
esac
rsync -a --progress "$SRC/" "$DEST/"
echo "[osint] done"
