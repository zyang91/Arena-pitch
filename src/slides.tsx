import type { CSSProperties, ReactNode } from "react";
import { R, useStep, type SlideDef } from "./deck";
import { MapText, MetroMap, RouteMap } from "./maps";
import { PHOTOS, photo } from "./data/photos";
import { thumb, useLightbox } from "./lightbox";

// The pitch: ~11 minutes. The speaking script is docs/script.md; keep the two in step.
// Photos are referred to by their camera number (IMG_xxxx); see src/data/photos.ts.

// ------------------------------------------------------------------ building blocks

type Site = "dt" | "bt";
const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/** A site photo, absolutely placed. Caption shows the time it was taken. Click: full screen. */
function Ph({ id, x, y, w, h, cap, tag, num, pos, flat, children, style, noTime, small }: {
  id: string; x?: number; y?: number; w?: number; h?: number; cap?: ReactNode; tag?: [Site, string];
  num?: [Site, string]; pos?: string; flat?: boolean; children?: ReactNode; style?: CSSProperties; noTime?: boolean;
  small?: boolean;
}) {
  const p = photo(id);
  const open = useLightbox();
  const place: CSSProperties = x === undefined ? {} : { left: x, top: y, width: w, height: h };
  return (
    <figure className={`ph zoomable ${flat ? "flat" : ""}`} style={{ ...place, ...style }} onClick={() => open(id)}>
      <img src={small ? thumb(id) : p.src} alt={typeof cap === "string" ? cap : ""} style={pos ? { objectPosition: pos } : undefined} />
      {tag && <span className={`tag ${tag[0]}`}>{tag[1]}</span>}
      {num && <span className={`num ${num[0]}`}>{num[1]}</span>}
      {(cap || !noTime) && (
        <figcaption>{!noTime && <span className="t">{clock(p.time)}</span>}{cap && <span>{cap}</span>}</figcaption>
      )}
      {children}
    </figure>
  );
}

function Stat({ n, children, color }: { n: ReactNode; children: ReactNode; color?: string }) {
  return (
    <div className="stat">
      <span className="n" style={color ? { color } : undefined}>{n}</span>
      <span className="l">{children}</span>
    </div>
  );
}

/** Six photos, one per observation lens. Same lenses, same order, on both sites. */
const LENSES = ["Street wall", "Walking", "People", "Edges & gaps", "Parking", "Arrival"] as const;
function LensGrid({ site, items }: { site: Site; items: [string, string, string?][] }) {
  return (
    <div className="lens-grid" style={{ left: 72, top: 196, width: 1456, height: 620 }}>
      {items.map(([id, text, pos], i) => (
        <R key={id} at={i < 3 ? 0 : 1} style={{ position: "relative" }}>
          <Ph id={id} flat pos={pos} noTime style={{ position: "absolute", inset: 0 }}>
            <div className="lens-cap">
              <b style={{ color: site === "dt" ? "#ffb08f" : "#8ff0e9" }}>{String(i + 1).padStart(2, "0")} · {LENSES[i]}</b>
              <span>{text}</span>
              <span className="t">{clock(photo(id).time)}</span>
            </div>
          </Ph>
        </R>
      ))}
    </div>
  );
}

function SideHead({ site, children }: { site: Site; children: ReactNode }) {
  return <div className={`side-h ${site}-c`}>{children}</div>;
}

const ROWS = [
  ["Logic", "Venues first, district added later", "Ballpark and district planned as one", 0],
  ["Developer", "Private developer (CIM) + Hawks owner", "The team builds and runs it", 0],
  ["Access", "MARTA: reachable by transit", "Mostly by car", 1],
  ["Urban fabric", "Tied to downtown, but with breaks", "A self-contained island", 1],
  ["Parking", "Surface lots in plain sight", "Uniform decks behind the street wall", 1],
  ["No-game day", "Very quiet, almost no one (out of season)", "Busy, crowded (post-season)", 2],
  ["Feeling", "Bulldozed, monumental", "Walkable, diverse, gentrified, safe", 3],
] as const;

function CmpTable() {
  const s = useStep();
  return (
    <table className="cmp">
      <thead>
        <tr><th /><th className="dt">Downtown (SFA + MBS)</th><th className="bt">The Battery</th></tr>
      </thead>
      <tbody>
        {ROWS.map(([k, a, b, at]) => (
          <tr key={k} className={`reveal ${s >= at ? "in" : ""} ${k === "Feeling" ? "feel" : ""}`}>
            <th>{k}</th><td>{a}</td><td>{b}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Every photo from one stretch of a visit as a contact sheet. Click one for full screen + its map spot. */
function Gallery({ ids, cols, rows }: { ids: string[]; cols: number; rows: number }) {
  const open = useLightbox();
  return (
    <div className="gallery" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
      {ids.map((id) => (
        <button key={id} className="g-cell" onClick={() => open(id)} aria-label={`Open photo IMG_${id}`}>
          <img src={thumb(id)} alt="" loading="lazy" />
          <span>{clock(photo(id).time)}</span>
        </button>
      ))}
    </div>
  );
}
const idsBetween = (site: "downtown" | "battery", from = "00:00", to = "99:99") =>
  PHOTOS.filter((p) => p.site === site && p.time >= from && p.time <= to).map((p) => p.id);

const DOWNTOWN = "Downtown";
const BATTERY = "The Battery";
const HOOK = "Why";
const CMP = "Compare";
const SO = "So what";
const GAL = "Gallery";

// ------------------------------------------------------------------ slides

export const slides: SlideDef[] = [
  // ------------------------------------------------------------ 1 · title + hook (0:30)
  {
    id: "title", part: HOOK, title: "Title", bleed: true,
    render: () => (
      <>
        <div className="diptych">
          <Ph id="9989" flat noTime pos="50% 60%">
            <div className="side-label"><span className="bar" style={{ background: "var(--dt)" }} /><br />Fri 2 Oct · 1:35 pm<b>Downtown</b></div>
          </Ph>
          <Ph id="0102" flat noTime pos="50% 62%">
            <div className="side-label"><span className="bar" style={{ background: "var(--bt)" }} /><br />Fri 2 Oct · 6:43 pm<b>The Battery</b></div>
          </Ph>
        </div>
        <div className="title-band">
          <p className="kicker">Sports-anchored districts in Atlanta · a site visit</p>
          <h1 style={{ maxWidth: 1250 }}>Two Ways to Build a District Around a Venue</h1>
          <p className="by">Zhanchao Yang · December 1, 2026</p>
        </div>
      </>
    ),
  },

  // ------------------------------------------------------------ 2 · why (1:00)
  {
    id: "why", part: HOOK, title: "Why this matters", steps: 2,
    render: () => (
      <>
        <div style={{ width: 760 }}>
          <p className="kicker">The question</p>
          <h2>Does a venue district come alive when there is no game?</h2>
          <p className="lede">Cities build arenas to pull development in around them: the <b>entertainment-district</b> model. Game nights are easy. The other 300 nights are the test.</p>
          <R at={1} className="method mt-l">
            <h3 style={{ fontSize: 26, marginBottom: 12 }}>How I looked</h3>
            <ul className="lens-list">
              <li>Both sites, same Friday</li>
              <li>111 photos, GPS-stamped</li>
              <li>Six lenses on both sides</li>
              <li>Observation + feeling</li>
            </ul>
          </R>
          <R at={2} className="caveat mt-m">
            Not a causal claim. Downtown was midday and out of season; The Battery was late afternoon into evening, post-season. Read the contrast as a feeling, then test it.
          </R>
        </div>
        <Ph id="9996" x={900} y={100} w={628} h={380} tag={["dt", "Downtown"]} cap="Surface lot between the two venues" />
        <Ph id="0032" x={980} y={430} w={548} h={392} pos="50% 70%" tag={["bt", "The Battery"]} cap="The lawn, no game that night" />
      </>
    ),
  },

  // ------------------------------------------------------------ 3 · metro map (1:00)
  {
    id: "map", part: HOOK, title: "Metro map", steps: 2,
    render: () => (
      <>
        <div className="map-frame" style={{ left: 72, top: 86, width: 760, height: 736 }}>
          <MetroMap w={760} h={736} />
          <span className="osm">Base © OpenStreetMap contributors · Rail: MARTA GTFS (Aug 2026)</span>
        </div>
        <div style={{ position: "absolute", left: 890, top: 96, width: 640 }}>
          <p className="kicker">Metro scale</p>
          <h2>Ten miles apart, and a world apart in how you get there</h2>
          <div className="col mt-m" style={{ gap: 30 }}>
            <div>
              <SideHead site="dt">Downtown · the Gulch</SideHead>
              <p className="body mt-s">State Farm Arena and Mercedes-Benz Stadium sit on top of MARTA, where the north–south and east–west lines meet.</p>
            </div>
            <R at={1}>
              <p className="body"><b>MARTA rail, from MARTA's official GTFS feed.</b> All four lines meet Downtown; SEC District station sits between the arena and the stadium.</p>
            </R>
            <R at={2}>
              <SideHead site="bt">The Battery · Cumberland, Cobb County</SideHead>
              <p className="body mt-s">At the I-75 × I-285 interchange. <mark>No rail line reaches it:</mark> the nearest station, Buckhead, is 6.5 miles away in a straight line.</p>
            </R>
          </div>
        </div>
      </>
    ),
  },

  // ------------------------------------------------------------ 4 · background: Downtown (1:30)
  {
    id: "bg-dt", part: DOWNTOWN, title: "Background: Downtown", steps: 2,
    render: () => (
      <>
        <div style={{ width: 720 }}>
          <p className="kicker dt">Background · Downtown</p>
          <h2>The venues came first. The district is being added now.</h2>
          <div className="timeline">
            <div className="tk"><div className="y">1999</div><div className="d">Arena opens (now State Farm Arena)</div></div>
            <div className="tk"><div className="y">2017</div><div className="d">Mercedes-Benz Stadium opens</div></div>
            <div className="tk hot"><div className="y">2020s</div><div className="d">Centennial Yards fills in the Gulch</div></div>
          </div>
          <R at={1} className="stats mt-l" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
            <Stat n="$5B" color="var(--dt)">to rebuild the Gulch: rail lines and parking</Stat>
            <Stat n="50 ac">led by CIM Group and Hawks owner Tony Ressler</Stat>
            <Stat n="8 ac">entertainment core: Cosm, a ~5,300-seat Live Nation hall, a 14-storey hotel, shops, a plaza</Stat>
          </R>
          <R at={2} className="mt-l">
            <h3 className="dt-c">Key point: venue first, district after, and still under construction.</h3>
          </R>
          <p className="src mt-auto" style={{ position: "absolute", bottom: 70 }}>AJC (Dec 2025); CoStar; CRE Daily</p>
        </div>
        <Ph id="9993" x={850} y={86} w={678} h={460} pos="40% 60%" cap="Centennial Yards: Cosm, new and open" />
        <R at={2}><Ph id="9994" x={850} y={566} w={678} h={256} pos="50% 70%" cap="Cones, barriers, the stadium beyond" /></R>
      </>
    ),
  },

  // ------------------------------------------------------------ 5 · background: Battery (1:30)
  {
    id: "bg-bt", part: BATTERY, title: "Background: The Battery", steps: 2,
    render: () => (
      <>
        <Ph id="0034" x={72} y={86} w={560} h={736} pos="50% 60%" cap="Ballpark, offices and the lawn, one design" />
        <div style={{ position: "absolute", left: 690, top: 96, width: 838 }}>
          <p className="kicker bt">Background · The Battery</p>
          <h2>Ballpark and district, planned and run as one</h2>
          <div className="stats mt-m" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
            <Stat n="2017" color="var(--bt)">opened with Truist Park</Stat>
            <Stat n="$672M">total project cost</Stat>
            <Stat n="$300M">of it public money from Cobb County</Stat>
          </div>
          <R at={1} className="row mt-l" style={{ gap: 20 }}>
            <div className="voice pro grow">
              <div className="who">Cobb County</div>
              <p>Since 2022, Battery property taxes exceed what the general fund puts toward the debt.</p>
            </div>
            <div className="voice con grow">
              <div className="who">J.C. Bradbury, KSU economist</div>
              <p>The county nets only about <b>$3M</b> more in taxes; the ballpark loses about <b>$15M a year</b>.</p>
            </div>
          </R>
          <R at={2} className="mt-m">
            <p className="body"><b className="dt-c">2026:</b> the Braves, who had said the surrounding development was all private money, asked for <b>$200M in tax breaks</b>.</p>
          </R>
        </div>
        <p className="src" style={{ position: "absolute", left: 690, bottom: 70 }}>Cobb County annual update; Bradbury (2022); Denver Gazette; Front Office Sports</p>
      </>
    ),
  },

  // ------------------------------------------------------------ 6 · site visit: Downtown walk (0:45)
  {
    id: "walk-dt", part: DOWNTOWN, title: "Site visit: Downtown", steps: 2,
    render: () => (
      <>
        <div className="map-frame" style={{ left: 72, top: 86, width: 640, height: 736 }}>
          <RouteMap site="downtown" w={640} h={736}
            marks={[{ id: "9982", n: "1" }, { id: "9984", n: "2" }, { id: "9989", n: "3" }, { id: "9996", n: "4" }, { id: "0005", n: "5" }]}
            extra={<>
              <MapText site="downtown" lat={33.7586} lon={-84.3960}>State Farm Arena</MapText>
              <MapText site="downtown" lat={33.7553} lon={-84.4003} anchor="start">← Mercedes-Benz Stadium</MapText>
              <MapText site="downtown" lat={33.7541} lon={-84.3942} anchor="end" cls="hot">Centennial Yards ↘</MapText>
              <MapText site="downtown" lat={33.7533} lon={-84.3942} anchor="end" cls="road">(the Gulch)</MapText>
            </>} />
          <span className="osm">© OpenStreetMap contributors · dots = my photos</span>
        </div>
        <Ph id="9984" x={740} y={86} w={788} h={736} pos="60% 50%" noTime>
          <div className="vibe-scrim" />
          <div className="vibe" style={{ left: 48, top: 60 }}>
            <R at={0}><span>Monumental.</span></R>
            <R at={1}><span>Quiet.</span></R>
            <R at={2}><span style={{ color: "#ffb08f" }}>Bulldozed.</span></R>
          </div>
          <div style={{ position: "absolute", left: 50, bottom: 40, color: "#fff", font: "500 18px/1.4 var(--f-mono)", textShadow: "0 1px 8px rgba(0,0,0,.6)" }}>
            Fri 2 Oct · 1:33–1:40 pm · 23 photos<br />Out of season. Almost no one on foot.
          </div>
        </Ph>
      </>
    ),
  },

  // ------------------------------------------------------------ 7 · Downtown through six lenses (1:00)
  {
    id: "lens-dt", part: DOWNTOWN, title: "Downtown, six lenses", steps: 1,
    render: () => (
      <>
        <p className="kicker dt">Site visit · Downtown · six lenses</p>
        <h2>Big, clean, connected by rail, and empty</h2>
        <LensGrid site="dt" items={[
          ["0002", "Blank precast walls; doors only at the gates"],
          ["9984", "Wide, continuous, bollarded walkways"],
          ["0005", "Two people in the MARTA concourse"],
          ["9989", "Centennial Yards: built, open, not yet lived in", "50% 70%"],
          ["9996", "A surface lot between arena and stadium", "50% 60%"],
          ["0004", "MARTA escalators rise straight to the arena"],
        ]} />
      </>
    ),
  },

  // ------------------------------------------------------------ 8 · site visit: Battery walk (0:45)
  {
    id: "walk-bt", part: BATTERY, title: "Site visit: The Battery", steps: 2,
    render: () => (
      <>
        <div className="map-frame" style={{ left: 72, top: 86, width: 640, height: 736 }}>
          <RouteMap site="battery" w={640} h={736}
            marks={[{ id: "0021", n: "1" }, { id: "0032", n: "2" }, { id: "0037", n: "3" }, { id: "0046", n: "4" }, { id: "0075", n: "5" }, { id: "0102", n: "6" }]}
            extra={<>
              <MapText site="battery" lat={33.8916} lon={-84.4668} anchor="end">Truist Park</MapText>
              <MapText site="battery" lat={33.8866} lon={-84.4732} cls="road hot" anchor="end">Cobb Pkwy →</MapText>
            </>} />
          <span className="osm">© OpenStreetMap contributors · dots = my photos</span>
        </div>
        <Ph id="0098" x={740} y={86} w={788} h={736} pos="50% 65%" noTime>
          <div className="vibe-scrim" />
          <div className="vibe" style={{ left: 48, top: 60 }}>
            <R at={0}><span>Curated.</span></R>
            <R at={1}><span>Safe.</span></R>
            <R at={2}><span style={{ color: "#8ff0e9" }}>Comfortable.</span></R>
          </div>
          <div style={{ position: "absolute", left: 50, bottom: 40, color: "#fff", font: "500 18px/1.4 var(--f-mono)", textShadow: "0 1px 8px rgba(0,0,0,.6)" }}>
            Fri 2 Oct · 5:03–6:45 pm · 88 photos<br />Post-season, no game. Families, dogs, diners.
          </div>
        </Ph>
      </>
    ),
  },

  // ------------------------------------------------------------ 9 · Battery through six lenses (1:00)
  {
    id: "lens-bt", part: BATTERY, title: "The Battery, six lenses", steps: 1,
    render: () => (
      <>
        <p className="kicker bt">Site visit · The Battery · same six lenses</p>
        <h2>A neighborhood, designed in one piece</h2>
        <LensGrid site="bt" items={[
          ["0023", "Shops at grade, apartments above", "50% 60%"],
          ["0046", "Tree-lined promenade, benches, bollards"],
          ["0032", "Families on the lawn on a no-game Friday", "50% 65%"],
          ["0037", "“No alcohol beyond this point”: the district has a door", "50% 55%"],
          ["0021", "Garages tucked behind the street wall", "50% 40%"],
          ["0018", "Arriving by car, off the interchange", "50% 60%"],
        ]} />
      </>
    ),
  },

  // ------------------------------------------------------------ 10 · inside vs. the edge (1:00)
  {
    id: "edge", part: BATTERY, title: "Walkable inside, eight lanes outside", steps: 2,
    render: () => (
      <>
        <p className="kicker bt">The strongest feeling of the visit</p>
        <h2>Walkable inside. Eight lanes outside.</h2>
        <div className="pair-head" style={{ position: "absolute", left: 72, top: 214, width: 1456 }}>
          <SideHead site="bt">Inside the district</SideHead>
          <R at={1}><SideHead site="dt">A few minutes' walk out, along Cobb Parkway</SideHead></R>
        </div>
        <Ph id="0046" x={72} y={252} w={350} h={570} cap="Promenade" />
        <Ph id="0042" x={438} y={252} w={350} h={570} pos="40% 50%" cap="Fountain plaza" />
        <R at={1}>
          <Ph id="0075" x={812} y={252} w={350} h={570} cap="Cobb Parkway" />
          <Ph id="0081" x={1178} y={252} w={350} h={278} cap="Sidewalk under power lines" />
          <Ph id="0089" x={1178} y={544} w={350} h={278} pos="50% 30%" cap="Strip-mall signs" />
        </R>
        <R at={2} style={{ position: "absolute", left: 72, top: 760, width: 716, zIndex: 3 }}>
          <div style={{ background: "var(--paper)", padding: "14px 18px", boxShadow: "var(--shadow)" }}>
            <p className="body" style={{ fontSize: 21 }}>The comfort is real, and it stops at the property line. 5:30 pm among the apartments; 5:32 pm on Cobb Parkway.</p>
          </div>
        </R>
      </>
    ),
  },

  // ------------------------------------------------------------ 11 · outside the island (0:50)
  {
    id: "outside", part: BATTERY, title: "Outside the island", steps: 2,
    render: () => (
      <>
        <div className="map-frame" style={{ left: 72, top: 86, width: 480, height: 736 }}>
          <RouteMap site="battery" w={480} h={736} segment={["0073", "0091"]} view={[330, 330, 560, 860]}
            marks={[{ id: "0073", n: "↘" }, { id: "0091", n: "↗" }]}
            extra={<>
              <MapText site="battery" lat={33.8905} lon={-84.4700} anchor="middle">The Battery</MapText>
              <MapText site="battery" lat={33.8851} lon={-84.4738} cls="road hot" anchor="middle">Cobb Pkwy</MapText>
            </>} />
          <span className="osm">© OpenStreetMap contributors · orange = outside</span>
        </div>
        <div style={{ position: "absolute", left: 600, top: 86, width: 928 }}>
          <p className="kicker bt">The Battery · outside the island · <span className="dt-c">5:31 → 5:37 pm</span></p>
          <h2 style={{ marginBottom: 0 }}>Six minutes off the island</h2>
        </div>
        {([
          ["0076", "Eight lanes, trucks, no crossing in sight", 0],
          ["0080", "A fence between sidewalk and traffic", 0],
          ["0083", "Red curb, turn lanes, no shade", 0],
          ["0084", "Sidewalk squeezed by a hedge", 1],
          ["0087", "Power lines, a drive-thru, no one walking", 1],
          ["0088", "Fast food set back behind its lot", 1],
          ["0090", "KFC across the parkway", 2],
          ["0085", "An auto shop and its parking", 2],
          ["0091", "A hotel, back toward the district", 2],
        ] as const).map(([id, cap, at], i) => (
          <R key={id} at={at}>
            <Ph id={id} x={600 + (i % 3) * 314} y={196 + Math.floor(i / 3) * 212} w={300} h={200} cap={cap} pos="50% 62%" />
          </R>
        ))}
      </>
    ),
  },

  // ------------------------------------------------------------ 11 · parking (0:40)
  {
    id: "parking", part: CMP, title: "Parking", steps: 1,
    render: () => (
      <>
        <p className="kicker">Head to head · parking</p>
        <h2>Surface lots you see vs. garages you don't</h2>
        <div className="pair-head" style={{ position: "absolute", left: 72, top: 214, width: 1456 }}>
          <SideHead site="dt">Downtown</SideHead>
          <SideHead site="bt">The Battery</SideHead>
        </div>
        <Ph id="9996" x={72} y={252} w={708} h={300} pos="50% 65%" cap="Open lot facing the stadium" />
        <Ph id="9999" x={72} y={566} w={708} h={256} pos="50% 70%" cap="More asphalt, light poles, no one" />
        <R at={1}>
          <Ph id="0021" x={820} y={252} w={340} h={570} cap="Valet into a hidden deck" />
          <Ph id="0029" x={1188} y={252} w={340} h={570} pos="40% 50%" cap="Same brick, stairs and signs on every deck" />
        </R>
      </>
    ),
  },

  // ------------------------------------------------------------ 12 · mixed use + entertainment (0:50)
  {
    id: "uses", part: CMP, title: "Mixed use", steps: 2,
    render: () => (
      <>
        <p className="kicker">Head to head · what surrounds the venue</p>
        <h2>One operator, every use: live, work, eat, watch</h2>
        <div style={{ position: "absolute", left: 72, top: 214, width: 380 }}>
          <SideHead site="dt">Downtown, today</SideHead>
          <Ph id="0001" w={380} h={262} style={{ position: "relative", marginTop: 14 }} cap="The arena, and its plaza" />
          <Ph id="9993" w={380} h={262} pos="60% 60%" style={{ position: "relative", marginTop: 14 }} cap="Cosm: the district arriving" />
        </div>
        <div style={{ position: "absolute", left: 500, top: 214, width: 1028 }}>
          <SideHead site="bt">The Battery</SideHead>
        </div>
        {([
          ["0069", "Live", "Apartments over shops", 0],
          ["0032", "Work", "Office tower on the lawn", 0],
          ["0027", "Eat & drink", "Punch Bowl Social, Goldbergs", 1],
          ["0053", "Shows", "A music hall on the main street", 1],
          ["0072", "Screens", "A cinema", 2],
          ["0044", "Play", "Sports bars facing the plaza", 2],
        ] as const).map(([id, k, cap, at], i) => (
          <R key={id} at={at}>
            <Ph id={id} x={500 + (i % 3) * 348} y={252 + Math.floor(i / 3) * 290} w={332} h={276}
              tag={["bt", k]} cap={cap} pos={id === "0032" ? "50% 30%" : undefined} noTime />
          </R>
        ))}
      </>
    ),
  },

  // ------------------------------------------------------------ 13 · wayfinding (0:35)
  {
    id: "wayfinding", part: CMP, title: "Wayfinding", steps: 1,
    render: () => (
      <>
        <p className="kicker">Head to head · wayfinding</p>
        <h2>One static sign vs. a branded system</h2>
        <div className="pair-head" style={{ position: "absolute", left: 72, top: 214, width: 1456 }}>
          <SideHead site="dt">Downtown</SideHead>
          <SideHead site="bt">The Battery</SideHead>
        </div>
        <Ph id="9998" x={72} y={252} w={420} h={570} pos="50% 45%" cap="One static district map" />
        <div style={{ position: "absolute", left: 520, top: 262, width: 250 }}>
          <p className="body" style={{ fontSize: 21 }}>A map for the wider tourist district. You still have to find the arena, the station, the lot.</p>
        </div>
        <R at={1}>
          <Ph id="0049" x={820} y={252} w={340} h={570} cap="Digital kiosks with the district map" />
          <Ph id="0048" x={1188} y={252} w={340} h={570} pos="60% 50%" cap="Branded signs, bollards, one look" />
        </R>
      </>
    ),
  },

  // ------------------------------------------------------------ 14 · the table (1:30)
  {
    id: "compare", part: CMP, title: "Head to head", steps: 3,
    render: () => (
      <>
        <p className="kicker">Head to head</p>
        <h2 style={{ marginBottom: 6 }}>Same venue logic, opposite districts</h2>
        <CmpTable />
        <R at={3}>
          {(["9982", "9996", "0005", "0023", "0032", "0098"] as const).map((id, i) => (
            <Ph key={id} id={id} x={72 + i * 246 + (i >= 3 ? 20 : 0)} y={660} w={226} h={162} noTime small
              tag={i < 3 ? ["dt", "DT"] : ["bt", "BT"]} pos={id === "0032" ? "50% 70%" : undefined} />
          ))}
        </R>
      </>
    ),
  },

  // ------------------------------------------------------------ 15 · so what (1:00)
  {
    id: "so-what", part: SO, title: "So what", steps: 2,
    render: () => (
      <>
        <div style={{ width: 880 }}>
          <p className="kicker">So what · for planning</p>
          <h2>Is The Battery's completeness the product of its separation?</h2>
          <p className="lede mt-s">One owner, privately managed public space, a hard edge. That is what makes it feel finished, and what keeps it apart from the city.</p>
          <R at={1} className="mt-l">
            <h3>Downtown is more <i>urban</i>, and harder to give a feeling.</h3>
            <p className="body mt-s">Many owners, transit, real streets. A district that has to grow into an existing city takes longer to feel like a place.</p>
          </R>
          <R at={2} className="method mt-l">
            <h3 style={{ fontSize: 26 }}>Next: test the feeling with data</h3>
            <p className="body mt-s">Foot-traffic data on no-game days. Is the activity <b>imported demand</b> (new visits to the region) or <b>reallocation</b> (visits moved from elsewhere)?</p>
          </R>
        </div>
        <Ph id="0037" x={1010} y={86} w={518} h={736} pos="50% 55%" cap={'"This way to Circle 75 & Lot 9 · No alcohol beyond this point"'} />
      </>
    ),
  },

  // ------------------------------------------------------------ 16 · closing (0:30)
  {
    id: "close", part: SO, title: "Closing", bleed: true, steps: 1,
    render: () => (
      <>
        <div className="diptych" style={{ gridTemplateColumns: "1fr 2fr" }}>
          <Ph id="9996" flat noTime pos="30% 70%" />
          <Ph id="0103" flat noTime pos="50% 60%" />
        </div>
        <div className="title-band">
          <p className="kicker">Takeaway</p>
          <h1 style={{ fontSize: 66, maxWidth: 1300, lineHeight: 1.04 }}>
            The Battery feels complete because it is an island. Downtown feels empty because it is still a city.
          </h1>
          <R at={1}><p className="by" style={{ fontSize: 22 }}>Thank you · Questions?</p></R>
        </div>
      </>
    ),
  },

  // ------------------------------------------------------------ appendix · photo gallery
  {
    id: "gal-dt", part: GAL, title: "Gallery: Downtown",
    render: () => (
      <>
        <p className="kicker dt">Gallery · Downtown · 1:33–1:40 pm · {idsBetween("downtown").length} photos</p>
        <h2 style={{ fontSize: 44 }}>Every photo, in the order I took them. Click to open.</h2>
        <Gallery ids={idsBetween("downtown")} cols={6} rows={4} />
      </>
    ),
  },
  {
    id: "gal-bt1", part: GAL, title: "Gallery: The Battery, inside",
    render: () => (
      <>
        <p className="kicker bt">Gallery · The Battery · 5:03–5:26 pm · inside the district</p>
        <h2 style={{ fontSize: 44 }}>Arriving, the lawn, the promenade, the garages</h2>
        <Gallery ids={idsBetween("battery", "17:00", "17:26")} cols={11} rows={4} />
      </>
    ),
  },
  {
    id: "gal-bt2", part: GAL, title: "Gallery: The Battery, edge and evening",
    render: () => (
      <>
        <p className="kicker bt">Gallery · The Battery · 5:27–6:45 pm · out to Cobb Parkway, back for the evening</p>
        <h2 style={{ fontSize: 44 }}>Off the island, and back for the evening</h2>
        <Gallery ids={idsBetween("battery", "17:27", "23:59")} cols={11} rows={4} />
      </>
    ),
  },
];
