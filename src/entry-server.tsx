// Arma la portada en el build (scripts/prerender.mjs), para que se lea sin JavaScript y cargue con contenido.
import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";

import { App } from "./App";

export function render(): string {
  return renderToString(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </StrictMode>,
  );
}
