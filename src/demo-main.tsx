import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/dm-sans";
import "./styles/base.css";
import "./styles/iso.css";
import "./styles/sections.css";
import "./styles/demo.css";

import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { DemoPage } from "./DemoPage";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <DemoPage />
    </MotionConfig>
  </StrictMode>,
);
