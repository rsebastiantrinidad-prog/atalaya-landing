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
            <a className="btn btn--primary" href="https://drivenbypeople.io" target="_blank" rel="noopener">Quiero el mapa de mi zona<Icon name="arrow" size={18} /></a>
            <a className="btn btn--ghost" href="#demo">Probar la demo</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <span className="footer-brand"><Logo size={26} />Radar de Leads es un producto de Driven By People · Córdoba, Argentina</span>
        <span>La demo usa datos inventados.</span>
      </div>
    </footer>
  );
}
