#!/usr/bin/env bash
# Prints the JPG path of every site photo the slides use: quoted 4-digit ids in
# src/slides.tsx that are also photo ids in src/data/photos.ts. With --check, fails if one is missing.
set -euo pipefail
cd "$(dirname "$0")/.."
known=$(grep -oE '"id": "[0-9]{4}"' src/data/photos.ts | grep -oE '[0-9]{4}' | sort -u)
used=$(grep -oE '"[0-9]{4}"' src/slides.tsx | tr -d '"' | sort -u | comm -12 - <(echo "$known"))
missing=0
for id in $used; do
  site=$(grep -oE "\"id\": \"$id\", \"site\": \"[a-z]+\"" src/data/photos.ts | grep -oE '(downtown|battery)')
  f="public/img/$site/IMG_$id.jpg"
  echo "$f"
  [ -f "$f" ] || { echo "missing: $f" >&2; missing=1; }
done
[ "${1:-}" = "--check" ] && exit $missing || exit 0
