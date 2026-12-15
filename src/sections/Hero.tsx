import { motion } from "motion/react";

import { CityExplorer } from "../iso/CityExplorer";
import { useDemo } from "../state";

const EASE = [0.22, 1, 0.36, 1] as const;
const up = (delay: number) => ({ initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay, ease: EASE } });

export function Hero() {
  const { openInDemo } = useDemo();
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero-layout">
          <div className="hero-copy">
            <div>
              <motion.span className="eyebrow" {...up(0)}><i className="dot dot--opp" aria-hidden="true" />Para distribuidoras con vendedores de calle</motion.span>
              <motion.h1 id="hero-title" {...up(0.06)}>Cada comercio de tu zona, a la vista</motion.h1>
            </div>
            <div className="hero-side">
              <motion.p className="lead" {...up(0.14)}>
                El Radar de Leads cruza tu lista de clientes con el mapa del rubro en tu zona. Ves quién te compra, quién todavía no y quién acaba de abrir, y tus vendedores salen cada mañana sabiendo a quién visitar primero.
              </motion.p>
              <motion.div className="hero-ctas" {...up(0.22)}>
                <a className="btn btn--primary" href="#empezar">Quiero el mapa de mi zona</a>
                <a className="btn btn--secondary" href="#demo">Probar la demo</a>
              </motion.div>
            </div>
          </div>
          <div className="hero-explorer">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }}>
              <CityExplorer onOpenInDemo={openInDemo} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
