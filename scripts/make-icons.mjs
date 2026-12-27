#!/usr/bin/env node
/**
 * Babblebee app icons: Bibi the bee on a honey tile.
 * Writes public/icons/{icon.svg, *.png} and mobile/assets/{icon,android-icon-foreground,favicon,splash-icon}.png.
 * Needs Chrome (renders the SVG with playwright-core).
 */
import fs from "node:fs";
import { chromium } from "playwright-core";

const INK = "#5A3E2E";
const line = `stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"`;
const bee = `
  <g>
    <ellipse cx="30" cy="40" rx="18" ry="12" transform="rotate(-28 30 40)" fill="#E3F2F8" ${line}/>
    <ellipse cx="90" cy="40" rx="18" ry="12" transform="rotate(28 90 40)" fill="#E3F2F8" ${line}/>
    <path d="M49 36 Q43 20 35 16" fill="none" ${line}/><path d="M71 36 Q77 20 85 16" fill="none" ${line}/>
    <circle cx="35" cy="16" r="5.5" fill="#EE8C6E" ${line}/><circle cx="85" cy="16" r="5.5" fill="#EE8C6E" ${line}/>
    <clipPath id="b"><circle cx="60" cy="70" r="36"/></clipPath>
    <circle cx="60" cy="70" r="36" fill="#F4B942"/>
    <g clip-path="url(#b)"><rect x="20" y="86" width="80" height="9" fill="#8A5A3B"/><rect x="20" y="100" width="80" height="12" fill="#8A5A3B"/><ellipse cx="48" cy="46" rx="16" ry="9" fill="#FFE08A" opacity=".75"/></g>
    <circle cx="60" cy="70" r="36" fill="none" ${line} stroke-width="3.6"/>
    <ellipse cx="47" cy="61" rx="8" ry="9" fill="#fff" ${line} stroke-width="2.6"/><ellipse cx="73" cy="61" rx="8" ry="9" fill="#fff" ${line} stroke-width="2.6"/>
    <circle cx="48" cy="63" r="4.6" fill="${INK}"/><circle cx="72" cy="63" r="4.6" fill="${INK}"/>
    <circle cx="46.5" cy="60.5" r="1.7" fill="#fff"/><circle cx="70.5" cy="60.5" r="1.7" fill="#fff"/>
    <ellipse cx="37" cy="74" rx="6" ry="4" fill="#F2A7B8"/><ellipse cx="83" cy="74" rx="6" ry="4" fill="#F2A7B8"/>
    <path d="M51 73 Q60 82 69 73" fill="none" ${line}/>
  </g>`;
const hex = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
const comb = [[18, 22], [42, 22], [30, 43], [102, 92], [90, 113], [114, 113]].map(([x, y]) => `<polygon points="${hex(x, y, 12)}" fill="none" stroke="#FFE9A8" stroke-width="2" opacity=".7"/>`).join("");

/** Full icon: rounded honey tile + bee. `pad` shrinks the bee for maskable/adaptive safe zones. */
const iconSvg = ({ bg = true, pad = 0, round = true } = {}) => {
  const s = 1 - pad;
  const off = (120 * pad) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  ${bg ? `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A6"/><stop offset="1" stop-color="#F6C25A"/></linearGradient></defs>
  <rect width="120" height="120" rx="${round ? 28 : 0}" fill="url(#g)"/>${comb}` : ""}
  <g transform="translate(${off + 120 * s * 0.04} ${off + 120 * s * 0.05}) scale(${s * 0.92})">${bee}</g>
</svg>`;
};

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
await render(iconSvg({ bg: false, pad: 0.34 }), 1024, "mobile/assets/android-icon-foreground.png");
await render(iconSvg(), 512, "mobile/assets/favicon.png");
await render(iconSvg({ bg: false, pad: 0.1 }), 1024, "mobile/assets/splash-icon.png");
await b.close();
console.log("Icons written.");
