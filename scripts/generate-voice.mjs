/**
 * Generates the bundled offline voice pack with Azure AI Speech (commercially
 * licensed neural voices) and trims leading/trailing silence with ffmpeg.
 *
 *   npm run voice                            # only missing clips
 *   npm run voice -- --force                 # regenerate everything
 *   npm run voice -- --force --lang bs       # one language only
 *
 * Credentials (never commit them):
 *   AZURE_SPEECH_KEY + AZURE_SPEECH_REGION environment variables, or
 *   %USERPROFILE%/Tikitoo-signing/azure-speech.json  { "key": "...", "region": "westeurope" }
 *
 * Needs network access during generation only. The app plays the committed MP3s.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "src/data/voice-source.json");
const MANIFEST = path.join(ROOT, "src/data/voiceManifest.json");
const OUT = path.join(ROOT, "public/audio/voice");
const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const ONLY_LANG = args.includes("--lang") ? args[args.indexOf("--lang") + 1] : null;
const CONCURRENCY = Number(process.env.AZURE_SPEECH_CONCURRENCY || 4);

const VOICES = {
  en: { locale: "en-US", voice: "en-US-AvaNeural", rate: "-2%", pitch: "+3Hz" },
  de: { locale: "de-DE", voice: "de-DE-KatjaNeural", rate: "-2%", pitch: "+2Hz" },
  bs: { locale: "bs-BA", voice: "bs-BA-VesnaNeural", rate: "+5%", pitch: "+0Hz" },
};

function credentials() {
  let key = process.env.AZURE_SPEECH_KEY;
  let region = process.env.AZURE_SPEECH_REGION;
  const file = path.join(os.homedir(), "Tikitoo-signing", "azure-speech.json");
  if ((!key || !region) && fs.existsSync(file)) {
    const json = JSON.parse(fs.readFileSync(file, "utf8"));
    key ||= json.key;
    region ||= json.region;
  }
  if (!key || !region) {
    console.error(`Missing Azure Speech credentials. Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION or create ${file}`);
    process.exit(1);
  }
  return { key, region };
}

const FFMPEG = spawnSync("ffmpeg", ["-version"]).status === 0 ? "ffmpeg" : null;
const TRIM =
  "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB:detection=peak," +
  "areverse," +
  "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB:detection=peak," +
  "areverse";

const safeName = (key) => key.toLowerCase().replace(/[^a-z0-9_.-]/g, "_");
const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const src = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};

const jobs = [];
for (const lang of Object.keys(VOICES)) {
  manifest[lang] = manifest[lang] || {};
  const add = (key, text) => {
    if (!text) return;
    const rel = `${lang}/${safeName(key)}.mp3`;
    const file = path.join(OUT, rel);
    manifest[lang][key] = rel;
    if (ONLY_LANG && lang !== ONLY_LANG) return;
    if (!FORCE && fs.existsSync(file) && fs.statSync(file).size > 1000) return;
    jobs.push({ lang, key, text, file });
  };
  for (const [key, values] of Object.entries(src.lines)) add(key, values[lang]);
  for (const [id, values] of Object.entries(src.vocab)) add(`word.${id}`, values[lang]);
  (src.numbers[lang] || []).forEach((word, i) => add(`number.${i + 1}`, word));
}

console.log(`${jobs.length} clip(s) to generate`);
if (!jobs.length) process.exit(0);
if (!FFMPEG) console.warn("ffmpeg not found: clips will not be silence-trimmed.");

const { key: KEY, region: REGION } = credentials();
const ENDPOINT = `https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`;
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "tikitoo-voice-"));

async function synth(job) {
  const v = VOICES[job.lang];
  const ssml =
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${v.locale}">` +
    `<voice name="${v.voice}"><prosody rate="${v.rate}" pitch="${v.pitch}">${xml(job.text)}</prosody></voice></speak>`;
  for (let attempt = 0; attempt < 8; attempt++) {
    let res;
    try {
      res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": KEY,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
          "User-Agent": "tikitoo-voice-pack",
        },
        body: ssml,
      });
    } catch {
      await sleep(2000 * (attempt + 1));
      continue;
    }
    if (res.status === 401 || res.status === 403) {
      throw Object.assign(new Error(`Azure rejected the key (${res.status}). Check key and region.`), { fatal: true });
    }
    if (res.status === 429 || res.status >= 500) {
      const wait = Number(res.headers.get("retry-after")) * 1000 || 5000 * (attempt + 1);
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`${job.lang}/${job.key}: HTTP ${res.status} ${await res.text()}`);
    const audio = Buffer.from(await res.arrayBuffer());
    if (audio.length < 500) throw new Error(`${job.lang}/${job.key}: empty clip`);
    fs.mkdirSync(path.dirname(job.file), { recursive: true });
    const raw = path.join(tmpRoot, `${job.lang}-${safeName(job.key)}.mp3`);
    fs.writeFileSync(raw, audio);
    if (FFMPEG) {
      const r = spawnSync(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-af", TRIM, "-ar", "24000", "-ac", "1", "-b:a", "48k", job.file]);
      if (r.status === 0 && fs.existsSync(job.file) && fs.statSync(job.file).size > 500) return;
    }
    fs.copyFileSync(raw, job.file);
    return;
  }
  throw new Error(`${job.lang}/${job.key}: gave up after retries`);
}

let next = 0;
let done = 0;
let fatal = null;
const failures = [];
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (next < jobs.length && !fatal) {
    const job = jobs[next++];
    try {
      await synth(job);
    } catch (err) {
      if (err.fatal) fatal = err;
      failures.push(err.message);
      delete manifest[job.lang][job.key];
    }
    done++;
    if (done % 25 === 0 || done === jobs.length) console.log(`${done}/${jobs.length}`);
  }
}));

fs.rmSync(tmpRoot, { recursive: true, force: true });
if (fatal) {
  console.error(fatal.message);
  process.exit(1);
}
const sorted = Object.fromEntries(Object.entries(manifest).map(([lang, map]) => [lang, Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)))]));
fs.writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
if (failures.length) {
  console.error(`${failures.length} failed:\n${failures.slice(0, 20).join("\n")}`);
  process.exitCode = 1;
} else console.log("Voice pack up to date (Azure AI Speech).");
