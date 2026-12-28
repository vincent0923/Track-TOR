/* The app's copy of the web version: Capacitor serves www/ (not committed) inside the app. Only what the page loads
   is copied; the web version itself stays build-free and GitHub Pages keeps serving the repository root.
   node tools/www.mjs */
import {cpSync, rmSync, mkdirSync} from "node:fs";
const root = new URL("..", import.meta.url).pathname, out = root + "www";
rmSync(out, {recursive: true, force: true}); mkdirSync(out);
for (const p of ["index.html", "manifest.json", "sw.js", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "css", "js", "img", "snd", "fonts", "icons"])
  cpSync(root + p, out + "/" + p, {recursive: true, filter: f => !f.endsWith(".md")});   /* the rules for AIs in css/ and js/ stay out of the app */
console.log("www/ ready");
