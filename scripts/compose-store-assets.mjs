import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const RAW = path.join(ROOT, ".tools/store-raw");
const STORE = path.join(ROOT, "store");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const data = (file, mime) => `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
const fontF = data(path.join(ROOT, "public/fonts/fredoka-latin.woff2"), "font/woff2");
const fontN = data(path.join(ROOT, "public/fonts/nunito-latin.woff2"), "font/woff2");
const icon = data(path.join(ROOT, "public/icons/icon-512.png"), "image/png");

const SLIDES = [
  { key: "home", folder: "01-home", kicker: "10 WORLDS · 100 GAMES", headline: "Pick a world.<br><span class='hl'>Big pictures. Big fun.</span>", sub: "Ten illustrated worlds and one hundred games that fill the screen.", chips: ["100 games", "Ages 3–6", "Offline"], accent: "#FF9558", deep: "#B9612C", raw: "home" },
  { key: "category", folder: "02-categories", kicker: "TEN GAMES IN EVERY WORLD", headline: "One big shelf.<br><span class='hl'>Swipe to choose.</span>", sub: "Each world opens ten huge picture cards — the fun fills the screen.", chips: ["10 games each", "Big cards", "Swipe the shelf"], accent: "#31B594", deep: "#1B7F6D", raw: "category" },
  { key: "animals", folder: "03-animal-voices", kicker: "ANIMAL VOICES", headline: "Real animal<br><span class='hl'>calls.</span>", sub: "Twelve recordings. Animal sounds only — no spoken numbers.", chips: ["12 animals", "Real recordings", "No robot voice"], accent: "#3DBE9F", deep: "#217F71", raw: "animals" },
  { key: "words", folder: "04-first-words", kicker: "FIRST WORDS", headline: "One big picture.<br><span class='hl'>Tap the match.</span>", sub: "Listen to a word and choose from giant picture cards.", chips: ["Picture words", "3 languages", "Big tap targets"], accent: "#FF9558", deep: "#B9612C", raw: "words" },
  { key: "numbers", folder: "05-numbers", kicker: "NUMBERS & COUNTING", headline: "Count. Compare.<br><span class='hl'>Big number fun.</span>", sub: "Count fish, compare sides and choose numbers 1–10.", chips: ["Counting 1–10", "More & fewer", "Numbers & logic"], accent: "#8470EA", deep: "#5B46BA", raw: "numbers" },
  { key: "find", folder: "06-find-it", kicker: "FIND IT!", headline: "Big pictures.<br><span class='hl'>Sharp little eyes.</span>", sub: "Find the treats in a bold twelve-picture board.", chips: ["12-picture board", "8 rounds", "Listen & find"], accent: "#34B6C7", deep: "#1E7F90", raw: "find" },
  { key: "balloons", folder: "07-balloon-pop", kicker: "BRAIN & FUN", headline: "Float. Tap. Pop.<br><span class='hl'>Sparkle!</span>", sub: "Balloons rise from the bottom, pop with a burst and disappear.", chips: ["Rising balloons", "Pop effects", "8 fun games"], accent: "#49B5E8", deep: "#2776A7", raw: "balloons" },
  { key: "settings", folder: "08-settings", kicker: "FOR GROWN-UPS", headline: "Your language.<br><span class='hl'>Your pace.</span>", sub: "English, German or Bosnian, sound toggle and three voice speeds.", chips: ["3 languages", "3 voice speeds", "Sound on/off"], accent: "#7EAD5B", deep: "#577F39", raw: "settings" },
];

const TARGETS = [
  { raw: "apple-phone", folder: "apple-phone", W: 1290, H: 2796, pad: 92, logo: 92, brand: 70, tagline: 27, pill: 39, kicker: 33, kickerGap: 70, h1: 112, h1Gap: 26, sub: 40, subGap: 24, devW: 790, bezel: 14, radius: 64, bottom: 130, chip: 34, chipGap: 16, chipPad: "15px 30px", chipBottom: 44 },
  { raw: "google-phone", folder: "phone", W: 1080, H: 1920, pad: 64, logo: 70, brand: 50, tagline: 21, pill: 29, kicker: 25, kickerGap: 38, h1: 82, h1Gap: 18, sub: 30, subGap: 16, devW: 600, bezel: 12, radius: 50, bottom: 96, chip: 25, chipGap: 10, chipPad: "11px 21px", chipBottom: 32 },
  { raw: "apple-tablet", folder: "apple-tablet", W: 2048, H: 2732, pad: 150, logo: 120, brand: 96, tagline: 38, pill: 52, kicker: 40, kickerGap: 46, h1: 148, h1Gap: 30, sub: 54, subGap: 24, devW: 1280, bezel: 22, radius: 76, bottom: 140, chip: 42, chipGap: 18, chipPad: "18px 36px", chipBottom: 46 },
  { raw: "google-tablet", folder: "tablet", W: 1600, H: 2560, pad: 100, logo: 92, brand: 76, tagline: 31, pill: 40, kicker: 32, kickerGap: 34, h1: 114, h1Gap: 22, sub: 40, subGap: 20, devW: 1040, bezel: 18, radius: 62, bottom: 118, chip: 33, chipGap: 14, chipPad: "14px 28px", chipBottom: 38 },
];

const browser = await chromium.launch({ executablePath: CHROME, headless: true });

function cssBase() {
  return `
    @font-face { font-family: "Fredoka"; src: url("${fontF}") format("woff2"); font-weight: 400 700; font-display: swap; }
    @font-face { font-family: "Nunito"; src: url("${fontN}") format("woff2"); font-weight: 400 900; font-display: swap; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body { font-family: "Nunito", sans-serif; color: #443D50; }
    .screen { position: relative; overflow: hidden; background: #FFF9EF; isolation: isolate; }
    .screen::before { content: ""; position: absolute; z-index: -1; width: 56%; aspect-ratio: 1; border-radius: 50%; right: -18%; top: -14%; background: var(--accent); opacity: .14; }
    .screen::after { content: ""; position: absolute; z-index: -1; width: 48%; aspect-ratio: 1; border-radius: 50%; left: -20%; bottom: -13%; background: #FFE2BC; opacity: .8; }
    .blob-b { position: absolute; z-index: -1; right: 4%; bottom: 12%; width: 26%; aspect-ratio: 1; border-radius: 44% 56% 58% 42% / 48% 44% 56% 52%; background: var(--accent); opacity: .11; transform: rotate(18deg); }
    .screen { background: linear-gradient(155deg, #FFFCF6 0%, #FFF5E8 58%, #FFF0DF 100%); }
    .brandrow { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
    .brand { display: flex; align-items: center; gap: 0.9rem; }
    .brand img { border-radius: 25%; display: block; box-shadow: 0 8px 20px rgba(70, 50, 30, .12); }
    .brand-text { display: flex; flex-direction: column; gap: .06em; }
    .brand-name { font-family: "Fredoka"; font-weight: 600; line-height: .95; letter-spacing: -.03em; color: #443D50; }
    .brand-tag { font-family: "Nunito"; font-weight: 800; color: #85778E; letter-spacing: .02em; }
    .agepill { display: inline-flex; align-items: center; justify-content: center; border-radius: 999px; font-family: "Fredoka"; font-weight: 600; color: #5F5147; background: rgba(255,255,255,.82); border: 2px solid rgba(255,255,255,.95); box-shadow: 0 6px 16px rgba(100,75,50,.08); letter-spacing: .05em; white-space: nowrap; }
    .copy { display: flex; flex-direction: column; align-items: flex-start; }
    .kicker { font-family: "Nunito"; font-weight: 900; letter-spacing: .16em; color: var(--deep); line-height: 1; }
    .headline { font-family: "Fredoka"; font-weight: 600; color: #443D50; line-height: .98; letter-spacing: -.035em; margin: 0; }
    .headline .hl { color: var(--deep); }
    .sub { font-family: "Nunito"; font-weight: 650; color: #746680; line-height: 1.25; max-width: 94%; }
    .device { position: absolute; left: 50%; transform: translateX(-50%) rotate(-1.2deg); background: #443D50; overflow: hidden; box-shadow: 0 45px 90px rgba(70, 48, 40, .27), 0 10px 20px rgba(70, 48, 40, .18); z-index: 2; }
    .device::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 2px rgba(255,255,255,.18); pointer-events: none; }
    .device img { display: block; width: 100%; height: auto; }
    .chips { position: absolute; left: 0; right: 0; display: flex; justify-content: center; flex-wrap: nowrap; z-index: 3; }
    .chip { display: inline-flex; align-items: center; gap: .35em; background: rgba(255,253,247,.88); border: 2px solid rgba(255,255,255,.95); border-radius: 999px; box-shadow: 0 5px 14px rgba(100,75,50,.09); font-family: "Fredoka"; font-weight: 600; color: #615367; white-space: nowrap; }
    .chip::before { content: ""; width: .42em; height: .42em; border-radius: 50%; background: var(--accent); flex-shrink: 0; }
  `;
}

function slideHtml(t, slide) {
  const rawFile = path.join(RAW, `${t.raw}-${slide.raw}.png`);
  const raw = data(rawFile, "image/png");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${cssBase()}
    .screen { width: ${t.W}px; height: ${t.H}px; padding: ${t.pad}px ${t.pad}px 0; }
    .brandrow img.mark { width: ${t.logo}px; height: ${t.logo}px; }
    .brand-name { font-size: ${t.brand}px; }
    .brand-tag { font-size: ${t.tagline}px; }
    .agepill { font-size: ${t.pill}px; padding: .42em 1em; }
    .copy { margin-top: ${t.kickerGap}px; }
    .kicker { font-size: ${t.kicker}px; }
    .headline { font-size: ${t.h1}px; margin-top: ${t.h1Gap}px; }
    .sub { font-size: ${t.sub}px; margin-top: ${t.subGap}px; }
    .device { width: ${t.devW}px; bottom: ${t.bottom}px; border-radius: ${t.radius}px; padding: ${t.bezel}px; }
    .device img { border-radius: ${Math.max(8, t.radius - t.bezel)}px; }
    .chips { bottom: ${t.chipBottom}px; gap: ${t.chipGap}px; }
    .chip { font-size: ${t.chip}px; padding: ${t.chipPad}; }
  </style></head><body><div class="screen" style="--accent:${slide.accent};--deep:${slide.deep}">
    <div class="brandrow"><div class="brand"><img class="mark" src="${icon}" alt=""><div class="brand-text"><span class="brand-name">Learn &amp; Play</span><span class="brand-tag">Kids • 100 games</span></div></div><span class="agepill">AGES 3–6</span></div>
    <div class="copy"><div class="kicker">${slide.kicker}</div><h1 class="headline">${slide.headline}</h1><p class="sub">${slide.sub}</p></div>
    <div class="device"><img src="${raw}" alt=""></div>
    <div class="chips">${slide.chips.map((c) => `<span class="chip">${c}</span>`).join("")}</div>
    <span class="blob-b"></span>
  </div></body></html>`;
}

for (const t of TARGETS) {
  const dir = path.join(STORE, "screenshots", t.folder);
  fs.mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: t.W, height: t.H }, deviceScaleFactor: 1 });
  for (let i = 0; i < SLIDES.length; i++) {
    const slide = SLIDES[i];
    await page.setContent(slideHtml(t, slide), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(dir, `${slide.folder}.png`) });
  }
  await page.close();
  console.log("composed", t.folder, SLIDES.length);
}

// Feature graphic 1024x500 for Google Play and a 1200x630 social card.
function featureHtml(W, H, name) {
  const raw = data(path.join(RAW, "google-phone-home.png"), "image/png");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${cssBase()}
    body { width:${W}px; height:${H}px; overflow:hidden; }
    .fg { position:relative; width:${W}px; height:${H}px; overflow:hidden; background: linear-gradient(120deg, #FFF9EE 0%, #FFEFD9 60%, #FFE4CC 100%); display:flex; align-items:center; padding: 0 ${Math.round(W*.055)}px; }
    .fg::before { content:""; position:absolute; right:-9%; top:-38%; width:${H*.82}px; aspect-ratio:1; border-radius:50%; background:#FFD6A6; opacity:.7; }
    .fg::after { content:""; position:absolute; left:36%; bottom:-42%; width:${H*.7}px; aspect-ratio:1; border-radius:50%; background:#D3F0E2; opacity:.75; }
    .left { position:relative; z-index:2; display:flex; flex-direction:column; align-items:flex-start; width:60%; }
    .lockup { display:flex; align-items:center; gap:${H*.022}px; }
    .lockup img { width:${H*.13}px; height:${H*.13}px; border-radius:25%; box-shadow: 0 8px 18px rgba(70,50,30,.13); }
    .name { font-family:"Fredoka"; font-weight:600; font-size:${H*.18}px; line-height:.9; color:#443D50; letter-spacing:-.035em; }
    .tagline { margin-top:${H*.012}px; font-family:"Fredoka"; font-weight:600; font-size:${H*.058}px; color:#B96832; }
    .sub { margin-top:${H*.03}px; font-family:"Nunito"; font-weight:700; font-size:${H*.036}px; color:#746680; line-height:1.25; max-width:${W*.49}px; }
    .fgchips { display:flex; gap:${H*.022}px; margin-top:${H*.04}px; flex-wrap:wrap; }
    .fgchip { font-family:"Fredoka"; font-weight:600; font-size:${H*.032}px; color:#5D5165; background:rgba(255,255,255,.78); border:2px solid #fff; border-radius:999px; padding:${H*.016}px ${H*.03}px; display:inline-flex; align-items:center; gap:.35em; white-space:nowrap; }
    .fgchip::before { content:""; width:.4em; height:.4em; border-radius:50%; background:#E9965B; }
    .phone { position:absolute; z-index:3; right:${W*.06}px; top:${H*.085}px; width:${H*.235}px; padding:${H*.012}px; background:#443D50; border-radius:${H*.03}px; transform:rotate(5deg); box-shadow:0 24px 36px rgba(70,48,40,.24); }
    .phone img { display:block; width:100%; height:auto; border-radius:${H*.02}px; }
    .peek { position:absolute; z-index:2; right:${W*.255}px; top:${H*.31}px; width:${H*.16}px; padding:${H*.009}px; background:#fff; border-radius:${H*.026}px; transform:rotate(-8deg); box-shadow:0 14px 22px rgba(70,48,40,.18); overflow:hidden; }
    .peek img { width:100%; display:block; border-radius:${H*.018}px; }
    .sticker { position:absolute; z-index:4; right:${W*.04}px; top:${H*.05}px; width:${H*.138}px; aspect-ratio:1; border-radius:50%; background:#FFF6D6; box-shadow:0 8px 18px rgba(70,48,40,.14); display:grid; place-items:center; font-family:"Fredoka"; font-size:${H*.07}px; color:#E5A43D; transform:rotate(12deg); }
    .fgname { display:none; }
  </style></head><body><div class="fg">
    <div class="left"><div class="lockup"><img src="${icon}" alt=""><div><div class="name">Learn &amp; Play</div><div class="tagline">Kids • 100 games</div></div></div>
      <div class="sub">100 calm, one-screen learning games in ten categories. Real voices, real sounds. No ads, no accounts.</div>
      <div class="fgchips"><span class="fgchip">100 games</span><span class="fgchip">Ages 3–6</span><span class="fgchip">Offline</span><span class="fgchip">No ads</span></div>
    </div>
    <div class="phone"><img src="${raw}" alt=""></div>
    <div class="peek"><img src="${data(path.join(RAW, "google-phone-animals.png"), "image/png")}" alt=""></div>
    <div class="sticker">✦</div>
  </div></body></html>`;
}
for (const [file, W, H] of [["feature-graphic-1024x500.png", 1024, 500], ["og-image-1200x630.png", 1200, 630]]) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.setContent(featureHtml(W, H, file), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  fs.mkdirSync(path.join(STORE, "assets"), { recursive: true });
  await page.screenshot({ path: path.join(STORE, "assets", file) });
  await page.close();
  console.log("composed", file);
}
await browser.close();
console.log("marketing composition done");
