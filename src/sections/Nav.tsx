import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useState } from "react";

import { Marca } from "../brand";
import { EXTERNO, links, type Page } from "../links";
import { Icon } from "../ui";

export function Nav({ page = "home" }: { page?: Page }) {
  const L = links(page);
  const items: [string, string, boolean][] = [
    [L.how, "Cómo funciona", false],
    [L.demo, "Ver demo", page === "demo"],
  ];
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
        <a className="brand" href={L.home} aria-label="Atalaya, inicio">
          <Marca size={44} descriptor />
        </a>
        <nav className="nav-links" aria-label="Secciones">
          {items.map(([href, label, cur]) => <a key={label} href={href} aria-current={cur ? "page" : undefined}>{label}</a>)}
        </nav>
        <a className="btn btn--primary btn--sm nav-cta" href={L.contact} {...EXTERNO}>Conocer mi zona</a>
        <button type="button" className="nav-menu" aria-expanded={open} aria-controls="menu-movil" onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}>
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu-movil" className="nav-sheet" aria-label="Secciones" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            {items.map(([href, label, cur]) => <a key={label} href={href} aria-current={cur ? "page" : undefined} onClick={() => setOpen(false)}>{label}</a>)}
            <a className="btn btn--primary" href={L.contact} {...EXTERNO} onClick={() => setOpen(false)}>Conocer mi zona</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
