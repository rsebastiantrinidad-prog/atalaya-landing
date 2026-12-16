import { DIC, NO_CLIENTES } from "../data/demo";
import { EXTERNO, links } from "../links";
import { TerritoryScene } from "./TerritoryScene";

export function Story() {
  const L = links("home");
  const clients = DIC.length - NO_CLIENTES.length;
  return (
    <div className="story wrap">
      <section id="inicio" className="intro" aria-labelledby="hero-title">
        <div>
          <span className="eyebrow">Para distribuidoras y proveedores</span>
          <h1 id="hero-title">Cada comercio de tu zona, a la vista</h1>
          <p className="lead">Atalaya te muestra en un mapa a qué negocios ya les vendés y cuáles podrían ser tus próximos clientes.</p>
          <p className="lead">Compara tu lista de clientes con los comercios que figuran en Google Maps y te ayuda a elegir a quién llamar primero.</p>
          <div className="ctas">
            <a className="btn btn--primary" href={L.how}>Cómo funciona</a>
            <a className="btn btn--secondary" href={L.demo}>Ver demo</a>
          </div>
        </div>
        <TerritoryScene />
      </section>

      <section id="como-funciona" aria-labelledby="how-title">
        <h2 id="how-title">Cómo funciona Atalaya en tres pasos</h2>
        <ol className="steps">
          <li>
            <h3>Elegí dónde vender</h3>
            <p>Contanos en qué zona vendés, a qué tipo de negocio querés llegar y quiénes ya son tus clientes.</p>
            <p>Por ejemplo, vendés herramientas y querés llegar a más ferreterías de Córdoba.</p>
          </li>
          <li>
            <h3>Encontrá posibles clientes</h3>
            <p>Atalaya compara las ferreterías que figuran en Google Maps con tu lista de clientes.</p>
            <p>De las {DIC.length} ferreterías del ejemplo, {clients} ya son clientes. Te quedan <strong>{NO_CLIENTES.length} posibles clientes</strong>.</p>
          </li>
          <li>
            <h3>Decidí a quién llamar</h3>
            <p>Atalaya ordena los negocios según cuánto podrían comprarte y qué tan fácil es contactarlos.</p>
            <p>Si una ferretería tiene celular, podés escribirle por WhatsApp y ofrecerle tu catálogo.</p>
          </li>
        </ol>
        <p className="small">Ejemplo ilustrativo con datos inventados. Los resultados dependen de tu lista y de los comercios que figuran en Google Maps.</p>
      </section>

      <section className="close-box" id="empezar" aria-labelledby="close-title">
        <div>
          <h2 id="close-title">¿Cuántos comercios de tu zona todavía no te compran?</h2>
          <p>Escribinos y contanos qué vendés y en qué zona trabajás.</p>
          <div className="ctas">
            <a className="btn btn--primary" href={L.contact} {...EXTERNO}>Pedí más información por WhatsApp</a>
            <a className="btn btn--secondary" href={L.demo}>Ver la demo</a>
          </div>
        </div>
        <div className="trust">
          <p>Para empezar, no tenés que instalar nada.</p>
          <p>Usamos tu lista de clientes solo con tu autorización y para el análisis acordado.</p>
        </div>
      </section>
    </div>
  );
}
