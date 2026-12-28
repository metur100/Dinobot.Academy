/**
 * Store screenshots for Google Play and the App Store, in EN, DE and BS.
 * Captures real app screens from `vite preview` and frames them with a caption.
 *
 *   npm run build && npx vite preview --port 4319 --strictPort
 *   node scripts/store-shots.mjs [--lang en] [--format play-phone]
 *
 * Writes store/screenshots/<format>/<lang>/NN-name.png and
 * store/assets/feature-graphic-1024x500.png. Needs Chrome installed.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const URL = process.env.SHOTS_URL || "http://localhost:4319/";
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const args = process.argv.slice(2);
const pick = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : null);

// Output size = css × scale. caption = height of the caption band (css px).
const FORMATS = {
  "play-phone": { css: [540, 960], scale: 2, caption: 210, appW: 390 },
  "play-tablet": { css: [800, 1280], scale: 2, caption: 250, appW: 820 },
  "apple-phone": { css: [440, 956], scale: 3, caption: 205, appW: 390 },
  "apple-phone-63": { css: [402, 874], scale: 3, caption: 190, appW: 390 },
  "apple-tablet": { css: [1032, 1376], scale: 2, caption: 260, appW: 1024 },
};

const CAPTIONS = {
  home: {
    en: ["60+ games in 10 worlds", "Talk, letters, numbers, puzzles & more"],
    de: ["60+ Spiele in 10 Welten", "Sprechen, Buchstaben, Zahlen, Rätsel & mehr"],
    bs: ["60+ igara u 10 svjetova", "Govor, slova, brojevi, zagonetke i više"],
  },
  say: {
    en: ["Say it out loud", "Every letter with real words and pictures"],
    de: ["Laut für Laut sprechen", "Jeder Buchstabe mit echten Wörtern und Bildern"],
    bs: ["Reci to naglas", "Svako slovo uz prave riječi i slike"],
  },
  fly: {
    en: ["Sing and fly", "Playful warm-ups for lips and breath"],
    de: ["Singen und fliegen", "Spielerisches Training für Lippen und Atem"],
    bs: ["Pjevaj i leti", "Zabavne vježbe za usne i dah"],
  },
  hop: {
    en: ["Quick games for little hands", "Hop, catch, pop and race"],
    de: ["Schnelle Spiele für kleine Hände", "Hüpfen, fangen, Ballons platzen lassen"],
    bs: ["Brze igre za male ruke", "Skoči, uhvati, pukni balon"],
  },
  maze: {
    en: ["Puzzles that grow along", "Mazes, patterns, memory and more"],
    de: ["Rätsel, die mitwachsen", "Labyrinthe, Muster, Memo und mehr"],
    bs: ["Zagonetke koje rastu s djetetom", "Lavirinti, uzorci, memorija i više"],
  },
  album: {
    en: ["Stickers, stars & badges", "No ads, no accounts, works offline"],
    de: ["Sticker, Sterne & Abzeichen", "Keine Werbung, kein Konto, offline"],
    bs: ["Sličice, zvjezdice i značke", "Bez reklama, bez računa, radi offline"],
  },
};
const SCREENS = Object.keys(CAPTIONS);
const LANGS = ["en", "de", "bs"];

const font = (file) => `data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, "dist/assets", file)).toString("base64")}`;
const fontFile = (prefix) => fs.readdirSync(path.join(ROOT, "dist/assets")).find((f) => f.startsWith(prefix) && f.endsWith(".woff2"));
const FONT_CSS = `
@font-face{font-family:Fredoka;font-weight:300 700;src:url(${font(fontFile("fredoka-latin-"))}) format("woff2");unicode-range:U+0000-00FF,U+2013-2014,U+2018-201E}
@font-face{font-family:Fredoka;font-weight:300 700;src:url(${font(fontFile("fredoka-latin_ext-"))}) format("woff2");unicode-range:U+0100-02AF,U+1E00-1EFF}
@font-face{font-family:Nunito;font-weight:400 900;src:url(${font(fontFile("nunito-latin-"))}) format("woff2");unicode-range:U+0000-00FF,U+2013-2014,U+2018-201E}
@font-face{font-family:Nunito;font-weight:400 900;src:url(${font(fontFile("nunito-latin_ext-"))}) format("woff2");unicode-range:U+0100-02AF,U+1E00-1EFF}`;
const TOUCAN = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, "public/icons/icon.svg")).toString("base64")}`;

const STICKERS = ["cow", "pig", "sheep", "horse", "duck", "rabbit", "dog", "cat", "chicken", "lion", "whale", "butterfly", "unicorn", "rainbow"];

async function captureApp(browser, lang, fmt, screen) {
  const [w, h] = fmt.css;
  const boxW = Math.round(w * 0.84);
  const boxH = h - fmt.caption - Math.round(w * 0.07);
  const appH = Math.round((boxH * fmt.appW) / boxW);
  const dsf = (boxW * fmt.scale) / fmt.appW;
  const ctx = await browser.newContext({ viewport: { width: fmt.appW, height: appH }, deviceScaleFactor: dsf, locale: lang, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript(([l, stickers, withStickers]) => {
    localStorage.setItem("pippity-language", l);
    if (withStickers) localStorage.setItem("babblebee-progress-v1", JSON.stringify({ v: 1, stickers }));
  }, [lang, STICKERS, screen === "album"]);
  const wait = (ms) => page.waitForTimeout(ms);
  const click = async (sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.click({ force: true }); await wait(700); };
  const go = async () => {
    const g = page.locator(".kit-start .bb-next-btn, .game-main .bb-next-btn:not(.hop-retry), .game-main .btn-primary.btn-large").first();
    if (await g.count()) { await g.click({ force: true }); await wait(900); }
  };
  const card = async (world, id) => { await click(`.bb-world-tile--${world}`); await click(`.bb-card:has(.mission-art--${id})`); };
  await page.goto(URL, { waitUntil: "networkidle" });
  await wait(1400);
  let settle = 1200;
  if (screen === "say") { await click(".bb-world-tile--sounds"); await click(".bb-sound-tile"); await click(".bb-card >> nth=0"); settle = 2600; }
  if (screen === "fly") { await card("mouth", "beeFlight"); await go(); settle = 2500; }
  if (screen === "hop") { await card("action", "cloudHop"); await go(); settle = 2500; }
  if (screen === "maze") { await card("think", "maze"); await go(); settle = 1500; }
  if (screen === "album") { await click(".bb-nav button >> nth=1"); }
  if (screen === "home") settle = 700;
  await wait(settle);
  const buf = await page.screenshot({ type: "png" });
  await ctx.close();
  return { buf, boxW, boxH };
}

function frameHtml(fmt, shot, [title, sub]) {
  const [w, h] = fmt.css;
  const titleSize = Math.round(w * (w > 700 ? 0.062 : 0.085));
  const subSize = Math.round(titleSize * 0.5);
  const radius = Math.round(w * 0.055);
  return `<!doctype html><html><head><style>${FONT_CSS}
*{margin:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:Fredoka,Nunito,sans-serif;
 background:radial-gradient(120% 70% at 85% 0%,#bff3e8 0%,rgba(191,243,232,0) 60%),radial-gradient(90% 60% at 0% 100%,#ffe2b8 0%,rgba(255,226,184,0) 65%),#fff7ea}
.blob{position:absolute;border-radius:50%;filter:blur(2px);opacity:.55}
.cap{position:absolute;left:0;right:0;top:0;height:${fmt.caption}px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 ${Math.round(w * 0.07)}px}
h1{font-weight:700;color:#3a2618;font-size:${titleSize}px;line-height:1.05;letter-spacing:-.01em}
p{margin-top:${Math.round(subSize * 0.55)}px;font-family:Nunito,sans-serif;font-weight:800;color:#1b8c83;font-size:${subSize}px;line-height:1.2}
.dev{position:absolute;left:50%;top:${fmt.caption}px;transform:translateX(-50%);width:${shot.boxW}px;height:${shot.boxH}px;border-radius:${radius}px;
 box-shadow:0 0 0 ${Math.max(5, Math.round(w * 0.014))}px #fff,0 ${Math.round(w * 0.03)}px ${Math.round(w * 0.07)}px rgba(80,50,20,.22);overflow:hidden;background:#fff}
.dev img{display:block;width:100%;height:100%}
</style></head><body>
<div class="blob" style="width:${w * 0.5}px;height:${w * 0.5}px;right:-${w * 0.18}px;top:${h * 0.38}px;background:#9cf0df"></div>
<div class="blob" style="width:${w * 0.4}px;height:${w * 0.4}px;left:-${w * 0.16}px;top:${h * 0.2}px;background:#ffd48a"></div>
<div class="cap"><h1>${title}</h1><p>${sub}</p></div>
<div class="dev"><img src="data:image/png;base64,${shot.buf.toString("base64")}"></div>
</body></html>`;
}

async function render(browser, html, [w, h], scale, file) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, type: "png" });
  await ctx.close();
}

function featureHtml() {
  const pics = ["lion", "strawberry", "balloon", "rainbow", "butterfly"].map((p) => {
    const f = path.join(ROOT, "public/icons/cozy", `${p}.svg`);
    return fs.existsSync(f) ? `data:image/svg+xml;base64,${fs.readFileSync(f).toString("base64")}` : null;
  }).filter(Boolean);
  const spots = [[690, 372, 88, -10], [878, 52, 80, 10], [890, 362, 84, 8], [722, 38, 72, -8], [545, 64, 64, 12]];
  return `<!doctype html><html><head><style>${FONT_CSS}
*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;font-family:Fredoka,sans-serif;
 background:radial-gradient(70% 90% at 25% 50%,#b4f5e8 0%,#5fd0c2 55%,#1fa197 100%)}
.rays{position:absolute;left:-260px;top:-370px;width:1240px;height:1240px;border-radius:50%;
 background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.13) 0 9deg,rgba(255,255,255,0) 9deg 18deg);
 -webkit-mask:radial-gradient(circle,#000 0,#000 30%,transparent 62%)}
.icon{position:absolute;left:70px;top:95px;width:310px;height:310px;border-radius:72px;box-shadow:0 22px 50px rgba(0,60,55,.35)}
.t{position:absolute;left:420px;top:150px;color:#fff;text-shadow:0 4px 0 rgba(0,80,72,.35)}
.t h1{font-size:118px;font-weight:700;line-height:1}
.t p{font-family:Nunito,sans-serif;font-weight:900;font-size:33px;margin-top:14px;color:#fffbe9}
.pic{position:absolute;filter:drop-shadow(0 8px 10px rgba(0,60,55,.25))}
</style></head><body><div class="rays"></div>
${pics.map((src, i) => `<img class="pic" src="${src}" style="left:${spots[i][0]}px;top:${spots[i][1]}px;width:${spots[i][2]}px;transform:rotate(${spots[i][3]}deg)">`).join("")}
<img class="icon" src="${TOUCAN}">
<div class="t"><h1>Tikitoo</h1><p>60+ learning games for kids 3–6</p></div>
</body></html>`;
}

// Large App Store artwork (5244×2950, 3840×1646): centred logo + title, pictures at the edges.
function artworkHtml(w, h) {
  const u = h / 100;
  const names = ["lion", "strawberry", "balloon", "rainbow", "butterfly", "giraffe", "lion", "strawberry"];
  const pics = names.map((p) => `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, "public/icons/cozy", `${p}.svg`)).toString("base64")}`);
  const spots = [[7, 12, 14, -10], [88, 9, 13, 10], [6, 74, 13, 8], [89, 72, 15, -8], [31, 81, 10, 12], [69, 6, 11, -6], [72, 82, 11, 6], [27, 5, 10, 8]];
  return `<!doctype html><html><head><style>${FONT_CSS}
*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:Fredoka,sans-serif;
 background:radial-gradient(60% 80% at 50% 50%,#b4f5e8 0%,#5fd0c2 55%,#1fa197 100%)}
.rays{position:absolute;left:50%;top:50%;width:${w * 1.6}px;height:${w * 1.6}px;transform:translate(-50%,-50%);border-radius:50%;
 background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.12) 0 7deg,rgba(255,255,255,0) 7deg 14deg);
 -webkit-mask:radial-gradient(circle,#000 0,#000 18%,transparent 45%)}
.g{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:${6 * u}px}
.icon{width:${44 * u}px;height:${44 * u}px;border-radius:${10 * u}px;box-shadow:0 ${3 * u}px ${7 * u}px rgba(0,60,55,.35)}
.t{color:#fff;text-shadow:0 ${0.8 * u}px 0 rgba(0,80,72,.35)}
.t h1{font-size:${25 * u}px;font-weight:700;line-height:1}
.t p{font-family:Nunito,sans-serif;font-weight:900;font-size:${6.6 * u}px;margin-top:${2.6 * u}px;color:#fffbe9}
.pic{position:absolute;filter:drop-shadow(0 ${1.4 * u}px ${1.8 * u}px rgba(0,60,55,.25))}
</style></head><body><div class="rays"></div>
${pics.map((src, i) => `<img class="pic" src="${src}" style="left:${spots[i][0]}%;top:${spots[i][1]}%;width:${spots[i][2] * u}px;transform:translate(-50%,0) rotate(${spots[i][3]}deg)">`).join("")}
<div class="g"><img class="icon" src="${TOUCAN}"><div class="t"><h1>Tikitoo</h1><p>60+ learning games for kids 3–6</p></div></div>
</body></html>`;
}

const browser = await chromium.launch({ executablePath: CHROME, args: ["--autoplay-policy=no-user-gesture-required"] });
const langs = pick("--lang") ? [pick("--lang")] : LANGS;
const formats = args.includes("--feature") || args.includes("--artwork") ? [] : pick("--format") ? [pick("--format")] : Object.keys(FORMATS);
for (const name of formats) {
  const fmt = FORMATS[name];
  for (const lang of langs) {
    for (const [i, screen] of SCREENS.entries()) {
      const shot = await captureApp(browser, lang, fmt, screen);
      const file = path.join(ROOT, "store/screenshots", name, lang, `${String(i + 1).padStart(2, "0")}-${screen}.png`);
      await render(browser, frameHtml(fmt, shot, CAPTIONS[screen][lang]), fmt.css, fmt.scale, file);
      console.log("ok", path.relative(ROOT, file));
    }
  }
}
if (!pick("--format") && !args.includes("--feature")) {
  for (const [w, h] of [[5244, 2950], [3840, 1646]]) {
    await render(browser, artworkHtml(w / 2, h / 2), [w / 2, h / 2], 2, path.join(ROOT, `store/assets/app-store-artwork-${w}x${h}.png`));
  }
}
if (!pick("--format") && !args.includes("--artwork")) await render(browser, featureHtml(), [1024, 500], 1, path.join(ROOT, "store/assets/feature-graphic-1024x500.png"));
await browser.close();
