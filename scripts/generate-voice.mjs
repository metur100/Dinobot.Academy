/**
 * Generates missing voice clips for the bundled offline voice pack (Node version
 * of generate_voice.py, same voices, file names and manifest format).
 *
 *   node scripts/generate-voice.mjs          # only missing clips
 *   node scripts/generate-voice.mjs --force  # regenerate everything
 *
 * Needs network access during generation only. The app plays the committed MP3s.
 * Check your TTS provider's terms before shipping generated voices commercially.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "src/data/voice-source.json");
const MANIFEST = path.join(ROOT, "src/data/voiceManifest.json");
const OUT = path.join(ROOT, "public/audio/voice");
const FORCE = process.argv.includes("--force");

const VOICES = {
  en: { voice: "en-US-AvaNeural", rate: "-2%", pitch: "+3Hz" },
  de: { voice: "de-DE-KatjaNeural", rate: "-2%", pitch: "+2Hz" },
  bs: { voice: "bs-BA-VesnaNeural", rate: "+5%", pitch: "+0Hz" },
};

const safeName = (key) => key.toLowerCase().replace(/[^a-z0-9_.-]/g, "_");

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
    if (!FORCE && fs.existsSync(file) && fs.statSync(file).size > 1000) return;
    jobs.push({ lang, key, text, file });
  };
  for (const [key, values] of Object.entries(src.lines)) add(key, values[lang]);
  for (const [id, values] of Object.entries(src.vocab)) add(`word.${id}`, values[lang]);
  (src.numbers[lang] || []).forEach((word, i) => add(`number.${i + 1}`, word));
}

console.log(`${jobs.length} clip(s) to generate`);
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "bb-voice-"));

async function synth(job, slot) {
  const style = VOICES[job.lang];
  const dir = path.join(tmpRoot, String(slot));
  fs.mkdirSync(dir, { recursive: true });
  for (let attempt = 0; attempt < 4; attempt++) {
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(style.voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioFilePath } = await tts.toFile(dir, job.text, { rate: style.rate, pitch: style.pitch });
      if (fs.statSync(audioFilePath).size < 500) throw new Error("empty clip");
      fs.mkdirSync(path.dirname(job.file), { recursive: true });
      fs.copyFileSync(audioFilePath, job.file);
      return;
    } catch (err) {
      if (attempt === 3) throw new Error(`${job.lang}/${job.key}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    } finally {
      tts.close();
    }
  }
}

let next = 0;
let done = 0;
const failures = [];
await Promise.all(Array.from({ length: 4 }, async (_, slot) => {
  while (next < jobs.length) {
    const job = jobs[next++];
    try {
      await synth(job, slot);
    } catch (err) {
      failures.push(err.message);
      delete manifest[job.lang][job.key];
    }
    done++;
    if (done % 20 === 0 || done === jobs.length) console.log(`${done}/${jobs.length}`);
  }
}));

fs.rmSync(tmpRoot, { recursive: true, force: true });
const sorted = Object.fromEntries(Object.entries(manifest).map(([lang, map]) => [lang, Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)))]));
fs.writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
if (failures.length) {
  console.error(`${failures.length} failed:\n${failures.join("\n")}`);
  process.exitCode = 1;
} else console.log("Voice pack up to date.");
