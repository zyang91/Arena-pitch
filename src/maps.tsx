import type { ReactNode } from "react";
import { battery, downtown, metro, type BaseMap } from "./data/basemaps";
import { PHOTOS, type Photo } from "./data/photos";
import { RAIL, STATIONS } from "./data/marta";
import { useStep } from "./deck";

type XY = [number, number];

/** lat/lon → pixel position on a generated base map (Web Mercator, same as scripts/osm.py). */
export function proj(m: BaseMap, lat: number, lon: number): XY {
  const x = (lon + 180) / 360;
  const r = (lat * Math.PI) / 180;
  const y = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2;
  return [(x - m.x0) * m.k, (y - m.y0) * m.k];
}

const ORDER = ["water", "park", "stadium", "parking", "parking-deck", "bldg",
  "hw-foot", "hw-minor", "hw-secondary", "hw-primary", "hw-link", "hw-major", "rail", "rail-subway"];

/** The OSM layers as SVG paths, cropped to `view` (x, y, w, h in map pixels). */
function Base({ m, view, w, h, className, children, label, skip = [] }: {
  m: BaseMap; view: [number, number, number, number]; w: number; h: number;
  className?: string; children?: ReactNode; label: string; skip?: string[];
}) {
  return (
    <svg className={`map ${className ?? ""}`} width={w} height={h} viewBox={view.join(" ")}
      preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <rect x={view[0]} y={view[1]} width={view[2]} height={view[3]} className="m-land" />
      {ORDER.filter((c) => m.layers[c] && !skip.includes(c)).map((c) => <path key={c} className={`m-${c}`} d={m.layers[c]} />)}
      {children}
    </svg>
  );
}

function Pin({ at, label, sub, cls, dx = 18, dy = 0, anchor = "start", r = 11 }: {
  at: XY; label: string; sub?: string; cls: string; dx?: number; dy?: number; anchor?: "start" | "end" | "middle"; r?: number;
}) {
  return (
    <g className={`pin ${cls}`}>
      <circle cx={at[0]} cy={at[1]} r={r + 9} className="halo" />
      <circle cx={at[0]} cy={at[1]} r={r} />
      <text x={at[0] + dx} y={at[1] + dy} textAnchor={anchor} className="pin-label">{label}</text>
      {sub && <text x={at[0] + dx} y={at[1] + dy + 26} textAnchor={anchor} className="pin-sub">{sub}</text>}
    </g>
  );
}

// ------------------------------------------------------------------ MARTA (official GTFS)

// Shared trunks: the wide line is drawn first and the narrow one on top, so Red/Gold and
// Blue/Green read as two-colour bands where they run together.
const RAIL_STYLE: Record<string, number> = { GOLD: 1, RED: 0.45, BLUE: 1, GREEN: 0.45, ATLSC: 0.35 };
const RAIL_ORDER = ["GOLD", "BLUE", "RED", "GREEN", "ATLSC"];

/** MARTA heavy rail + streetcar from the official GTFS feed, with station dots. */
function Rail({ m, width, dot, show = true }: { m: BaseMap; width: number; dot: number; show?: boolean }) {
  return (
    <g className={`rail reveal-svg ${show ? "in" : ""}`}>
      {RAIL_ORDER.map((name) => {
        const l = RAIL.find((r) => r.name === name);
        if (!l) return null;
        const d = "M" + l.pts.map(([la, lo]) => proj(m, la, lo).map((v) => v.toFixed(1)).join(",")).join("L");
        return <path key={name} d={d} stroke={l.color} strokeWidth={width * RAIL_STYLE[name]} className={`rail-line ${name}`} />;
      })}
      {STATIONS.map((st) => {
        const [x, y] = proj(m, st.lat, st.lon);
        return <circle key={st.name} cx={x} cy={y} r={dot} className="station" />;
      })}
    </g>
  );
}

export const LINE_COLORS = RAIL.filter((r) => r.name !== "ATLSC").map((r) => [r.name, r.color] as const);

// ------------------------------------------------------------------ metro

const DT: XY = proj(metro, 33.7566, -84.3990);   // between State Farm Arena and Mercedes-Benz Stadium
const BT: XY = proj(metro, 33.8899, -84.4686);   // The Battery / Truist Park
const station = (name: string) => {
  const st = STATIONS.find((x) => x.name === name)!;
  return proj(metro, st.lat, st.lon);
};

/** Step 0: the two sites. 1: MARTA rail (official GTFS) lights up. 2: the gap to The Battery. */
export function MetroMap({ w, h }: { w: number; h: number }) {
  const s = useStep();
  const bk = station("Buckhead");
  const sec = station("SEC District");
  const mid: XY = [(DT[0] + BT[0]) / 2, (DT[1] + BT[1]) / 2];
  const midBk: XY = [(bk[0] + BT[0]) / 2, (bk[1] + BT[1]) / 2];
  return (
    <Base m={metro} view={[60, 40, 880, 860]} w={w} h={h} skip={["rail-subway"]}
      label="Metro Atlanta: highways, MARTA rail from the official GTFS feed, and the two districts"
      className={`metro ${s >= 1 ? "rail-on" : ""}`}>
      <Rail m={metro} width={11} dot={4.5} show={s >= 1} />
      <g className={`reveal-svg ${s >= 1 ? "in" : ""}`}>
        <text x={bk[0] + 12} y={bk[1] + 6} className="st-label">Buckhead</text>
        <text x={sec[0] - 10} y={sec[1] + 34} textAnchor="end" className="st-label">SEC District</text>
      </g>
      <g className={`gap reveal-svg ${s >= 2 ? "in" : ""}`}>
        <line x1={DT[0]} y1={DT[1]} x2={BT[0]} y2={BT[1]} />
        <text x={mid[0] - 22} y={mid[1] + 6} textAnchor="end">≈ 10 mi</text>
        <text x={mid[0] - 22} y={mid[1] + 36} textAnchor="end" className="gap-sub">to Downtown</text>
        <line x1={bk[0]} y1={bk[1]} x2={BT[0]} y2={BT[1]} className="to-station" />
        <text x={midBk[0] + 4} y={midBk[1] + 44} textAnchor="middle" className="gap-sub bt-gap">6.5 mi to the</text>
        <text x={midBk[0] + 4} y={midBk[1] + 70} textAnchor="middle" className="gap-sub bt-gap">nearest station</text>
      </g>
      <Pin at={DT} label="Downtown" sub="SFA · MBS · Centennial Yards" cls="dt" dx={20} dy={42} />
      <Pin at={BT} label="The Battery" sub="Truist Park · I-75 × I-285" cls="bt" dx={24} dy={-30} />
      <g className={`legend reveal-svg ${s >= 1 ? "in" : ""}`} transform="translate(640 770)">
        <rect x={-16} y={-34} width={290} height={114} />
        <text x={0} y={-10} className="lg-h">MARTA rail · GTFS</text>
        {LINE_COLORS.map(([n, c], i) => (
          <g key={n} transform={`translate(${(i % 2) * 130} ${20 + Math.floor(i / 2) * 32})`}>
            <line x1={0} y1={0} x2={34} y2={0} stroke={c} strokeWidth={9} />
            <text x={44} y={7}>{n[0] + n.slice(1).toLowerCase()}</text>
          </g>
        ))}
      </g>
    </Base>
  );
}

// ------------------------------------------------------------------ walking routes

export interface Mark { id: string; n: string }

/**
 * A site's base map with the walk traced from photo GPS, in time order.
 * `marks` puts numbered labels on chosen photos; `parking` colours surface lots and decks;
 * `segment` [first, last] photo ids draws that stretch of the walk in bold.
 */
export function RouteMap({ site, w, h, marks = [], parking = false, extra, segment, view: crop }: {
  site: "downtown" | "battery"; w: number; h: number; marks?: Mark[]; parking?: boolean; extra?: ReactNode;
  segment?: [string, string]; view?: [number, number, number, number];
}) {
  const m = site === "downtown" ? downtown : battery;
  const pts = PHOTOS.filter((p) => p.site === site);
  const xy = (p: Photo) => proj(m, p.lat, p.lon);
  const view: [number, number, number, number] = crop ?? (site === "downtown" ? DT_VIEW : BT_VIEW);
  const line = (ps: Photo[]) => "M" + ps.map((p) => xy(p).map((v) => v.toFixed(1)).join(",")).join("L");
  const path = line(pts);
  const seg = segment && pts.slice(pts.findIndex((p) => p.id === segment[0]), pts.findIndex((p) => p.id === segment[1]) + 1);
  return (
    <Base m={m} view={view} w={w} h={h} className={`route ${site} ${parking ? "parking-on" : ""}`}
      skip={site === "downtown" ? ["rail-subway"] : []}
      label={`${site === "downtown" ? "Downtown" : "The Battery"}: walking route traced from photo locations`}>
      {site === "downtown" && <Rail m={m} width={16} dot={12} />}
      {extra}
      <path d={path} className="walk" />
      {seg && <path d={line(seg)} className="walk-seg" />}
      {pts.map((p) => { const [x, y] = xy(p); return <circle key={p.id} cx={x} cy={y} r={site === "downtown" ? 7 : 6} className="shot" />; })}
      {marks.map((k) => {
        const p = pts.find((q) => q.id === k.id);
        if (!p) return null;
        const [x, y] = xy(p);
        return (
          <g key={k.id} className="mark">
            <circle cx={x} cy={y} r={site === "downtown" ? 22 : 19} />
            <text x={x} y={y + 7} textAnchor="middle">{k.n}</text>
          </g>
        );
      })}
    </Base>
  );
}

// Crops (map pixels) chosen to frame the walk plus the venues.
const DT_VIEW: [number, number, number, number] = [370, 200, 590, 680];
const BT_VIEW: [number, number, number, number] = [380, 300, 740, 850];

/** Text placed on a route map at lat/lon. */
export function MapText({ site, lat, lon, children, cls, anchor = "middle" }: {
  site: "downtown" | "battery"; lat: number; lon: number; children: ReactNode; cls?: string; anchor?: "start" | "middle" | "end";
}) {
  const [x, y] = proj(site === "downtown" ? downtown : battery, lat, lon);
  return <text x={x} y={y} textAnchor={anchor} className={`map-text ${cls ?? ""}`}>{children}</text>;
}
