// El territorio del relato: el mismo barrio, la misma torre y la misma cámara en todas las etapas.
// Lo único que cambia son las capas informativas (marcadores, zona, leyenda), por CSS según `data-stage`.
// No hay zoom, no se mueven edificios y no hay animaciones en bucle.

import { memo, useEffect, useRef } from "react";

import { DIC, TOP, type Comercio } from "../data/demo";
import { BLOCK, LOT_OF, SCENE_H, SCENE_W, STREET, iso, pinAnchor, pts } from "../iso/city";
import { IsoScene } from "../iso/IsoScene";

export type StoryStage = "known" | "gap" | "discovery" | "action" | "resolved";

const LIST: Comercio[] = DIC.filter((c) => !c.baja).sort((a, b) => pinAnchor(a.id)[1] - pinAnchor(b.id)[1]);
/** Los primeros de la lista de prioridades: llevan indicador en la etapa de acción. */
export const PRIO_IDS = new Set(TOP.slice(0, 5).map((c) => c.id));

/** La zona de 2×2 manzanas donde la cartera casi no llega: más no clientes y menos clientes. */
const ZONE = (() => {
  let best = { bi: 0, bj: 0, score: -Infinity };
  for (let bi = 0; bi < 4; bi++) {
    for (let bj = 0; bj < 4; bj++) {
      let score = 0;
      for (const c of LIST) {
        const l = LOT_OF.get(c.id)!;
        if (l.bi < bi || l.bi > bi + 1 || l.bj < bj || l.bj > bj + 1) continue;
        score += c.st === "no" ? 1 : -2;
      }
      if (score > best.score) best = { bi, bj, score };
    }
  }
  const s = BLOCK + STREET, pad = 1.4;
  const x0 = best.bi * s - pad, y0 = best.bj * s - pad, x1 = (best.bi + 1) * s + BLOCK + pad, y1 = (best.bj + 1) * s + BLOCK + pad;
  return pts([iso(x0, y0, 0), iso(x1, y0, 0), iso(x1, y1, 0), iso(x0, y1, 0)]);
})();

function kindOf(c: Comercio) {
  return c.st === "no" ? "no" : c.st;   // cli | in | no
}

/** Marcadores: se dibujan una sola vez; cada etapa muestra u oculta sus formas por CSS. */
const StoryPins = memo(function StoryPins() {
  let opp = 0;
  return (
    <svg className="story-pins" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} aria-hidden="true" focusable="false">
      <polygon className="story-zone" points={ZONE} />
      {LIST.map((c) => {
        const [x, y] = pinAnchor(c.id);
        const kind = kindOf(c);
        const d = kind === "no" ? Math.min(opp++ * 5, 380) : 0;   // los no clientes cambian de a poco
        const cls = `sp sp--${kind}${c.alta ? " sp--alta" : ""}${PRIO_IDS.has(c.id) ? " sp--prio" : ""}`;
        return (
          <g key={c.id} className={cls} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} style={{ ["--d" as string]: `${d}ms` }}>
            <g className="sp-k">
              <circle className="sp-neutral" cy={-4} r={3.4} />
              <circle className="sp-cli" cy={-4} r={4.8} />
              <circle className="sp-in" cy={-4} r={4.1} />
              <path className="sp-opp" d="M0 -10.6 L6 -4 L0 2.6 L-6 -4 Z" />
              <circle className="sp-alta" cy={-4} r={9.5} />
              <g className="sp-prio">
                <rect x={-5.5} y={-23} width={11} height={9.5} rx={3} />
                <path d="M-2.6 -17 L0 -19.8 L2.6 -17" />
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
});

type LegendKey = "known" | "out" | "cli" | "opp" | "prio" | "alta" | "in" | "zone";
const LEGEND: Record<StoryStage, LegendKey[]> = {
  known: ["known", "out"],
  gap: ["known", "out", "zone"],
  discovery: ["cli", "opp"],
  action: ["cli", "opp", "prio", "alta", "in"],
  resolved: ["cli", "opp", "prio", "in"],
};
const LEGEND_LABEL: Record<LegendKey, string> = {
  known: "En tu cartera",
  out: "Otros comercios de la zona",
  zone: "Zona que tu cartera casi no cubre",
  cli: "Te compra",
  opp: "Todavía no te compra",
  prio: "Prioridad",
  alta: "Nuevo en Google Maps",
  in: "Sin compras hace más de 60 días",
};

/** Muestra del símbolo de cada estado (forma y color, no solo color). */
export function Swatch({ k }: { k: LegendKey }) {
  return (
    <svg className={`sw sw--${k}`} width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true">
      {(k === "known" || k === "cli") && <circle r={6} className="sw-cli" />}
      {k === "out" && <circle r={4.4} className="sw-neutral" />}
      {k === "opp" && <path d="M0 -7 L7 0 L0 7 L-7 0 Z" className="sw-opp" />}
      {k === "in" && <circle r={5} className="sw-in" />}
      {k === "alta" && <><path d="M0 -4.4 L4.4 0 L0 4.4 L-4.4 0 Z" className="sw-opp" /><circle r={9} className="sw-alta" /></>}
      {k === "prio" && <g className="sw-prio"><rect x={-7} y={-6.5} width={14} height={13} rx={4} /><path d="M-3.4 1.6 L0 -2 L3.4 1.6" /></g>}
      {k === "zone" && <rect x={-8} y={-6} width={16} height={12} rx={2} className="sw-zone" />}
    </svg>
  );
}

export function TerritoryScene({ stage, lod = "mid", caption = true }: { stage: StoryStage; lod?: "far" | "mid"; caption?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  // los marcadores mantienen su tamaño en pantalla aunque el barrio se achique
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const set = () => { if (el.clientWidth) el.style.setProperty("--pin-k", (SCENE_W / el.clientWidth).toFixed(3)); };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <figure className="territory-fig">
      <div ref={ref} className="territory" data-stage={stage} data-lod={lod}>
        <IsoScene still />
        <StoryPins />
      </div>
      {caption && (
        <figcaption className="territory-cap">
          <ul className="legend" aria-label="Referencias del mapa">
            {LEGEND[stage].map((k) => <li key={k}><Swatch k={k} />{LEGEND_LABEL[k]}</li>)}
          </ul>
          <span className="territory-note">Barrio esquemático con datos inventados.</span>
        </figcaption>
      )}
    </figure>
  );
}
