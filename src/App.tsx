import { ChatFlotante } from "./sections/ChatFlotante";
import { Footer } from "./sections/Footer";
import { Nav } from "./sections/Nav";
import { Story } from "./story/Story";

/** La landing: portada, relato y cierre sobre un solo territorio. La demo vive aparte, en demo/. */
export function App() {
  return (
    <>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <Nav />
      <main id="contenido">
        <Story />
      </main>
      <Footer />
      <ChatFlotante />
    </>
  );
}
