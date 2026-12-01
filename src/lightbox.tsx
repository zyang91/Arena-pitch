import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { PHOTOS, photo } from "./data/photos";
import { RouteMap } from "./maps";

/**
 * Click any photo to see it full screen. ←/→ step through that site's photos in the
 * order they were taken; Esc or a click on the backdrop closes. While open, the deck
 * does not see the keys.
 */
const Ctx = createContext<(id: string) => void>(() => undefined);
export const useLightbox = () => useContext(Ctx);

export const thumb = (id: string) => `img/thumb/IMG_${id}.jpg`;

const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const open = useCallback((x: string) => setId(x), []);
  return (
    <Ctx.Provider value={open}>
      {children}
      {id && <Lightbox id={id} setId={setId} />}
    </Ctx.Provider>
  );
}

function Lightbox({ id, setId }: { id: string; setId: (x: string | null) => void }) {
  const p = photo(id);
  const seq = PHOTOS.filter((q) => q.site === p.site);
  const i = seq.findIndex((q) => q.id === id);
  const go = useCallback((d: number) => setId(seq[(i + d + seq.length) % seq.length].id), [i, seq, setId]);

  useEffect(() => {
    // Capture on window runs before the deck's own listener; stop it there.
    const key = (e: KeyboardEvent) => {
      const k = e.key;
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(k)) go(1);
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(k)) go(-1);
      else if (k === "Escape") setId(null);
      else if (k !== "f") return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    addEventListener("keydown", key, { capture: true });
    return () => removeEventListener("keydown", key, { capture: true });
  }, [go, setId]);

  // Preload the neighbours so stepping is instant.
  useEffect(() => {
    for (const d of [-1, 1]) new Image().src = seq[(i + d + seq.length) % seq.length].src;
  }, [i, seq]);

  const site = p.site === "downtown" ? "Downtown" : "The Battery";
  return (
    <div className="lightbox lk-night" role="dialog" aria-modal="true" aria-label={`${site}, ${clock(p.time)}`}
      onClick={(e) => { if (e.target === e.currentTarget) setId(null); }}>
      <img key={p.id} className="lb-img" src={p.src} alt={`${site}, ${clock(p.time)}`} onClick={() => go(1)} />
      <div className="lb-side">
        <div className={`lb-site ${p.site === "downtown" ? "dt" : "bt"}`}>{site}</div>
        <div className="lb-time">Fri 2 Oct 2026 · {clock(p.time)}</div>
        <div className="lb-n">IMG_{p.id} · {i + 1} / {seq.length}</div>
        <div className="lb-map">
          <RouteMap site={p.site} w={300} h={340} marks={[{ id: p.id, n: "" }]} />
        </div>
        <div className="lb-help">← → browse · Esc close</div>
      </div>
      <button className="lb-btn prev" aria-label="Previous photo" onClick={() => go(-1)}>‹</button>
      <button className="lb-btn next" aria-label="Next photo" onClick={() => go(1)}>›</button>
      <button className="lb-btn close" aria-label="Close" onClick={() => setId(null)}>×</button>
    </div>
  );
}
