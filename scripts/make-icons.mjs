#!/usr/bin/env node
/**
 * Tikitoo app icons: Tiko the toucan on a jungle-teal tile.
 * Writes public/brand/toucan.svg (logo used in the app), public/icons/{icon.svg, *.png},
 * mobile/assets/{icon,android-icon-foreground,favicon,splash-icon}.png and the landing page icons.
 * Needs Chrome (renders the SVG with playwright-core).
 */
import fs from "node:fs";
import { chromium } from "playwright-core";

const INK = "#2E2440";
const line = `stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"`;
const thin = `stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;

/** Tiko, drawn in a 120×120 box: a big friendly toucan face with a huge smiling beak. */
const toucan = `
  <g>
    <defs>
      <linearGradient id="tkBeak" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#FFF06A"/><stop offset=".45" stop-color="#FFB534"/><stop offset="1" stop-color="#FF6B3D"/>
      </linearGradient>
      <linearGradient id="tkLow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#FF9A3A"/><stop offset="1" stop-color="#F0503F"/>
      </linearGradient>
      <radialGradient id="tkBody" cx=".35" cy=".3" r=".8">
        <stop offset="0" stop-color="#55639A"/><stop offset="1" stop-color="#2A3157"/>
      </radialGradient>
      <radialGradient id="tkBib" cx=".4" cy=".35" r=".75">
        <stop offset="0" stop-color="#FFFBE6"/><stop offset="1" stop-color="#FFE08A"/>
      </radialGradient>
      <clipPath id="tkUp"><path d="M55 54 C66 34 100 34 117 66 C120 72 116 78 108 76 C94 72 76 68 60 72 Z"/></clipPath>
    </defs>
    <!-- shoulders and chest -->
    <path d="M6 124 C8 96 26 80 50 80 C76 80 96 94 98 124 Z" fill="url(#tkBody)" ${line}/>
    <path d="M26 124 C26 102 38 90 54 90 C70 90 80 104 78 124 Z" fill="url(#tkBib)" ${line}/>
    <path d="M10 112 C14 98 24 92 32 96" fill="none" ${thin} opacity=".5"/>
    <!-- head -->
    <path d="M40 15 Q44 4 52 8 Q50 14 46 18 Z" fill="#2A3157" ${thin}/>
    <path d="M47 16 Q55 7 61 13 Q56 17 51 20 Z" fill="#2A3157" ${thin}/>
    <circle cx="46" cy="52" r="34" fill="url(#tkBody)" ${line}/>
    <!-- throat patch -->
    <clipPath id="tkHead"><circle cx="46" cy="52" r="32.4"/></clipPath>
    <g clip-path="url(#tkHead)"><ellipse cx="42" cy="84" rx="30" ry="20" fill="url(#tkBib)"/></g>
    <path d="M14 70 C24 62 46 62 64 72" fill="none" ${thin} opacity="0"/>
    <!-- eyes -->
    <circle cx="31" cy="45" r="13" fill="#7FDDF0"/>
    <circle cx="56" cy="43" r="13" fill="#7FDDF0"/>
    <circle cx="31.5" cy="45.5" r="9.8" fill="#fff" ${thin}/>
    <circle cx="56.5" cy="43.5" r="9.8" fill="#fff" ${thin}/>
    <circle cx="33.5" cy="47" r="6.6" fill="#22193A"/>
    <circle cx="58.5" cy="45" r="6.6" fill="#22193A"/>
    <circle cx="31" cy="44" r="2.6" fill="#fff"/><circle cx="56" cy="42" r="2.6" fill="#fff"/>
    <circle cx="36.2" cy="49.6" r="1.2" fill="#fff"/><circle cx="61.2" cy="47.6" r="1.2" fill="#fff"/>
    <ellipse cx="22" cy="62" rx="6" ry="3.8" fill="#FF8FAB" opacity=".9"/>
    <!-- beak -->
    <path d="M60 71 C74 69 90 73 104 77 C98 92 74 96 61 85 Z" fill="url(#tkLow)" ${line}/>
    <path d="M55 54 C66 34 100 34 117 66 C120 72 116 78 108 76 C94 72 76 68 60 72 Z" fill="url(#tkBeak)"/>
    <g clip-path="url(#tkUp)">
      <path d="M104 40 L124 40 L124 84 L100 84 Q110 64 104 40 Z" fill="#F0453F"/>
      <path d="M64 46 C76 37 96 40 108 54" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".7"/>
    </g>
    <path d="M55 54 C66 34 100 34 117 66 C120 72 116 78 108 76 C94 72 76 68 60 72 Z" fill="none" ${line}/>
    <path d="M56 68 Q59 74 65 71" fill="none" ${line}/>
  </g>`;

const TILE_TOP = "#9CF0DF";
const TILE_BOTTOM = "#1FA197";
export const ADAPTIVE_BG = "#3FBDB1";

const rays = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2, w = (Math.PI / 14) * 0.55, R = 130, cx = 52, cy = 46;
  const p = (t) => `${(cx + R * Math.cos(t)).toFixed(1)},${(cy + R * Math.sin(t)).toFixed(1)}`;
  return `<polygon points="${cx},${cy} ${p(a - w)} ${p(a + w)}"/>`;
}).join("");
const leaves = `
  <g fill="#FFFFFF" opacity=".16">${rays}</g>
  <circle cx="52" cy="46" r="46" fill="url(#glow)"/>
  <g fill="#E9FFF8" opacity=".55"><circle cx="100" cy="18" r="3.2"/><circle cx="110" cy="32" r="1.8"/><circle cx="14" cy="96" r="2"/></g>`;

/** Full icon: rounded teal tile + toucan. `pad` shrinks the bird for maskable/adaptive safe zones. */
const iconSvg = ({ bg = true, pad = 0, round = true, bird = true } = {}) => {
  const s = 1 - pad;
  const off = (120 * pad) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  ${bg ? `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TILE_TOP}"/><stop offset="1" stop-color="${TILE_BOTTOM}"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#FFF7B8" stop-opacity=".75"/><stop offset="1" stop-color="#FFF7B8" stop-opacity="0"/></radialGradient><clipPath id="tile"><rect width="120" height="120" rx="${round ? 28 : 0}"/></clipPath></defs><g clip-path="url(#tile)">
  <rect width="120" height="120" rx="${round ? 28 : 0}" fill="url(#g)"/>${leaves}` : ""}
  ${bird ? `<g transform="translate(${off} ${off}) scale(${s})">${toucan}</g>` : ""}${bg ? "</g>" : ""}
</svg>`;
};

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${toucan}</svg>`;
fs.mkdirSync("public/brand", { recursive: true });
fs.writeFileSync("public/brand/toucan.svg", logoSvg);
fs.writeFileSync("public/icons/icon.svg", iconSvg());

const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const page = await b.newPage();
const render = async (svg, size, out) => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
};
await render(iconSvg(), 512, "public/icons/icon-512.png");
await render(iconSvg(), 192, "public/icons/icon-192.png");
await render(iconSvg({ round: false, pad: 0.2 }), 512, "public/icons/icon-maskable-512.png");
await render(iconSvg({ round: false }), 180, "public/icons/apple-touch-icon.png");
await render(iconSvg(), 32, "public/icons/favicon-32.png");
await render(iconSvg({ round: false }), 1024, "mobile/assets/icon.png");
await render(iconSvg({ bg: false, pad: 0.4 }), 1024, "mobile/assets/android-icon-foreground.png");
await render(iconSvg({ round: false, bird: false }), 1024, "mobile/assets/android-icon-background.png");
await render(iconSvg(), 512, "mobile/assets/favicon.png");
await render(iconSvg({ bg: false, pad: 0.1 }), 1024, "mobile/assets/splash-icon.png");
// landing page
await render(iconSvg(), 192, "site/img/icon-192.png");
await render(iconSvg({ round: false }), 180, "site/img/apple-touch-icon.png");
await render(iconSvg(), 32, "site/img/favicon-32.png");
fs.copyFileSync("public/brand/toucan.svg", "site/img/toucan.svg");
// store listings (square, no rounded corners: the stores apply their own mask)
await render(iconSvg({ round: false }), 1024, "store/assets/app-store-icon-1024.png");
await render(iconSvg({ round: false }), 512, "store/assets/play-store-icon-512.png");
await render(iconSvg(), 512, "store/assets/icon-512.png");
await render(iconSvg({ bg: false, pad: 0.4 }), 512, "store/assets/android-adaptive-foreground.png");
await b.close();
console.log("Icons written.");
