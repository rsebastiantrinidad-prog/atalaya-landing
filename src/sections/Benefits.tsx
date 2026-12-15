import { LayoutGroup, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { BAJAS, BY_ID, COLS, DIC, NO_CLIENTES, TOP, clase, motivos } from "../data/demo";
import { LOT_OF } from "../iso/city";
import { IsoVignette } from "../iso/IsoVignette";
import { Badge, CountUp, Reveal } from "../ui";

const EASE = [0.22, 1, 0.36, 1] as const;

function Row({ tag, title, children, visual, flip }: { tag: string; title: string; children: ReactNode; visual: ReactNode; flip?: boolean }) {
  return (
    <div className={`benefit${flip ? " benefit--flip" : ""}`}>
      <Reveal className="benefit-text">
        <span className="eyebrow">{tag}</span>
        <h3 className="benefit-title">{title}</h3>
        {children}
      </Reveal>
      <Reveal className="benefit-visual" delay={0.1}>{visual}</Reveal>
    </div>
  );
}

function center(id: number): [number, number] {
  const l = LOT_OF.get(id)!;
  return [l.x + l.w / 2, l.y + l.d / 2];
}

function CarteraVisual() {
  const c: [number, number] = [38, 30];
  const ids = DIC.filter((d) => { const [x, y] = center(d.id); return Math.hypot(x - c[0], y - c[1]) < 22; }).map((d) => d.id);
  const cli = DIC.filter((d) => d.st !== "no").length;
  return (
    <IsoVignette center={c} width={30} height={380} pins={ids} pinScale={1.1} title="El barrio con tus clientes en verde y los comercios que todavía no te compran en amarillo">
      <div className="viz-counter">
        <div><i className="dot dot--client" /><b><CountUp value={cli} /></b> te compran</div>
        <div><i className="dot dot--opp" /><b><CountUp value={NO_CLIENTES.length} /></b> todavía no</div>
      </div>
    </IsoVignette>
  );
}

function AltasVisual() {
  const nuevo = DIC.find((d) => d.alta && d.st === "no")!;
  return (
    <IsoVignette center={center(nuevo.id)} width={20} height={340} pins={[nuevo.id]} pinScale={1.25} title="Un comercio nuevo en Google Maps marcado con un anillo punteado">
      <ul className="viz-changes">
        <li><Badge tone="new">Apareció en Google Maps</Badge><span>{nuevo.name}</span></li>
        <li><Badge tone="muted">Ya no figura en Maps</Badge><span>{BAJAS[0].name} · era cliente</span></li>
      </ul>
    </IsoVignette>
  );
}

function PrioridadVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const top = TOP.slice(0, 4);
  return (
    <div className="viz-panel card" ref={ref}>
      <p className="viz-panel-head">A quién visitar primero</p>
      <ol className="viz-rank">
        {top.map((d, i) => (
          <li key={d.id}>
            <span className="rank-n">{i + 1}</span>
            <div className="rank-main">
              <b>{d.name}</b>
              <span className="rank-why">{clase(d)} · {motivos(d)[0]}</span>
              <span className="meter"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: inView ? d.prio / 100 : 0 }} transition={{ duration: 0.9, delay: 0.15 + i * 0.1, ease: EASE }} /></span>
            </div>
            <span className="rank-score">{d.prio}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SeguimientoVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const reduce = useReducedMotion();
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(() => setMoved(true), reduce ? 0 : 900);
    return () => window.clearTimeout(t);
  }, [inView, reduce]);
  const a = BY_ID[TOP[4].id], b = BY_ID[TOP[5].id], c = BY_ID[TOP[7].id];
  const cols = [0, 1, 2];
  const where = (id: number) => (id === a.id ? (moved ? 2 : 1) : id === b.id ? 0 : 1);
  return (
    <div className="viz-panel card" ref={ref}>
      <p className="viz-panel-head">Zona Centro · no clientes</p>
      <LayoutGroup>
        <div className="viz-board">
          {cols.map((ci) => (
            <div key={ci} className="viz-col">
              <span className="viz-col-h">{COLS[ci]}</span>
              {[a, b, c].filter((d) => where(d.id) === ci).map((d) => (
                <motion.div layout key={d.id} className={`viz-card${d.id === a.id && moved ? " viz-card--hot" : ""}`} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
                  <b>{d.name}</b>
                  {d.id === c.id && <span className="late">Sin novedad hace 3 días</span>}
                  {d.id === a.id && moved && <span className="ok">Le interesa entrega en 48 h</span>}
                </motion.div>
              ))}
            </div>
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}

export function Benefits() {
  return (
    <section className="band band--muted" id="fuertes" aria-labelledby="fuertes-title">
      <div className="wrap">
        <Reveal className="section-head">
          <span className="eyebrow">Qué cambia</span>
          <h2 id="fuertes-title">Cuatro cosas que cambian cómo vende tu equipo</h2>
        </Reveal>
        <Row tag="Espacio en blanco" title="Tu cartera contra el mercado real" visual={<CarteraVisual />}>
          <p>Sobre el mapa del rubro, tus clientes de un color y los que todavía no te compran de otro, con el número exacto de cada grupo y, si tu lista trae la fecha de la última compra, los clientes que dejaron de comprar.</p>
        </Row>
        <Row tag="Altas y bajas" title="Enterate primero de lo que se mueve" visual={<AltasVisual />} flip>
          <p>Compara dos relevamientos de tu zona, por ejemplo noviembre contra diciembre, y te dice qué comercio apareció en Google Maps, cuál ya no figura y si alguno era cliente tuyo, antes de que lo descubra la competencia.</p>
        </Row>
        <Row tag="Prioridad con razones" title="A quién visitar primero, y por qué" visual={<PrioridadVisual />}>
          <p>Cada comercio tiene un puntaje de potencial de compra y de facilidad de contacto, con el motivo a la vista, y el primer mensaje listo a partir de lo que elogian sus propios clientes.</p>
        </Row>
        <Row tag="Seguimiento que no olvida" title="Ningún comercio queda colgado" visual={<SeguimientoVisual />} flip>
          <p>Un tablero por lista con columnas propias, notas e historial. Avisa cuando un prospecto lleva 48 horas sin novedad o llega la fecha de volver a contactar.</p>
        </Row>
      </div>
    </section>
  );
}
