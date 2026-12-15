import { Demo } from "./demo/Demo";
import { Benefits } from "./sections/Benefits";
import { Final, Footer } from "./sections/Final";
import { ForWho } from "./sections/ForWho";
import { Hero } from "./sections/Hero";
import { Monday } from "./sections/Monday";
import { Nav } from "./sections/Nav";
import { Problem } from "./sections/Problem";
import { Start } from "./sections/Start";
import { DemoProvider } from "./state";

export function App() {
  return (
    <DemoProvider>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <Nav />
      <main id="contenido">
        <Hero />
        <Problem />
        <Benefits />
        <Demo />
        <Monday />
        <ForWho />
        <Start />
        <Final />
      </main>
      <Footer />
    </DemoProvider>
  );
}
