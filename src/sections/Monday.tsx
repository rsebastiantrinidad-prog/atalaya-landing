import { motion } from "motion/react";

import { Reveal } from "../ui";

const EASE = [0.22, 1, 0.36, 1] as const;

const DAY: [string, string][] = [
  ["8:00", "El gerente abre el radar y ve que aparecieron tres ferreterías nuevas en Google Maps desde el mes pasado."],
  ["8:15", "Cada vendedor recibe su lista del día, ordenada por prioridad y por cercanía."],
  ["10:30", "Carla abre la ficha de un comercio nuevo y manda el primer mensaje, ya escrito con lo que elogian sus clientes."],
  ["17:00", "El tablero avisa qué visitas quedaron sin respuesta, y nadie tiene que acordarse de memoria."],
];

const CMP: [string, string][] = [
  ["\"Calculo que hay unas cien ferreterías en la zona.\"", "El número exacto, con cada comercio en el mapa."],
  ["El vendedor visita a los de siempre.", "Sale con una lista ordenada de quién todavía no te compra."],
  ["Un cliente deja de comprar y nadie lo nota por meses.", "Los clientes sin compras hace más de 60 días aparecen marcados (con la fecha de última compra de tu lista)."],
  ["Los locales nuevos los descubre la competencia.", "Cada relevamiento te marca los comercios nuevos en Google Maps, listos para tu lista."],
  ["El seguimiento depende de la memoria de cada uno.", "El tablero avisa a las 48 horas sin novedad."],
];

export function Monday() {
  return (
    <section className="band" id="lunes" aria-labelledby="lunes-title">
      <div className="wrap">
        <Reveal className="section-head">
          <span className="eyebrow">Una semana de trabajo</span>
          <h2 id="lunes-title">Un lunes con el radar</h2>
          <p className="lead">Así se imagina una semana de trabajo cuando el territorio está a la vista. Escena ilustrativa.</p>
        </Reveal>

        <ol className="day">
          {/* el recorrido del día se dibuja una vez al entrar en pantalla */}
          <motion.span className="day-line" aria-hidden="true" initial={{ scaleX: 0, scaleY: 0 }} whileInView={{ scaleX: 1, scaleY: 1 }}
            viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.4, ease: EASE }} />
          {DAY.map(([h, t], i) => (
            <motion.li key={h} className="day-step" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 0.5, delay: 0.25 + i * 0.28, ease: EASE }}>
              <span className="day-dot" aria-hidden="true" />
              <b className="day-h">{h}</b>
              <p>{t}</p>
            </motion.li>
          ))}
        </ol>

        <Reveal className="cmp card">
          <table>
            <caption className="sr-only">Cómo se trabaja hoy y cómo con el radar</caption>
            <thead><tr><th scope="col">Hoy</th><th scope="col">Con el radar</th></tr></thead>
            <tbody>
              {CMP.map(([a, b]) => (
                <tr key={a}><td>{a}</td><td><span className="cmp-check" aria-hidden="true">✓</span>{b}</td></tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  );
}
