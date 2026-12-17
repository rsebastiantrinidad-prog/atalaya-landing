import { Preguntas } from "./Preguntas";
import { ShopStory } from "./ShopStory";
import { EXTERNO, links } from "../links";
import { TerritoryScene } from "./TerritoryScene";

export function Story() {
  const L = links("home");
  return (
    <div className="story wrap">
      <section id="inicio" className="intro" aria-labelledby="hero-title">
        <div>
          <span className="eyebrow">Para quienes venden a otros negocios</span>
          <h1 id="hero-title">Cada comercio de tu zona, a la vista</h1>
          <p className="lead">Atalaya te muestra en un mapa a qué negocios ya les vendés y cuáles podrían ser tus próximos clientes.</p>
          <p className="lead">Vos elegís a quién querés venderle. Pueden ser almacenes, restaurantes, talleres o negocios de cualquier otro rubro.</p>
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
            <p>Elegí tu zona y los tipos de negocio que te interesan. Compartí tu lista de clientes.</p>
          </li>
          <li>
            <h3>Encontrá posibles clientes</h3>
            <p>Atalaya compara tu lista con los negocios que figuran en Google Maps y señala cuáles todavía no te compran.</p>
          </li>
          <li>
            <h3>Decidí a quién llamar</h3>
            <p>Atalaya ordena los negocios según cuánto podrían comprarte y qué tan fácil es contactarlos.</p>
          </li>
        </ol>
      </section>

      <section className="story-end" id="empezar" aria-labelledby="close-title">
        <h2 id="close-title">¿Cuántos comercios de tu zona todavía no te compran?</h2>
        <p className="story-invitation">Imaginá que distribuís productos de limpieza en Córdoba.</p>
        <ShopStory />
        <div className="close-box">
          <div>
            <h3>Que un día te llamen a vos primero.</h3>
            <p>El lunes siguiente, junto a los pedidos de siempre, tenés una conversación para retomar. Imaginá que, en unos meses, también preparás ese pedido de memoria.</p>
            <p className="story-invite">¿A qué negocios te gustaría llegar en tu zona?</p>
            <div className="ctas">
              <a className="btn btn--primary" href={L.contact} {...EXTERNO}>Pedí más información por WhatsApp</a>
              <a className="btn btn--secondary" href={L.demo}>Ver la demo</a>
            </div>
          </div>
          <div className="trust">
            <p>Para empezar, no tenés que instalar nada.</p>
            <p>Usamos tu lista de clientes solo con tu autorización y para el análisis acordado.</p>
          </div>
        </div>
      </section>

      <Preguntas />
    </div>
  );
}
