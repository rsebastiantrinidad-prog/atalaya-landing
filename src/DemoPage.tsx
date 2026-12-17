import { Demo } from "./demo/Demo";
import { EXTERNO, links } from "./links";
import { ChatFlotante } from "./sections/ChatFlotante";
import { Footer } from "./sections/Footer";
import { Nav } from "./sections/Nav";
import { DemoProvider } from "./state";

export function DemoPage() {
  const L = links("demo");
  return (
    <DemoProvider>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <Nav page="demo" />
      <main id="contenido">
        <section className="demo-intro" aria-labelledby="demo-page-title">
          <div className="wrap">
            <div className="demo-meta">
              <a className="back-link" href={L.home}><span aria-hidden="true">←</span> Volver a la portada</a>
              <span>Córdoba · Datos inventados</span>
            </div>
            <h1 id="demo-page-title">Demo de Atalaya</h1>
            <p className="lead">Explorá 121 comercios de distintos rubros. Tocá un negocio para ver si ya te compra y cómo contactarlo.</p>
          </div>
        </section>
        <Demo />
        <div className="wrap demo-contact"><a className="btn btn--primary" href={L.contact} {...EXTERNO}>Pedí más información por WhatsApp</a></div>
      </main>
      <Footer page="demo" />
      <ChatFlotante />
    </DemoProvider>
  );
}
