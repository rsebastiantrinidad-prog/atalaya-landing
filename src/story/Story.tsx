// La landing es una sola historia sobre un solo territorio (guion: atalaya-landing-scrollytelling-spec v1.0).
// Escritorio: el texto avanza y el barrio queda fijo al costado (sticky); cada bloque, al cruzar la línea
// de lectura, cambia la etapa del barrio. Móvil: flujo normal, cada bloque con su barrio en su etapa.
// Sin JavaScript se lee todo igual: el texto es HTML y el barrio queda en su primera etapa.

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";

import { DIC, NO_CLIENTES, TOP } from "../data/demo";
import { links } from "../links";
import { Swatch, TerritoryScene, type StoryStage } from "./TerritoryScene";

const WIDE = "(min-width: 900px)";

/** Escritorio (barrio fijo al costado) o móvil (un barrio por bloque). En el servidor se arma el de escritorio. */
function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(WIDE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
}

/** La etapa del bloque que cruza la línea de lectura (mitad de la pantalla). Ida y vuelta, sin trabajo por scroll:
 *  el observador avisa cuando un bloque entra o sale de la franja del medio y ahí se mira cuál la ocupa.
 *  También se mira al cargar, por si el navegador restauró el scroll a mitad de página. */
function useActiveStage(root: RefObject<HTMLElement | null>, enabled: boolean): StoryStage {
  const [stage, setStage] = useState<StoryStage>("known");
  useEffect(() => {
    const el = root.current;
    if (!enabled || !el || typeof IntersectionObserver === "undefined") return;
    const blocks = [...el.querySelectorAll<HTMLElement>("[data-stage-block]")];
    const pick = () => {
      const line = window.innerHeight / 2;
      let best: HTMLElement | null = null, bestD = Infinity;
      for (const b of blocks) {
        const r = b.getBoundingClientRect();
        const d = r.top <= line && r.bottom >= line ? 0 : Math.min(Math.abs(r.top - line), Math.abs(r.bottom - line));
        if (d < bestD) { bestD = d; best = b; }
      }
      if (best) setStage(best.dataset.stageBlock as StoryStage);
    };
    const io = new IntersectionObserver(pick, { rootMargin: "-45% 0px -45% 0px" });
    blocks.forEach((b) => io.observe(b));
    pick();
    window.addEventListener("load", pick);
    window.addEventListener("pageshow", pick);
    return () => {
      io.disconnect();
      window.removeEventListener("load", pick);
      window.removeEventListener("pageshow", pick);
    };
  }, [root, enabled]);
  return stage;
}

function Beat({ id, stage, title, children, scene }: { id?: string; stage: StoryStage; title: string; children: ReactNode; scene: boolean }) {
  const hid = `beat-${stage}`;
  return (
    <section className={`beat beat--${stage}`} id={id} data-stage-block={stage} aria-labelledby={hid}>
      <h2 id={hid}>{title}</h2>
      {children}
      {scene && <div className="beat-scene"><TerritoryScene stage={stage} lod="far" /></div>}
    </section>
  );
}

// Ejemplos de la demo (comercios inventados).
const CARTERA = [DIC.find((d) => d.st === "cli")!, DIC.filter((d) => d.st === "cli")[7], DIC.find((d) => d.st === "in")!];
const ACCIONES = [
  { tag: "Contactar", k: "prio" as const, name: TOP[0].name, why: "Primero en la lista de prioridades" },
  { tag: "Nuevo comercio identificado", k: "alta" as const, name: NO_CLIENTES.find((d) => d.alta)!.name, why: "Apareció en Google Maps desde el último relevamiento" },
  { tag: "Revisar cliente sin compras", k: "in" as const, name: DIC.filter((d) => d.st === "in")[1].name, why: "Sin compras hace más de 60 días" },
];
const IDENTIFICADOS = DIC.filter((d) => !d.baja).length;          // 121
const CLIENTES_EN_MAPA = DIC.filter((d) => d.st !== "no").length; // 45

export function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const wide = useWide();
  const active = useActiveStage(ref, wide);
  const L = links("home");
  return (
    <div className="story wrap" ref={ref}>
      <section className="beat beat--hero" id="inicio" data-stage-block="known" aria-labelledby="hero-title">
        <span className="eyebrow">Para distribuidoras</span>
        <h1 id="hero-title">Cada comercio de tu zona, a la vista</h1>
        <p className="lead">Atalaya ayuda a las distribuidoras mayoristas a conocer su mercado, encontrar nuevos clientes y organizar las oportunidades de su equipo comercial.</p>
        <div className="ctas">
          <a className="btn btn--primary" href={L.how}>Cómo funciona</a>
          <a className="btn btn--secondary" href={L.demo}>Ver demo</a>
        </div>
      </section>

      {/* el barrio: fijo al costado en escritorio; en móvil, debajo de la portada */}
      <div className="story-visual">
        <div className="story-sticky">
          <TerritoryScene stage={wide ? active : "known"} lod={wide ? "mid" : "far"} />
        </div>
      </div>

      <Beat id="como-funciona" stage="gap" title="El mercado no termina en la lista de clientes." scene={!wide}>
        <p>En una misma zona hay comercios que ya compran, otros que nunca fueron contactados y clientes que dejaron de comprar.</p>
        <div className="story-card">
          <p className="story-card-h">Tu cartera</p>
          <ul className="mini-list">
            {CARTERA.map((d) => (
              <li key={d.id}><Swatch k={d.st === "in" ? "in" : "known"} /><b>{d.name}</b><span>{d.st === "in" ? "Sin compras hace más de 60 días" : "Te compra"}</span></li>
            ))}
          </ul>
          <p className="story-card-foot">…y el resto de tu lista.</p>
        </div>
      </Beat>

      <Beat stage="discovery" title="¿Cuántos comercios todavía no te compran?" scene={!wide}>
        <p>Atalaya cruza la lista de clientes con los comercios del rubro identificados en la zona. Así aparecen nuevas oportunidades y clientes que requieren atención.</p>
        <div className="story-card metric">
          <p className="metric-main"><b>{NO_CLIENTES.length}</b><span><Swatch k="opp" />comercios fuera de tu cartera</span></p>
          <p className="metric-sub"><span><b>{IDENTIFICADOS}</b> comercios identificados</span><span><b>{CLIENTES_EN_MAPA}</b> clientes identificados en el mapa</span></p>
          <p className="story-card-foot">Ejemplo ilustrativo. Los resultados dependen de la cobertura de las fuentes y de la información comercial disponible.</p>
        </div>
      </Beat>

      <Beat stage="action" title="Cada oportunidad, con un próximo paso." scene={!wide}>
        <p>Las oportunidades se ordenan por zona, prioridad y responsable comercial. El equipo sabe a quién contactar y qué seguimientos tiene pendientes.</p>
        <ul className="story-card actions" aria-label="Próximos pasos de ejemplo">
          {ACCIONES.map((a) => (
            <li key={a.tag}><Swatch k={a.k} /><span><span className="action-tag">{a.tag}</span><b>{a.name}</b><span className="action-why">{a.why}</span></span></li>
          ))}
        </ul>
      </Beat>

      <section className="beat beat--resolved" data-stage-block="resolved" aria-labelledby="beat-resolved">
        <h2 id="beat-resolved">El territorio es el mismo. La manera de verlo, no.</h2>
        <p>Más claridad sobre el mercado y nuevas oportunidades para trabajar con el equipo comercial.</p>
      </section>

      <section className="beat beat--close" id="empezar" data-stage-block="resolved" aria-labelledby="close-title">
        <div className="close-box">
          <h2 id="close-title">¿Cuántos comercios de tu zona todavía no te compran?</h2>
          <p>Elegimos una zona y un rubro, cruzamos tu cartera con los comercios identificados y te mostramos el resultado.</p>
          <div className="close-act">
            <div className="ctas">
              <a className="btn btn--primary" href={L.contact}>Quiero conocer mi zona</a>
              <a className="btn btn--secondary" href={L.demo}>Ver la demo</a>
            </div>
            <ul className="trust">
              <li>Sin instalar nada para el primer relevamiento.</li>
              <li>Tu cartera se usa solo con tu autorización y para el análisis acordado.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
