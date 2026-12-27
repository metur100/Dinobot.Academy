/**
 * Assembles the GitHub Pages site:
 *   _site/          landing page (site/)
 *   _site/app/      the web app build (dist/)
 *   _site/privacy.html
 * Run `npm run build` first. Used by .github/workflows/jekyll-gh-pages.yml.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const out = path.join(root, "_site");
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, "site"), out, { recursive: true });
fs.cpSync(path.join(root, "dist"), path.join(out, "app"), { recursive: true });
fs.copyFileSync(path.join(root, "public", "privacy.html"), path.join(out, "privacy.html"));
fs.writeFileSync(path.join(out, ".nojekyll"), "");
console.log("Site ready in _site/ (landing + /app/)");
