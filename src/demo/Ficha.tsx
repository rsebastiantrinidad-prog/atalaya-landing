import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { BY_ID, VEND, WEB, clase, fmt, mensaje, motivos } from "../data/demo";
import { useDemo } from "../state";
import { Badge, Icon } from "../ui";

const EASE = [0.22, 1, 0.36, 1] as const;

function Meter({ label, value, tone }: { label: string; value: number; tone: "opp" | "client" }) {
  return (
    <div className="f-meter">
      <div className="f-meter-l"><span>{label}</span><b>{value}</b></div>
      <div className="f-meter-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label}>
        <motion.i className={`f-meter-fill f-meter-fill--${tone}`} initial={{ scaleX: 0 }} animate={{ scaleX: value / 100 }} transition={{ duration: 0.7, ease: EASE }} />
      </div>
    </div>
  );
}

export function Ficha() {
  const { sel, board, addToBoard } = useDemo();
  const [note, setNote] = useState("");
  useEffect(() => { setNote(""); }, [sel]);
  const d = BY_ID[sel];
  if (!d) return null;
  const v = VEND[d.vend];
  const inBoard = board.some((b) => b.id === d.id);
  const msg = mensaje(d);
  const prospecto = d.st === "no" && !d.baja;

  const copy = () => {
    navigator.clipboard?.writeText(msg).then(() => setNote("Mensaje copiado.")).catch(() => setNote("No se pudo copiar desde aquí; seleccioná el texto."));
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.article key={d.id} className="ficha card" aria-label={`Ficha de ${d.name}`} aria-live="polite"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: EASE }}>
        <h3>{d.name}</h3>
        <div className="ficha-badges">
          {d.baja ? <Badge tone="muted">Ya no figura en Google Maps</Badge>
            : d.st === "cli" ? <Badge tone="client">Cliente</Badge>
              : d.st === "in" ? <Badge tone="muted">Cliente sin compras hace más de 60 días</Badge>
                : <Badge tone="opp">No te compra</Badge>}
          {d.alta && <Badge tone="new">Nuevo en Google Maps este mes</Badge>}
        </div>
        <dl className="facts">
          <div><dt>Vendedor</dt><dd>{v.n} · zona {v.z}</dd></div>
          <div><dt>Distancia al centro</dt><dd>{d.km.replace(".", ",")} km</dd></div>
          <div><dt>Teléfono (inventado)</dt><dd>{d.phone}</dd></div>
          <div><dt>Sitio web</dt><dd>{WEB[d.web].l}</dd></div>
          <div><dt>Calificación</dt><dd>{fmt(d.rating)} ★</dd></div>
          <div><dt>Reseñas</dt><dd>{d.rev}</dd></div>
        </dl>
        {prospecto ? (
          <>
            <Meter label="Potencial de compra" value={d.pot} tone="opp" />
            <Meter label="Facilidad de contacto" value={d.acc} tone="client" />
            <p className="ficha-class"><b>{clase(d)}</b> · por qué:</p>
            <ul className="why">{motivos(d).map((w) => <li key={w}>{w}</li>)}</ul>
            <p className="ficha-msg-h"><b>Primer mensaje sugerido</b></p>
            <div className="msg">{msg}</div>
            <div className="ficha-actions">
              <button type="button" className="btn btn--primary btn--sm" onClick={copy}><Icon name="copy" size={18} />Copiar mensaje</button>
              <button type="button" className="btn btn--ghost btn--sm" disabled={inBoard}
                onClick={() => { addToBoard(d.id); setNote("Agregado a Por contactar en el tablero de Seguimiento."); }}>
                {inBoard ? <><Icon name="check" size={18} />Ya está en el seguimiento</> : "Agregar al seguimiento"}
              </button>
            </div>
            <p className="ficha-note" role="status">{note}</p>
          </>
        ) : (
          <p className="small ficha-info">
            {d.baja ? "En noviembre figuraba en Google Maps. En diciembre ya no figura en Google Maps. Llamalo para confirmar sus datos."
              : d.st === "in" ? "Hace más de 60 días que no te compra. Podés preguntarle si necesita reponer algún producto."
                : "Ya es cliente tuyo. Tocá un punto amarillo para ver un comercio que todavía no te compra."}
          </p>
        )}
      </motion.article>
    </AnimatePresence>
  );
}
