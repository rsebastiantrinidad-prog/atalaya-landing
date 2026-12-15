import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/dm-sans";
import "./styles/base.css";
import "./styles/iso.css";
import "./styles/sections.css";
import "./styles/story.css";

import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

import { App } from "./App";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    {/* "user": si el sistema pide menos movimiento, Motion apaga desplazamientos y escalas y deja solo fundidos */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>
);
// En el build la portada viene ya armada en el HTML (se lee sin JavaScript): se hidrata. En desarrollo, se arma.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
