import { ShopStory } from "./ShopStory";
import { links } from "../links";
import { TerritoryScene } from "./TerritoryScene";

export function Story() {
  const L = links("home");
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
            <p>Contanos dónde vendés, a qué negocios querés llegar y quiénes ya te compran.</p>
          </li>
          <li>
            <h3>Encontrá posibles clientes</h3>
            <p>Atalaya compara tu lista con Google Maps y señala los comercios que todavía no te compran.</p>
          </li>
          <li>
            <h3>Decidí a quién llamar</h3>
            <p>Atalaya ordena los negocios según cuánto podrían comprarte y qué tan fácil es contactarlos.</p>
          </li>
        </ol>
      </section>

      <section className="story-end" id="empezar" aria-labelledby="close-title">
        <h2 id="close-title">¿Cuántos comercios de tu zona todavía no te compran?</h2>
        <p className="small">Ejemplo ilustrativo con datos inventados. Los resultados dependen de tu lista y de los comercios que figuran en Google Maps.</p>
        <ShopStory />
        <div className="close-box">
          <div>
            <h3>Que un día también reconozcas ese nombre.</h3>
            <p>El lunes siguiente, junto a los pedidos de siempre, tenés una conversación para retomar. Esa ferretería podría ser la próxima en contar con vos.</p>
            <div className="ctas">
              <a className="btn btn--primary" href={L.contact}>Pedí más información por WhatsApp</a>
              <a className="btn btn--secondary" href={L.demo}>Ver la demo</a>
            </div>
          </div>
          <div className="trust">
            <p>Para empezar, no tenés que instalar nada.</p>
            <p>Usamos tu lista de clientes solo con tu autorización y para el análisis acordado.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
