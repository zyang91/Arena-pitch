# Arena-pitch

Two Ways to Build a District Around a Venue: a short pitch comparing Downtown Atlanta's arena district (State Farm Arena, Mercedes-Benz Stadium, Centennial Yards) with The Battery Atlanta, from a site visit on 2 Oct 2026.

```bash
npm install
npm run dev      # http://localhost:8531
npm run build    # static deck in dist/
```

Keys: → / ← (or space) step, Home/End, `t` Day/Night, `f` fullscreen. Slides are linkable as `#/<slide>/<step>`.

- `src/slides.tsx`: 17 slides plus a 3-page photo gallery; click any photo for a full-screen view with its spot on the map (`src/lightbox.tsx`); `docs/script.md`: the speaking script.
- `src/data/photos.ts`: time and GPS of each site photo (from EXIF); the JPGs in `public/img/` are resized with EXIF removed.
- `src/data/basemaps.ts`: map geometry from OpenStreetMap (© OpenStreetMap contributors, ODbL), made by `npm run maps` (`scripts/osm.py`).
- `src/data/marta.ts`: MARTA rail lines and stations from MARTA's official GTFS feed, made by `scripts/marta.py` (download and unzip https://www.itsmarta.com/google_transit_feed/google_transit.zip first).
- Every site photo is committed (the gallery shows them all): full size in `public/img/<site>/`, 480px thumbnails in `public/img/thumb/`; `scripts/used-photos.sh --check` makes sure each has both. CI (`.github/workflows/build.yml`) typechecks, builds, fails if a used photo is missing, and on `main` deploys the deck to GitHub Pages: https://zhanchaoyang.com/Arena-pitch/
