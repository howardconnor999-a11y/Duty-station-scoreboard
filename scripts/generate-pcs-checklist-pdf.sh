#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HTML="$ROOT/scripts/pcs-checklist-print/pcs-pack-out-hand-carry-checklist.html"
QR="$ROOT/scripts/pcs-checklist-print/quick-rate-qr.png"
OUT="$ROOT/public/pcs-pack-out-hand-carry-checklist.pdf"
CHROME="${CHROME:-google-chrome}"

if [[ ! -f "$HTML" ]]; then
  echo "Missing print source: $HTML" >&2
  exit 1
fi

if [[ ! -f "$QR" ]]; then
  echo "Missing QR image: $QR" >&2
  exit 1
fi

mkdir -p "$(dirname "$OUT")"

# Headless Chrome can keep running after print-to-pdf finishes.
timeout --signal=KILL 20s "$CHROME" \
  --headless=new \
  --disable-gpu \
  --no-sandbox \
  --no-pdf-header-footer \
  --no-margins \
  --virtual-time-budget=8000 \
  --print-to-pdf="$OUT" \
  "file://$HTML" || true

if [[ ! -s "$OUT" ]]; then
  echo "PDF was not written: $OUT" >&2
  exit 1
fi

echo "Wrote $OUT"
