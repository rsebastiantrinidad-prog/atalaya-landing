import { Marca } from "../brand";
import { EXTERNO, links, type Page } from "../links";

/** Pie mínimo: marca, los mismos tres accesos del menú y el aviso de datos inventados. */
export function Footer({ page = "home" }: { page?: Page }) {
  const L = links(page);
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <a className="footer-brand" href={L.home} aria-label="Atalaya, volver al inicio"><Marca size={56} descriptor /></a>
          <nav className="footer-nav" aria-label="Pie de página">
            <a href={L.how}>Cómo funciona</a>
            <a href={L.demo}>Ver demo</a>
            <a href={L.contact} {...EXTERNO}>Conocer mi zona</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Atalaya · Córdoba, Argentina</span>
          <span>Los ejemplos usan datos inventados.</span>
        </div>
      </div>
    </footer>
  );
}
