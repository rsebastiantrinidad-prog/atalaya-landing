import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useState } from "react";

import { Marca } from "../brand";
import { Icon } from "../ui";

const LINKS = [
  ["#problema", "Qué resuelve"],
  ["#demo", "Demo"],
  ["#para-quien", "Para quién"],
  ["#empezar", "Cómo empezamos"],
] as const;

export function Nav() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 12));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`nav${scrolled ? " nav--scrolled" : ""}`}>
      <div className="nav-inner wrap">
        <a className="brand" href="#inicio" aria-label="Atalaya, inicio">
          <Marca size={44} />
        </a>
        <nav className="nav-links" aria-label="Secciones">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <a className="btn btn--primary btn--sm nav-cta" href="#empezar">Quiero el mapa de mi zona</a>
        <button type="button" className="nav-menu" aria-expanded={open} aria-controls="menu-movil" onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}>
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu-movil" className="nav-sheet" aria-label="Secciones" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            {LINKS.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
            <a className="btn btn--primary" href="#empezar" onClick={() => setOpen(false)}>Quiero el mapa de mi zona</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
