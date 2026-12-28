/**
 * Word recognition for the speech games.
 *
 * Three ways to hear a child, best first:
 *  1. "native": the Android/iOS app shell runs the system speech recognizer
 *     (expo-speech-recognition) and sends results into the page as `bb-stt`
 *     events. The page must not open the microphone itself meanwhile.
 *  2. "web": the browser's SpeechRecognition (Chrome, Edge, Safari).
 *  3. "voice": no recognizer, only a loudness check (any clear try counts).
 *
 * Results are compared generously with the target word, because children who
 * are still learning a sound rarely say it perfectly.
 */
import type { Lang } from "../data/i18n";
import { micSupported, startMic } from "./mic";

export type HearMode = "native" | "web" | "voice" | "none";
export type HearOutcome = "match" | "nomatch" | "silent" | "unavailable";
export interface HearResult { outcome: HearOutcome; heard: string; recording: string | null; mode: HearMode }

const LOCALE: Record<Lang, string> = { en: "en-US", de: "de-DE", bs: "bs-BA" };

type NativeWin = Window & {
  __BB_NATIVE_STT?: boolean;
  ReactNativeWebView?: { postMessage: (msg: string) => void };
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
};
const w = (typeof window === "undefined" ? {} : window) as NativeWin;

let webBroken = false;
let nativeBroken = false;

export function hearMode(): HearMode {
  if (w.__BB_NATIVE_STT && w.ReactNativeWebView && !nativeBroken) return "native";
  if ((w.SpeechRecognition || w.webkitSpeechRecognition) && !webBroken && navigator.onLine !== false) return "web";
  if (micSupported()) return "voice";
  return "none";
}

/* ------------------------------- matching ------------------------------- */

const FILLERS: Record<Lang, string[]> = {
  en: ["a", "an", "the", "it", "is", "its", "this", "that", "my"],
  de: ["der", "die", "das", "ein", "eine", "einen", "ist", "das"],
  bs: ["to", "je", "ovo", "jedan", "jedna", "jedno"],
};

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "dj")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function lev(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

const similar = (a: string, b: string) => {
  const ca = a.replace(/ /g, ""), cb = b.replace(/ /g, "");
  if (!ca || !cb) return 0;
  if (ca === cb) return 1;
  // Compounds ("teddybar" vs "teddy") and plurals count when one contains the other.
  if (cb.length >= 3 && ca.includes(cb)) return 0.9;
  return 1 - lev(ca, cb) / Math.max(ca.length, cb.length);
};

/** True when one of the heard phrases is close enough to one of the target words. */
export function matchesTarget(heard: string[], targets: string[], lang: Lang): boolean {
  const fill = new Set(FILLERS[lang]);
  const goals = targets.map(normalize).filter(Boolean);
  for (const phrase of heard) {
    const tokens = normalize(phrase).split(" ").filter((t) => t && !fill.has(t));
    if (!tokens.length) continue;
    for (const goal of goals) {
      const size = goal.split(" ").length;
      // Short words must be (nearly) exact: "fun" is not "sun". Longer words allow a small slip.
      const need = goal.replace(/ /g, "").length <= 4 ? 0.75 : 0.7;
      if (similar(tokens.join(" "), goal) >= need) return true;
      for (let i = 0; i + size <= tokens.length; i++) {
        if (similar(tokens.slice(i, i + size).join(" "), goal) >= need) return true;
      }
    }
  }
  return false;
}

/* ------------------------------- listening ------------------------------- */

export interface HearSession { result: Promise<HearResult>; cancel: () => void }

interface HearOpts {
  lang: Lang;
  targets: string[];
  maxMs?: number;
  record?: boolean;
  onLevel?: (level: number) => void;
}

/** Listens for one word and judges it. Always resolves, never throws. */
export function hearWord(opts: HearOpts): HearSession {
  const mode = hearMode();
  if (mode === "native") return hearNative(opts);
  if (mode === "web") return hearWeb(opts);
  if (mode === "voice") return hearVoice(opts);
  return { result: Promise.resolve({ outcome: "unavailable", heard: "", recording: null, mode }), cancel: () => undefined };
}

function hearNative({ lang, targets, maxMs = 6000, onLevel }: HearOpts): HearSession {
  let done = false;
  let finish: (r: HearResult) => void = () => undefined;
  const heard: string[] = [];
  const result = new Promise<HearResult>((resolve) => { finish = resolve; });
  const end = (outcome: HearOutcome) => {
    if (done) return;
    done = true;
    window.removeEventListener("bb-stt", onEvent as EventListener);
    window.clearTimeout(safety);
    onLevel?.(0);
    finish({ outcome, heard: heard[0] ?? "", recording: null, mode: "native" });
  };
  const onEvent = (e: CustomEvent<{ type: string; transcripts?: string[]; isFinal?: boolean; error?: string; level?: number }>) => {
    const d = e.detail ?? { type: "" };
    if (d.type === "level" && typeof d.level === "number") onLevel?.(Math.max(0, Math.min(1, (d.level + 1) / 9)));
    else if (d.type === "result" && d.transcripts?.length) {
      heard.unshift(...d.transcripts);
      if (matchesTarget(d.transcripts, targets, lang)) { post({ type: "stt-stop" }); end("match"); }
      else if (d.isFinal) end("nomatch");
    } else if (d.type === "error") {
      if (d.error === "no-speech" || d.error === "speech-timeout") end("silent");
      else if (d.error === "nomatch") end(heard.length ? "nomatch" : "silent");
      else if (d.error === "aborted") end(heard.length ? "nomatch" : "silent");
      else { nativeBroken = true; end("unavailable"); }
    } else if (d.type === "end") end(heard.length ? (matchesTarget(heard, targets, lang) ? "match" : "nomatch") : "silent");
  };
  const post = (msg: object) => {
    try { w.ReactNativeWebView?.postMessage(JSON.stringify(msg)); } catch { /* ignore */ }
  };
  window.addEventListener("bb-stt", onEvent as EventListener);
  const safety = window.setTimeout(() => { post({ type: "stt-stop" }); end(heard.length ? "nomatch" : "silent"); }, maxMs + 2500);
  post({ type: "stt-start", lang: LOCALE[lang], hints: targets });
  return { result, cancel: () => { post({ type: "stt-abort" }); end("silent"); } };
}

function hearWeb({ lang, targets, maxMs = 6000, record = true, onLevel }: HearOpts): HearSession {
  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  let done = false;
  let finish: (r: HearResult) => void = () => undefined;
  const heard: string[] = [];
  const result = new Promise<HearResult>((resolve) => { finish = resolve; });
  let meter: Awaited<ReturnType<typeof startMic>> = null;
  let raf = 0;
  let rec: any = null;

  const end = async (outcome: HearOutcome) => {
    if (done) return;
    done = true;
    window.clearTimeout(safety);
    cancelAnimationFrame(raf);
    onLevel?.(0);
    try { rec?.abort(); } catch { /* ignore */ }
    const recording = meter ? await meter.stop() : null;
    finish({ outcome, heard: heard[0] ?? "", recording, mode: "web" });
  };

  const safety = window.setTimeout(() => void end(heard.length ? "nomatch" : "silent"), maxMs);
  try {
    rec = new Rec();
    rec.lang = LOCALE[lang];
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.continuous = false;
    rec.onresult = (ev: any) => {
      const list: string[] = [];
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        for (let j = 0; j < ev.results[i].length; j++) list.push(ev.results[i][j].transcript);
      }
      heard.unshift(...list);
      if (matchesTarget(list, targets, lang)) void end("match");
    };
    rec.onerror = (ev: any) => {
      const err = ev?.error as string;
      if (err === "no-speech" || err === "aborted") void end(heard.length ? "nomatch" : "silent");
      else if (err === "language-not-supported" || err === "not-allowed" || err === "service-not-allowed" || err === "network") {
        webBroken = true;
        void end("unavailable");
      } else void end(heard.length ? "nomatch" : "silent");
    };
    rec.onend = () => void end(heard.length ? (matchesTarget(heard, targets, lang) ? "match" : "nomatch") : "silent");
    rec.start();
  } catch {
    webBroken = true;
    void end("unavailable");
  }

  // Level meter and "hear yourself" recording run alongside, where allowed.
  void startMic({ record }).then((s) => {
    if (done) { void s?.stop(); return; }
    meter = s;
    if (!s) return;
    const tick = () => { if (done) return; onLevel?.(s.level()); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  });

  return { result, cancel: () => void end("silent") };
}

/** No recognizer: a clear spoken try (voice, then a pause) counts as said. */
function hearVoice({ maxMs = 4200, record = true, onLevel }: HearOpts): HearSession {
  let cancelled = false;
  let raf = 0;
  let stopFn: (() => void) | null = null;
  const result = (async (): Promise<HearResult> => {
    const s = await startMic({ record });
    if (!s) return { outcome: "unavailable", heard: "", recording: null, mode: "voice" };
    return new Promise<HearResult>((resolve) => {
      const t0 = performance.now();
      let last = t0, voiced = 0, quiet = 0;
      const stop = (outcome: HearOutcome) => {
        cancelAnimationFrame(raf);
        onLevel?.(0);
        void s.stop().then((recording) => resolve({ outcome, heard: "", recording, mode: "voice" }));
      };
      stopFn = () => stop("silent");
      const tick = () => {
        if (cancelled) return stop("silent");
        const now = performance.now();
        const dt = now - last;
        last = now;
        const lvl = s.level();
        onLevel?.(lvl);
        if (lvl > 0.18) { voiced += dt; quiet = 0; } else if (voiced > 0) quiet += dt;
        if (voiced >= 300 && quiet > 650) return stop("match");
        if (now - t0 > maxMs) return stop(voiced >= 300 ? "match" : "silent");
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
  })();
  return { result, cancel: () => { cancelled = true; stopFn?.(); } };
}
