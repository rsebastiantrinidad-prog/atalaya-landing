// El barrio del inicio: se explora con el mouse, con los dedos o con botones, se puede "entrar" en una calle
// y tocar un comercio para ver su ficha. Hay un recorrido guiado para quien prefiere mirar.

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { BY_ID, DIC, ESTADO_LABEL, NO_CLIENTES, TOP, VEND, fmt } from "../data/demo";
import { CountUp, Icon } from "../ui";
import { SCENE_H, SCENE_W, STREETS, comerciosSobre, pinAnchor, streetCenter, type Street } from "./city";
import { IsoPins, IsoScene, pinKind } from "./IsoScene";
import { SHOP_SCALE, STREET_SCALE, lodFor, useCamera } from "./useCamera";

const ALTAS = DIC.filter((d) => d.alta).length;
const PIN_TONE = { cli: "client", in: "muted", no: "opp", nuevo: "new" } as const;
const TOUR_STREET = STREETS[1];

const STREET_PREVIEW = 12;

export function CityExplorer({ onOpenInDemo }: { onOpenInDemo: (id: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [touchActive, setTouchActive] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [wheelHint, setWheelHint] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [street, setStreet] = useState<Street | null>(null);
  const [caption, setCaption] = useState<string | null>(null);
  const [allStreet, setAllStreet] = useState(false);
  const [tourStreet, setTourStreet] = useState<Street | null>(null);
  const tour = useRef(0);   // id del recorrido en curso (0 = ninguno)
  const wheelTimer = useRef<number>(0);

  const onInteract = useCallback(() => { setInteracted(true); tour.current = 0; setCaption(null); setTourStreet(null); }, []);
  const onWheelHint = useCallback(() => {
    setWheelHint(true);
    window.clearTimeout(wheelTimer.current);
    wheelTimer.current = window.setTimeout(() => setWheelHint(false), 1600);
  }, []);
  const worldRef = useRef<HTMLDivElement>(null);
  const cam = useCamera(ref, worldRef, SCENE_W, SCENE_H, { touchActive, onInteract, onWheelHint });
  const { api } = cam;

  // los marcadores mantienen su tamaño en pantalla con cualquier zoom (como en un mapa): de lejos no
  // desaparecen y de cerca no tapan las fachadas
  const setPinK = useCallback((v: number) => {
    const near = lodFor(v) === "near";
    worldRef.current?.style.setProperty("--pin-k", ((near ? 1.05 : 0.62) / v).toFixed(3));
  }, []);
  useMotionValueEvent(cam.s, "change", setPinK);
  useEffect(() => { setPinK(cam.s.get()); }, [cam.s, setPinK, api.fitScale]);

  const pick = useCallback((id: number) => {
    if (cam.wasDrag()) return;
    onInteract();
    setSelected(id);
    const [ax, ay] = pinAnchor(id);
    void api.flyTo(ax, ay + 40, Math.max(cam.s.get(), SHOP_SCALE));
  }, [api, cam, onInteract]);

  const goStreet = useCallback((st: Street) => {
    onInteract();
    setStreet(st);
    setAllStreet(false);
    setSelected(null);
    const [cx, cy] = streetCenter(st);
    void api.flyTo(cx, cy - 30, STREET_SCALE);
  }, [api, onInteract]);

  const overview = useCallback(() => {
    onInteract();
    setTourStreet(null);
    setStreet(null);
    setSelected(null);
    void api.reset();
  }, [api, onInteract]);

  // recorrido guiado: la zona, una calle, un comercio nuevo y el primero para visitar
  const runTour = useCallback(async () => {
    const id = Date.now();
    tour.current = id;
    setInteracted(true);
    setSelected(null);
    const alive = () => tour.current === id;
    const sobre = comerciosSobre(TOUR_STREET).map((i) => BY_ID[i]).filter((c) => !c.baja);
    const nuevo = DIC.find((d) => d.alta && d.st === "no")!;
    const steps: [string, () => Promise<void>, number | null][] = [
      [`Tu zona: ${DIC.length} ferreterías. Verde te compra, amarillo todavía no.`, () => api.reset(), null],
      [`${TOUR_STREET.name}: ${sobre.filter((c) => c.st !== "no").length} te compran y ${sobre.filter((c) => c.st === "no").length} todavía no.`,
        () => { setTourStreet(TOUR_STREET); const [cx, cy] = streetCenter(TOUR_STREET); return api.flyTo(cx, cy - 30, STREET_SCALE, { duration: 1.6 }); }, null],
      [`${nuevo.name} apareció en Google Maps este mes: puede ser un local nuevo.`,
        () => { const [ax, ay] = pinAnchor(nuevo.id); return api.flyTo(ax, ay + 40, SHOP_SCALE, { duration: 1.6 }); }, nuevo.id],
      [`Y ${TOP[0].name} es el primero para visitar: mucho movimiento y fácil de contactar.`,
        () => { const [ax, ay] = pinAnchor(TOP[0].id); return api.flyTo(ax, ay + 40, SHOP_SCALE, { duration: 1.6 }); }, TOP[0].id],
    ];
    for (const [text, go, sel] of steps) {
      if (!alive()) return;
      setTourStreet(null);
      setCaption(text);
      setSelected(sel);
      await go();
      if (!alive()) return;
      await new Promise((r) => setTimeout(r, reduce ? 2600 : 2200));
    }
    if (!alive()) return;
    setCaption(null);
    setTourStreet(null);
    setSelected(null);
    void api.reset();
    tour.current = 0;
  }, [api, reduce]);

  useEffect(() => () => { tour.current = 0; }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement) !== ref.current) return;
    const step = 90;
    const map: Record<string, () => void> = {
      "+": () => api.zoomBy(1.45), "=": () => api.zoomBy(1.45), "-": () => api.zoomBy(1 / 1.45), "0": overview,
      ArrowLeft: () => api.pan(step, 0), ArrowRight: () => api.pan(-step, 0), ArrowUp: () => api.pan(0, step), ArrowDown: () => api.pan(0, -step),
    };
    const fn = map[e.key];
    if (fn) { e.preventDefault(); onInteract(); fn(); }
  };

  // al hacer clic en el barrio, el foco va al mapa sin que el navegador mueva la página
  // (si la página se mueve entre que se aprieta y se suelta, el clic no llega al comercio)
  const onMouseDown = (e: React.MouseEvent) => {
    if ((e.target as Element).closest("[data-no-pan]")) return;
    e.preventDefault();
    ref.current?.focus({ preventScroll: true });
  };

  const sel = selected != null ? BY_ID[selected] : null;
  const streetList = useMemo(() => (street ? comerciosSobre(street).map((i) => BY_ID[i]).filter((c) => !c.baja) : []), [street]);

  return (
    <div className="explorer-wrap">
      <div ref={ref} className="explorer" data-lod={cam.lod} data-touch={touchActive ? "on" : "off"} data-moving={cam.moving ? "true" : "false"}
        tabIndex={0} onKeyDown={onKey} onMouseDown={onMouseDown} role="group" aria-roledescription="mapa ilustrativo"
        aria-label="Barrio de demostración con 121 ferreterías inventadas. Usá los botones o las teclas más, menos, cero y flechas para moverte.">
        <motion.div ref={worldRef} className="explorer-world" style={{ width: SCENE_W, height: SCENE_H }}
          initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
          <IsoScene highlight={street ?? tourStreet} />
          <IsoPins selectedId={selected} onPick={pick} animateIn={!reduce} />
        </motion.div>

        {/* cifras */}
        <div className="explorer-stats" data-no-pan>
          <div className="stat-card stat-card--main">
            <span className="stat-eyebrow"><i className="dot dot--opp" />Oportunidad</span>
            <b className="stat-num"><CountUp value={NO_CLIENTES.length} /></b>
            <span className="stat-text">comercios de la zona todavía no te compran</span>
            <span className="stat-demo">Ejemplo con datos inventados</span>
          </div>
          <div className="stat-card stat-card--small">
            <b className="stat-num-sm"><CountUp value={ALTAS} duration={0.8} /></b>
            <span>nuevos en Google Maps desde el último relevamiento</span>
          </div>
        </div>

        {/* controles */}
        <div className="explorer-controls" data-no-pan>
          <button type="button" className="ctl" onClick={() => { onInteract(); api.zoomBy(1.45); }} aria-label="Acercar"><Icon name="plus" /></button>
          <button type="button" className="ctl" onClick={() => { onInteract(); api.zoomBy(1 / 1.45); }} aria-label="Alejar"><Icon name="minus" /></button>
          <button type="button" className="ctl" onClick={overview} aria-label="Ver toda la zona"><Icon name="expand" /></button>
          <button type="button" className="ctl ctl--touch" aria-pressed={touchActive} onClick={() => setTouchActive((v) => !v)}
            aria-label={touchActive ? "Terminar de explorar" : "Explorar con el dedo"}>
            <Icon name={touchActive ? "check" : "hand"} />
          </button>
        </div>

        <AnimatePresence>
          {!interacted && (
            <motion.div key="hint" className="explorer-hint" data-no-pan initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 1.4 }}>
              <button type="button" className="hint-tour" onClick={runTour}><Icon name="play" size={16} />Ver recorrido</button>
              <span className="hint-text hint-text--pointer">Arrastrá para moverte · Ctrl + rueda para acercar · tocá un comercio</span>
              <span className="hint-text hint-text--touch">Tocá la mano para explorar con el dedo</span>
            </motion.div>
          )}
          {wheelHint && (
            <motion.div key="toast" className="explorer-toast" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Para acercar, usá Ctrl + rueda o los botones
            </motion.div>
          )}
        </AnimatePresence>

        <p className="sr-only" aria-live="polite">{caption ?? ""}</p>
        <AnimatePresence>
          {caption && (
            <motion.div key={caption} className="explorer-caption" data-no-pan initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
              {caption}
              <button type="button" className="caption-close" onClick={overview} aria-label="Cortar el recorrido"><Icon name="close" size={16} /></button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ficha corta del comercio tocado */}
        <AnimatePresence>
          {sel && !caption && (
            <motion.aside key={sel.id} className="mini-ficha" data-no-pan aria-label={`Comercio ${sel.name}`}
              initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
              <button type="button" className="mini-close" onClick={() => setSelected(null)} aria-label="Cerrar ficha"><Icon name="close" size={16} /></button>
              <span className={`badge badge--${PIN_TONE[pinKind(sel)]}`}>{pinKind(sel) === "nuevo" ? "Nuevo en Maps · todavía no te compra" : ESTADO_LABEL[sel.st]}</span>
              <h3>{sel.name}</h3>
              <p className="mini-facts">★ {fmt(sel.rating)} · {sel.rev} reseñas · {VEND[sel.vend].n}, zona {VEND[sel.vend].z}</p>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => onOpenInDemo(sel.id)}>Ver su ficha en la demo<Icon name="arrow" size={16} /></button>
            </motion.aside>
          )}
        </AnimatePresence>

        <div className="explorer-legend" data-no-pan aria-hidden="true">
          <span><i className="dot dot--client" />Te compra</span>
          <span><i className="dot dot--opp" />Todavía no te compra</span>
          <span><i className="dot dot--muted" />Sin compras +60 días</span>
          <span><i className="dot dot--new" />Nuevo en Maps</span>
        </div>
      </div>

      {/* recorrer una calle: también es la forma accesible de llegar a cada comercio */}
      <div className="streets">
        <span className="streets-label">Entrá a una calle:</span>
        <div className="streets-chips" role="group" aria-label="Calles del barrio">
          {STREETS.slice(0, 6).map((st) => (
            <button key={st.id} type="button" className={`chip${street?.id === st.id ? " chip--on" : ""}`}
              aria-pressed={street?.id === st.id} onClick={() => goStreet(st)}>{st.name}</button>
          ))}
          {street && <button type="button" className="chip chip--ghost" onClick={overview}>Ver toda la zona</button>}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {street && (
          <motion.div className="street-panel" key={street.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}>
            <p className="street-title"><b>{street.name}</b> · {streetList.length} ferreterías, {streetList.filter((c) => c.st === "no").length} todavía no te compran</p>
            <ul className="street-list">
              {(allStreet ? streetList : streetList.slice(0, STREET_PREVIEW)).map((c) => (
                <li key={c.id}>
                  <button type="button" className={`street-item${selected === c.id ? " street-item--on" : ""}`} onClick={() => pick(c.id)}>
                    <i className={`dot dot--${PIN_TONE[pinKind(c)]}`} aria-hidden="true" />
                    <span>{c.name}</span>
                    <span className="sr-only">: {pinKind(c) === "nuevo" ? "nuevo en Google Maps" : ESTADO_LABEL[c.st]}</span>
                  </button>
                </li>
              ))}
            </ul>
            {streetList.length > STREET_PREVIEW && (
              <button type="button" className="linkbtn" onClick={() => setAllStreet((v) => !v)} aria-expanded={allStreet}>
                {allStreet ? "Ver menos" : `Ver las ${streetList.length}`}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <p className="explorer-foot">
        <span className="foot-help">Arrastrá para moverte · Ctrl + rueda para acercar · tocá un comercio. </span>
        Barrio ilustrativo con los datos inventados de la demo: no es un mapa real.
      </p>
    </div>
  );
}
