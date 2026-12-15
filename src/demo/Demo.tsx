import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useRef, useState, type KeyboardEvent } from "react";

import { BAJAS, BY_ID, COLS, DIC, NOT_IN_MAP, THEMES, TOP, VEND, WEB, fmt, type Web } from "../data/demo";
import { useDemo, type Tab } from "../state";
import { Badge, Icon, Reveal } from "../ui";
import { Ficha } from "./Ficha";
import { PlanMap, type PlanMode } from "./PlanMap";

const EASE = [0.22, 1, 0.36, 1] as const;
const TABS: [Tab, string][] = [["terr", "Territorio"], ["visit", "A quién visitar"], ["ab", "Altas y bajas"], ["seg", "Seguimiento"], ["rubro", "El rubro"]];

function VendSelect({ id, value, onChange }: { id: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="field" htmlFor={id}>
      <span>Vendedor</span>
      <select id={id} value={value} onChange={(e) => onChange(+e.target.value)}>
        <option value={-1}>Todos</option>
        {VEND.map((v, i) => <option key={i} value={i}>{v.n} · {v.z}</option>)}
      </select>
    </label>
  );
}

function Territorio({ vend, setVend }: { vend: number; setVend: (v: number) => void }) {
  const { sel, select } = useDemo();
  const [mode, setMode] = useState<PlanMode>("cartera");
  const [open, setOpen] = useState(false);
  const sub = DIC.filter((d) => vend < 0 || d.vend === vend);
  const n = sub.length, c = sub.filter((d) => d.st !== "no").length, i = sub.filter((d) => d.st === "in").length;
  const kpis: [string, number, string][] = [["", n, "comercios en la zona"], ["client", c, "te compran"], ["opp", n - c, "todavía no te compran"], ["muted", i, "dejaron de comprar"]];
  return (
    <>
      <div className="kpis">
        {kpis.map(([tone, v, l]) => (
          <div key={l} className={`kpi${tone ? ` kpi--${tone}` : ""}`}>
            <motion.b key={`${l}-${v}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>{v}</motion.b>
            <span>{l}</span>
          </div>
        ))}
      </div>
      <div className="split">
        <div>
          <div className="cover">
            <p><b>45 de tus 50 clientes</b> aparecen en Google Maps (90%).{" "}
              <button type="button" className="linkbtn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? "Ocultar" : "Ver los 5 que no aparecen"}</button>
            </p>
            <AnimatePresence initial={false}>
              {open && (
                <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}>
                  {NOT_IN_MAP.map((nm) => <li key={nm}>{nm}{nm === BAJAS[0].name ? " · estaba en noviembre, ya no figura" : ""}</li>)}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
          <div className="ctrl">
            <div className="seg" role="group" aria-label="Qué mostrar en el plano">
              {([["cartera", "Tu cartera"], ["web", "Presencia digital"]] as const).map(([k, l]) => (
                <button key={k} type="button" className="chip" aria-pressed={mode === k} onClick={() => setMode(k)}>{l}</button>
              ))}
            </div>
            <VendSelect id="vend-terr" value={vend} onChange={setVend} />
          </div>
          <div className="planbox">
            <PlanMap mode={mode} vend={vend} sel={sel} onPick={select} label="Plano esquemático de la zona con los comercios de la demo. La lista accesible está en la pestaña A quién visitar." />
          </div>
          <div className="keys">
            {mode === "web"
              ? (Object.entries(WEB) as [Web, { l: string; c: string }][]).map(([k, w]) => <span key={k}><i className="dot" style={{ background: w.c }} />{w.l} ({sub.filter((d) => d.web === k).length})</span>)
              : <><span><i className="dot dot--client" />Cliente</span><span><i className="dot dot--opp" />No te compra</span><span><i className="dot dot--muted" />Sin compras hace más de 60 días</span><span><i className="dot dot--new" />Nuevo en Maps</span></>}
          </div>
          <p className="small plan-note">Plano esquemático del barrio de la demo: no es un mapa real.</p>
        </div>
        <Ficha />
      </div>
    </>
  );
}

function Visitar({ vend, setVend }: { vend: number; setVend: (v: number) => void }) {
  const { sel, select } = useDemo();
  const [conCel, setConCel] = useState(false);
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return TOP.filter((d) => (vend < 0 || d.vend === vend) && (!conCel || d.cel) && (!qq || d.name.toLowerCase().includes(qq)));
  }, [vend, conCel, q]);
  const fichaRef = useRef<HTMLDivElement>(null);
  const pick = (id: number) => {
    select(id);
    // en pantallas angostas la ficha queda abajo: la acercamos
    if (window.matchMedia("(max-width: 980px)").matches) requestAnimationFrame(() => fichaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  return (
    <>
      <p className="visit-intro" aria-live="polite">Los <b>{rows.length}</b> comercios que no te compran, ordenados por prioridad de visita. Tocá uno para ver su ficha.</p>
      <div className="ctrl">
        <VendSelect id="vend-visit" value={vend} onChange={setVend} />
        <label className="check"><input type="checkbox" checked={conCel} onChange={(e) => setConCel(e.target.checked)} />Solo con celular</label>
        <label className="field field--grow" htmlFor="q"><span className="sr-only">Buscar comercio</span>
          <input id="q" type="search" placeholder="Buscar comercio" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <div className="split">
        <div className="list">
          <ul className="list-ul" aria-label="Comercios por prioridad de visita">
            <AnimatePresence initial={false}>
              {rows.map((d) => (
                <motion.li layout="position" key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                  <button type="button" className={`row${d.id === sel ? " row--on" : ""}`} onClick={() => pick(d.id)} aria-current={d.id === sel ? "true" : undefined}>
                    <span className="row-name"><b>{d.name}</b>{d.alta && <Badge tone="new">Nuevo en Maps</Badge>}</span>
                    <span className="row-meta">{VEND[d.vend].n} · {WEB[d.web].l} · {fmt(d.rating)} ★ ({d.rev})</span>
                    <span className="row-prio"><span className="meter" aria-hidden="true"><i style={{ transform: `scaleX(${d.prio / 100})` }} /></span><b><span className="sr-only">Prioridad </span>{d.prio}</b></span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {rows.length === 0 && <p className="empty">Ningún comercio con ese filtro.</p>}
        </div>
        <div ref={fichaRef}><Ficha /></div>
      </div>
    </>
  );
}

function AltasBajas() {
  const { sel, select } = useDemo();
  const al = DIC.filter((d) => d.alta);
  const item = (id: number) => {
    const d = BY_ID[id];
    return (
      <li key={id}>
        <button type="button" className={`ab-item${sel === id ? " ab-item--on" : ""}`} onClick={() => select(id)}>
          <span>{d.name}</span>{d.st === "no" ? <Badge tone="opp">No cliente</Badge> : <Badge tone="client">Cliente</Badge>}
        </button>
      </li>
    );
  };
  return (
    <>
      <p>Relevamiento del 14 de noviembre contra el del 14 de diciembre, misma zona y mismo rubro.</p>
      <div className="split split--ab">
        <div className="ab">
          <div className="ab-group">
            <h3><b className="ab-n ab-n--opp">{al.length}</b>aparecieron en Google Maps</h3>
            <p className="small">{al.filter((d) => d.st === "no").length} no son clientes: prospectos nuevos.</p>
            <ul>{al.map((d) => item(d.id))}</ul>
          </div>
          <div className="ab-group">
            <h3><b className="ab-n">{BAJAS.length}</b>ya no figuran</h3>
            <p className="small">{BAJAS.filter((d) => d.st === "cli").length} es cliente tuyo: conviene confirmar si cerró, se mudó o cambió de nombre.</p>
            <ul>{BAJAS.map((d) => item(d.id))}</ul>
          </div>
        </div>
        <div>
          <div className="planbox"><PlanMap mode="altas" vend={-1} sel={sel} onPick={select} label="Plano con los comercios nuevos en Google Maps resaltados y los que ya no figuran marcados con una cruz" /></div>
          <div className="keys"><span><i className="dot dot--new" />Apareció</span><span><span className="x" aria-hidden="true">×</span>Ya no figura</span></div>
        </div>
      </div>
      <div className="ab-ficha"><Ficha /></div>
    </>
  );
}

function Seguimiento() {
  const { board, moveCard } = useDemo();
  const late = board.filter((b) => b.late);
  return (
    <>
      <div className={`alert${late.length ? "" : " alert--ok"}`} role="status">
        {late.length ? <><Icon name="alert" size={18} /><span><b>{late.length === 1 ? "1 seguimiento vencido" : `${late.length} seguimientos vencidos`}:</b> {late.map((b) => BY_ID[b.id].name).join(" y ")}.</span></> : <><Icon name="check" size={18} /><span>Ningún seguimiento vencido.</span></>}
      </div>
      <p className="small">Lista "Zona Centro · no clientes". Mové las tarjetas con las flechas.</p>
      <LayoutGroup>
        <div className="board">
          {COLS.map((c, ci) => {
            const cs = board.filter((b) => b.col === ci);
            return (
              <section key={c} className="col" aria-label={`${c}: ${cs.length}`}>
                <h4><span>{c}</span><span className="col-n">{cs.length}</span></h4>
                {cs.map((b) => {
                  const d = BY_ID[b.id];
                  return (
                    <motion.div layout layoutId={`card-${b.id}`} key={b.id} className={`bcard${b.late ? " bcard--late" : ""}`} transition={{ type: "spring", stiffness: 320, damping: 30 }}>
                      <b>{d.name}</b>
                      <span>{VEND[d.vend].n} · {b.note}</span>
                      {b.late && <span className="late">{b.late}</span>}
                      <div className="mv">
                        <button type="button" aria-label={`Mover ${d.name} a ${COLS[ci - 1] ?? ""}`} disabled={ci === 0} onClick={() => moveCard(b.id, -1)}><Icon name="left" size={18} /></button>
                        <button type="button" aria-label={`Mover ${d.name} a ${COLS[ci + 1] ?? ""}`} disabled={ci === COLS.length - 1} onClick={() => moveCard(b.id, 1)}><Icon name="right" size={18} /></button>
                      </div>
                    </motion.div>
                  );
                })}
              </section>
            );
          })}
        </div>
      </LayoutGroup>
    </>
  );
}

function Rubro() {
  return (
    <>
      <h3>Qué le duele al rubro, según sus propias reseñas</h3>
      <p className="small">Ejemplo ilustrativo: temas, porcentajes y citas inventados. Con datos reales, cada tema sale de reseñas negativas clasificadas con IA y trae su cita textual.</p>
      <div className="split split--rubro">
        <div>
          {THEMES.map(([t, p, quote], i) => (
            <div key={t} className="theme">
              <div className="theme-l"><span>{t}</span><b>{p}%</b></div>
              <div className="theme-bar"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: (p * 2.6) / 100 }} transition={{ duration: 0.7, delay: i * 0.06, ease: EASE }} /></div>
              <q>{quote}</q>
            </div>
          ))}
        </div>
        <div className="ficha card">
          <h3>Cómo lo usa tu vendedor</h3>
          <p>Si la queja más repetida de las ferreterías de la zona es la falta de stock, tu vendedor no entra a hablar de precio: entra ofreciendo reposición en 48 horas. El argumento sale de lo que dicen los clientes del comercio, no de una corazonada.</p>
          <p className="small" style={{ margin: 0 }}>También puede cruzarse con la inflación del rubro y la cantidad de locales con empleados por zona.</p>
        </div>
      </div>
    </>
  );
}

export function Demo() {
  const { tab, setTab } = useDemo();
  const [vend, setVend] = useState(-1);
  const tabsRef = useRef<HTMLDivElement>(null);

  // flechas izquierda/derecha entre pestañas (patrón de pestañas de WAI-ARIA)
  const onKey = (e: KeyboardEvent) => {
    const i = TABS.findIndex(([k]) => k === tab);
    let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % TABS.length;
    if (e.key === "ArrowLeft") j = (i - 1 + TABS.length) % TABS.length;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = TABS.length - 1;
    if (j < 0) return;
    e.preventDefault();
    setTab(TABS[j][0]);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[j]?.focus();
  };

  return (
    <section className="band demo-band" id="demo" aria-labelledby="demo-title">
      <div className="wrap">
        <Reveal className="section-head">
          <span className="eyebrow">Demo</span>
          <h2 id="demo-title">Probalo con una distribuidora de ejemplo</h2>
          <p className="lead">Distribuidora Ferromax es inventada, igual que sus 121 ferreterías del centro de Córdoba, sus 50 clientes y sus cuatro vendedores. Tocá los puntos del plano, abrí una ficha y mové prospectos en el tablero.</p>
        </Reveal>
        <Reveal className="app card">
          <div className="demobar"><span><i className="dot dot--opp" />Datos de demostración · Distribuidora Ferromax (demo)</span><span>Comercios, teléfonos y personas inventados</span></div>
          <div className="tabs" role="tablist" aria-label="Secciones de la demo" ref={tabsRef} onKeyDown={onKey}>
            {TABS.map(([k, l]) => (
              <button key={k} type="button" role="tab" id={`tab-${k}`} aria-controls={`p-${k}`} aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)} className="tab">
                {l}
                {tab === k && <motion.span className="tab-ind" layoutId="tab-ind" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} className="pane" id={`p-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2, ease: EASE }}>
              {tab === "terr" && <Territorio vend={vend} setVend={setVend} />}
              {tab === "visit" && <Visitar vend={vend} setVend={setVend} />}
              {tab === "ab" && <AltasBajas />}
              {tab === "seg" && <Seguimiento />}
              {tab === "rubro" && <Rubro />}
            </motion.div>
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
