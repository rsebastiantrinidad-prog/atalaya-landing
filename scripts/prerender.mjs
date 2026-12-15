// Inserta en dist/index.html la portada armada por src/entry-server.tsx (ver "build" en package.json).
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const { render } = await import(pathToFileURL(resolve("dist-ssr/entry-server.js")).href);
const file = resolve("dist/index.html");
const html = readFileSync(file, "utf8");
const slot = '<div id="root"></div>';
if (!html.includes(slot)) throw new Error(`No encuentro ${slot} en dist/index.html`);
writeFileSync(file, html.replace(slot, `<div id="root">${render()}</div>`));
rmSync(resolve("dist-ssr"), { recursive: true, force: true });
console.log("Portada prearmada en dist/index.html");
