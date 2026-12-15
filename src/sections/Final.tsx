import { Icon, Reveal } from "../ui";
import { Logo } from "./Nav";

export function Final() {
  return (
    <section className="final" aria-labelledby="final-title">
      <div className="wrap">
        <Reveal className="final-box">
          <div>
            <h2 id="final-title">¿Cuántos comercios de tu zona todavía no te compran?</h2>
            <p className="lead">Armemos el mapa de una zona y lo vemos juntos.</p>
          </div>
          <div className="final-ctas">
            <a className="btn btn--primary" href="#empezar">Quiero el mapa de mi zona<Icon name="arrow" size={18} /></a>
            <a className="btn btn--ghost" href="#demo">Probar la demo</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const FOOTER_NAV: [string, [string, string][]][] = [
  ["Producto", [["#problema", "Qué resuelve"], ["#fuertes", "Qué cambia"], ["#para-quien", "Para quién"]]],
  ["Demo", [["#demo", "Probar la demo"], ["#lunes", "Un lunes con el radar"]]],
  ["Empezar", [["#empezar", "Cómo empezamos"], ["#preguntas", "Preguntas frecuentes"]]],
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-about">
            <a className="footer-brand" href="#inicio" aria-label="Radar de Leads, volver al inicio"><Logo size={34} /><span>Radar de Leads</span></a>
            <p>Tu lista de clientes cruzada con el mapa del rubro en tu zona: quién te compra, quién todavía no y a quién visitar primero.</p>
          </div>
          <nav className="footer-nav" aria-label="Pie de página">
            {FOOTER_NAV.map(([title, links]) => (
              <div key={title} className="footer-col">
                <h2 className="footer-h">{title}</h2>
                <ul>
                  {links.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Radar de Leads · Córdoba, Argentina</span>
          <span>La demo usa datos inventados.</span>
          <a className="footer-top-link" href="#inicio">Volver arriba<span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
