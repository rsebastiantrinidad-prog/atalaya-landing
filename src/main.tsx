import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/dm-sans";
import "./styles/base.css";
import "./styles/iso.css";
import "./styles/sections.css";
import "./styles/demo.css";

import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* "user": si el sistema pide menos movimiento, Motion apaga desplazamientos y escalas y deja solo fundidos */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
);
