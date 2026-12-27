#!/usr/bin/env node
/**
 * Babblebee "cozy sticker" picture style.
 *
 * Turns the flat Fluent Emoji SVGs (MIT) kept in art-src/fluent into the app's
 * own storybook-sticker look in public/icons/cozy:
 *   - a warm, softer honey palette (less saturated, no pure black),
 *   - a brown ink outline around the silhouette,
 *   - a cream die-cut sticker border.
 *
 * Usage: node scripts/cozy-icons.mjs [--only name1,name2] [--out dir]
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const SRC = path.join(root, "art-src/fluent");
const args = process.argv.slice(2);
const outArg = args.indexOf("--out");
const OUT = outArg >= 0 ? path.resolve(args[outArg + 1]) : path.join(root, "public/icons/cozy");
const onlyArg = args.indexOf("--only");
const only = onlyArg >= 0 ? new Set(args[onlyArg + 1].split(",")) : null;

const INK = "#5A3E2E";
const PAPER = "#FFF9EE";

const hexToRgb = (h) => {
  let s = h.replace("#", "");
  if (s.length === 3) s = s.split("").map((c) => c + c).join("");
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHsl = ([r, g, b]) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  return [h * 360, s, l];
};
const hslToHex = ([h, s, l]) => {
  h = ((h % 360) + 360) % 360 / 360;
  const f = (p, q, t) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  let r, g, b;
  if (s === 0) r = g = b = l;
  else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = f(p, q, h + 1 / 3); g = f(p, q, h); b = f(p, q, h - 1 / 3);
  }
  return "#" + [r, g, b].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
};

/** Warm, gentle palette shift: softer saturation, lifted darks, ink instead of black. */
export function cozyColor(hex) {
  const [h, s, l] = rgbToHsl(hexToRgb(hex));
  if (l < 0.2) return INK; // near-black details become the warm ink colour
  // Greys pick up a little warmth.
  if (s < 0.08) return hslToHex([34, 0.18, Math.min(0.94, l * 0.96 + 0.04)]);
  // Pull hue slightly toward honey (40°) and soften.
  const dh = ((40 - h + 540) % 360) - 180;
  const nh = h + dh * 0.08;
  const ns = Math.min(0.72, s > 0.6 ? s * 0.72 : s * 0.8);
  const nl = Math.min(0.92, l * 0.9 + 0.07);
  return hslToHex([nh, ns, nl]);
}

function convert(svg) {
  let body = svg
    .replace(/<\?xml[^>]*>/, "")
    .replace(/(fill|stroke|stop-color)="(#[0-9a-fA-F]{3,6})"/g, (_, attr, hex) => `${attr}="${cozyColor(hex)}"`);
  const inner = body.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const pad = 2.2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="${-pad} ${-pad} ${32 + pad * 2} ${32 + pad * 2}" fill="none">
<defs><filter id="k" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
<feMorphology in="SourceAlpha" operator="dilate" radius="1.9" result="p"/>
<feFlood flood-color="${PAPER}"/><feComposite in2="p" operator="in" result="paper"/>
<feMorphology in="SourceAlpha" operator="dilate" radius="0.7" result="i"/>
<feFlood flood-color="${INK}"/><feComposite in2="i" operator="in" result="ink"/>
<feMerge><feMergeNode in="paper"/><feMergeNode in="ink"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter></defs>
<g filter="url(#k)">${inner.trim()}</g>
</svg>
`;
}

fs.mkdirSync(OUT, { recursive: true });
let n = 0;
for (const file of fs.readdirSync(SRC)) {
  if (!file.endsWith(".svg")) continue;
  const name = file.slice(0, -4);
  if (only && !only.has(name)) continue;
  fs.writeFileSync(path.join(OUT, file), convert(fs.readFileSync(path.join(SRC, file), "utf8")));
  n++;
}
console.log(`Cozy pictures: ${n} written to ${path.relative(root, OUT)}`);
