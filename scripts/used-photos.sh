#!/usr/bin/env bash
# The gallery shows every photo in src/data/photos.ts, so each one needs its full-size JPG
# (public/img/<site>/) and its thumbnail (public/img/thumb/). Prints the paths; with --check,
# fails if any is missing. Make a thumbnail with:
#   magick public/img/<site>/IMG_xxxx.jpg -resize 480x480 -quality 68 -strip public/img/thumb/IMG_xxxx.jpg
set -euo pipefail
cd "$(dirname "$0")/.."
missing=0
while read -r id site; do
  for f in "public/img/$site/IMG_$id.jpg" "public/img/thumb/IMG_$id.jpg"; do
    echo "$f"
    [ -f "$f" ] || { echo "missing: $f" >&2; missing=1; }
  done
done < <(grep -oE '"id": "[0-9]{4}", "site": "[a-z]+"' src/data/photos.ts | sed -E 's/"id": "([0-9]+)", "site": "([a-z]+)"/\1 \2/')
[ "${1:-}" = "--check" ] && exit $missing || exit 0
