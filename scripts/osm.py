"""Fetch OSM features via Overpass and write projected SVG path data as a TS module."""
import json, math, sys, time, urllib.parse, urllib.request

OUT = sys.argv[1]
EP = "https://overpass-api.de/api/interpreter"

MAPS = {
    # name: bbox (s, w, n, e), pixel width, queries
    "metro": dict(bb=(33.62, -84.62, 33.97, -84.18), W=1000, q="""
      way["highway"~"^(motorway|trunk)$"]({bb});
      way["railway"="subway"]({bb});
      way["natural"="water"]["name"]({bb});
    """),
    "downtown": dict(bb=(33.7515, -84.4050, 33.7612, -84.3885), W=1400, q="""
      way["highway"]({bb});
      way["building"]({bb});
      way["railway"]({bb});
      way["amenity"="parking"]({bb});
      way["leisure"~"^(park|pitch|stadium)$"]({bb});
    """),
    "battery": dict(bb=(33.8830, -84.4790, 33.8945, -84.4635), W=1400, q="""
      way["highway"]({bb});
      way["building"]({bb});
      way["amenity"="parking"]({bb});
      way["leisure"~"^(park|pitch|stadium)$"]({bb});
    """),
}

def merc(lat, lon):
    x = (lon + 180) / 360
    r = math.radians(lat)
    y = (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2
    return x, y

def fetch(q):
    data = urllib.parse.urlencode({"data": q}).encode()
    for attempt in range(4):
        try:
            req = urllib.request.Request(EP, data=data, headers={"User-Agent": "slide-deck-builder/1.0"})
            return json.load(urllib.request.urlopen(req, timeout=180))
        except Exception as e:  # rate limit or timeout: wait and retry
            print("retry", e, file=sys.stderr)
            time.sleep(15 * (attempt + 1))
    raise SystemExit("overpass failed")

def classify(tags):
    if tags.get("building") == "parking": return "parking-deck"
    if "building" in tags: return "bldg"
    if tags.get("amenity") == "parking":
        return "parking-deck" if tags.get("parking") == "multi-storey" else "parking"
    if tags.get("leisure") in ("park", "pitch"): return "park"
    if tags.get("leisure") == "stadium": return "stadium"
    if tags.get("natural") == "water": return "water"
    rw = tags.get("railway")
    if rw: return "rail-subway" if rw == "subway" else "rail"
    hw = tags.get("highway", "")
    if hw in ("motorway", "trunk"): return "hw-major"
    if hw in ("motorway_link", "trunk_link"): return "hw-link"
    if hw in ("primary", "primary_link"): return "hw-primary"
    if hw in ("secondary", "secondary_link", "tertiary", "tertiary_link"): return "hw-secondary"
    if hw in ("residential", "unclassified", "living_street", "service"): return "hw-minor"
    if hw in ("footway", "pedestrian", "path", "steps", "cycleway"): return "hw-foot"
    return None

result = {}
for name, m in MAPS.items():
    s, w, n, e = m["bb"]
    x0, y0 = merc(n, w); x1, y1 = merc(s, e)
    k = m["W"] / (x1 - x0)
    H = round((y1 - y0) * k)
    q = "[out:json][timeout:170];(" + m["q"].replace("{bb}", f"{s},{w},{n},{e}") + ");out geom;"
    js = fetch(q)
    layers = {}
    for el in js["elements"]:
        if el["type"] != "way" or "geometry" not in el: continue
        cls = classify(el.get("tags", {}))
        if not cls: continue
        pts = []
        for p in el["geometry"]:
            x, y = merc(p["lat"], p["lon"])
            pts.append(f"{(x - x0) * k:.1f},{(y - y0) * k:.1f}")
        d = "M" + "L".join(pts)
        if cls in ("bldg", "parking", "parking-deck", "park", "stadium", "water"): d += "Z"
        layers.setdefault(cls, []).append(d)
    result[name] = dict(W=m["W"], H=H, bb=m["bb"], x0=x0, y0=y0, k=k,
                        layers={c: " ".join(v) for c, v in layers.items()})
    print(name, H, {c: len(v) for c, v in layers.items()}, file=sys.stderr)
    time.sleep(5)

with open(OUT, "w") as f:
    f.write("// Generated from OpenStreetMap (© OpenStreetMap contributors, ODbL) by scripts/osm.py.\n")
    f.write("// Web Mercator, scaled so the map is W px wide. Do not edit by hand.\n")
    f.write("export interface BaseMap { W: number; H: number; bb: number[]; x0: number; y0: number; k: number; layers: Record<string, string> }\n")
    for name, v in result.items():
        f.write(f"export const {name}: BaseMap = {json.dumps(v)};\n")
