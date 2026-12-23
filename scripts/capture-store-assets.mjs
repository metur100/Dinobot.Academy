import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const APP = process.env.STORE_APP_URL || "http://127.0.0.1:4173/";
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = path.resolve(".tools/store-raw");
fs.mkdirSync(OUT, { recursive: true });
const STATES = ["home", "category", "animals", "words", "numbers", "letters", "balloons", "settings"];
const VIEWPORTS = [
  { name: "apple-phone", width: 390, height: 844 },
  { name: "google-phone", width: 360, height: 640 },
  { name: "apple-tablet", width: 768, height: 1024 },
  { name: "google-tablet", width: 600, height: 960 },
];
const STARS = {
  animals: 3, echo: 1, cloudHop: 2, letterTrain: 2, memory: 2, shapeSorter: 2, balloons: 2,
  "fw-fruits": 3, "fw-vegetables": 2, "fw-treats": 1, "an-farm-find": 3, "an-memory": 2, "let-hunt-1": 3,
  "num-apples": 3, "num-ducks": 2, "sh-friends": 2, "ma-farm": 3, "lo-pattern-animals": 2, "wo-kitchen": 2,
  "cr-farm": 2, "fu-bubbles": 2, "fu-find-friends": 2,
};

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--autoplay-policy=no-user-gesture-required"] });
let problems = 0;
for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text()); });
  const wait = (ms) => page.waitForTimeout(ms);
  async function seed() {
    await page.goto(APP, { waitUntil: "networkidle" });
    await page.evaluate((stars) => {
      localStorage.clear();
      localStorage.setItem("pippity-language", "en");
      localStorage.setItem("learnplay-stars-v3", JSON.stringify(stars));
    }, STARS);
    await page.reload({ waitUntil: "networkidle" });
    await wait(300);
  }
  async function openGame(group, index) {
    await page.locator(".category-card").nth(group).click(); await wait(180);
    await page.locator(".game-tile").nth(index).click(); await wait(780);
  }
  async function report(state) {
    const r = await page.evaluate(() => {
      const vw = innerWidth, vh = innerHeight;
      const bad = [];
      for (const el of document.querySelectorAll("button:not(.pop-item), h1, h2, .game-main, .game-heading, .category-card, .game-tile, .home-main, .settings-panel, .quiz-stage, .count-stage, .spell-stage")) {
        if (!(el instanceof HTMLElement)) continue;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || !el.getClientRects().length) continue;
        if (el.closest(".ambient-bg, .fx-layer, .exit-modal, .settings-backdrop, .celebration")) continue;
        const b = el.getBoundingClientRect();
        if (b.width < 3 || b.height < 3) continue;
        if (b.bottom > vh + 1 || b.right > vw + 1 || b.left < -1 || b.top < -1) bad.push(String(el.className).slice(0, 30));
      }
      return { vw, vh, rootSH: document.documentElement.scrollHeight, mainSH: document.querySelector(".game-main")?.scrollHeight, mainCH: document.querySelector(".game-main")?.clientHeight, bad: [...new Set(bad)] };
    });
    if (r.rootSH > vp.height + 1 || (r.mainSH && r.mainSH > r.mainCH + 1) || r.bad.length) { problems++; console.log("LAYOUT PROBLEM", vp.name, state, JSON.stringify(r)); }
  }
  for (const state of STATES) {
    await seed();
    if (state === "home") { /* ready */ }
    else if (state === "category") { await page.locator(".category-card").nth(0).click(); await wait(260); }
    else if (state === "animals") { await openGame(1, 0); await page.locator(".activity-go").click(); await wait(850); }
    else if (state === "words") { await openGame(0, 0); await wait(900); }
    else if (state === "numbers") { await openGame(3, 1); await wait(900); }
    else if (state === "letters") {
      await openGame(2, 8); await wait(700);
      const text = await page.locator(".spell-slots").getAttribute("aria-label");
      const letters = Array.from((text || "").toUpperCase()).filter((ch) => /[\p{L}\p{N}]/u.test(ch));
      for (const ch of letters.slice(0, 2)) {
        const tile = page.locator('.spell-tile[aria-label="' + ch + '"]').first();
        if (await tile.count()) { await tile.click(); await wait(130); }
      }
      await wait(160);
    }
    else if (state === "balloons") {
      await openGame(9, 2); await wait(1300);
      for (let n = 0; n < 3; n++) { await page.evaluate(() => document.querySelector(".pop-item")?.click()); await wait(110); }
      await page.evaluate(() => document.querySelector(".pop-item")?.click());
      await wait(90);
    }
    else if (state === "settings") { await page.locator(".icon-button--settings").click(); await wait(350); }
    await report(state);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-${state}.png`) });
  }
  if (errors.length) { problems++; console.log("ERRORS", vp.name, errors.slice(0, 5)); }
  console.log("CAPTURED", vp.name, "errors", errors.length);
  await ctx.close();
}
await browser.close();
console.log("store raw captures done; problems:", problems);
if (problems) process.exitCode = 1;
