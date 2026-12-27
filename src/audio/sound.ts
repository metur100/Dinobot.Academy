// Gentle sounds are synthesized locally with Web Audio; spoken prompts use the
// bundled original voice pack (public/audio/voice) with a device-voice fallback.

import type { Lang } from "../data/i18n";
import voiceData from "../data/voice-source.json";
import voiceManifest from "../data/voiceManifest.json";

export type SfxName =
  | "tap"
  | "success"
  | "soft"
  | "pop"
  | "sparkle"
  | "whoosh"
  | "flip"
  | "chomp"
  | "clap"
  | "paint"
  | "star"
  | "finish"
  | "whistle"
  | "rocket"
  | "lift"
  | "bump"
  | "snap"
  | "hint";

const MUTE_KEY = "pippity-sound";
const SPEED_KEY = "pippity-voice-speed";
const BASE = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let enabled = (() => {
  try {
    return localStorage.getItem(MUTE_KEY) !== "0";
  } catch {
    return true;
  }
})();
let voiceSpeed = (() => {
  try {
    const saved = Number(localStorage.getItem(SPEED_KEY));
    return Number.isFinite(saved) && saved >= 0.7 && saved <= 1.3 ? saved : 1;
  } catch {
    return 1;
  }
})();

/* ------------------------------- Synth helpers ------------------------------ */

const getCtx = (): AudioContext => {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    ctx = new AC() as AudioContext;
    master = ctx.createGain();
    master.gain.value = 0.65;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};

const getNoise = (c: AudioContext) => {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
};

type ToneOpts = {
  freq: number;
  to?: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
  attack?: number;
};

const tone = ({ freq, to, dur, type = "sine", gain = 0.06, delay = 0, attack = 8 }: ToneOpts) => {
  const c = getCtx();
  const t0 = c.currentTime + delay / 1000;
  const t1 = t0 + dur / 1000;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t1);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack / 1000);
  g.gain.exponentialRampToValueAtTime(0.0001, t1);
  osc.connect(g);
  g.connect(master!);
  osc.start(t0);
  osc.stop(t1 + 0.05);
};

type NoiseOpts = {
  dur: number;
  gain?: number;
  filter?: BiquadFilterType;
  freq?: number;
  to?: number;
  q?: number;
  delay?: number;
};

const noise = ({ dur, gain = 0.08, filter = "bandpass", freq = 1200, to, q = 1, delay = 0 }: NoiseOpts) => {
  const c = getCtx();
  const t0 = c.currentTime + delay / 1000;
  const t1 = t0 + dur / 1000;
  const src = c.createBufferSource();
  src.buffer = getNoise(c);
  const f = c.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t0);
  if (to) f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t1);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t1);
  src.connect(f);
  f.connect(g);
  g.connect(master!);
  src.start(t0, Math.random() * 0.4);
  src.stop(t1 + 0.05);
};

// C-major pentatonic: any combination sounds friendly.
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
const NOTE = (i: number) => NOTES[((i % NOTES.length) + NOTES.length) % NOTES.length];

const SFX: Record<SfxName, () => void> = {
  tap: () => tone({ freq: 620, to: 520, dur: 55, gain: 0.035 }),
  success: () => {
    tone({ freq: 659, dur: 120, type: "triangle", gain: 0.065 });
    tone({ freq: 988, dur: 190, type: "triangle", gain: 0.06, delay: 95 });
  },
  soft: () => {
    tone({ freq: 392, to: 330, dur: 220, type: "sine", gain: 0.045 });
    tone({ freq: 262, to: 247, dur: 250, type: "sine", gain: 0.022, delay: 130 });
  },
  pop: () => {
    noise({ dur: 80, gain: 0.2, filter: "bandpass", freq: 1700, to: 600, q: 0.9 });
    tone({ freq: 540, to: 140, dur: 90, gain: 0.06 });
  },
  sparkle: () => {
    for (let i = 0; i < 5; i++) tone({ freq: NOTE(5 + i), dur: 160, gain: 0.022, delay: i * 55 });
  },
  whoosh: () => noise({ dur: 380, gain: 0.13, filter: "bandpass", freq: 320, to: 2400, q: 1.1 }),
  flip: () => noise({ dur: 90, gain: 0.12, filter: "highpass", freq: 1800, to: 3800 }),
  chomp: () => {
    noise({ dur: 65, gain: 0.16, filter: "lowpass", freq: 1200 });
    noise({ dur: 65, gain: 0.13, filter: "lowpass", freq: 900, delay: 130 });
    tone({ freq: 160, to: 100, dur: 90, gain: 0.045, delay: 80 });
  },
  clap: () => {
    noise({ dur: 85, gain: 0.18, filter: "bandpass", freq: 1300, q: 0.8 });
    noise({ dur: 70, gain: 0.08, filter: "highpass", freq: 2600, delay: 35 });
  },
  paint: () => {
    noise({ dur: 105, gain: 0.1, filter: "bandpass", freq: 900, to: 420, q: 1.4 });
    tone({ freq: 300, to: 680, dur: 130, gain: 0.045, delay: 25 });
  },
  star: () => {
    tone({ freq: NOTE(3), dur: 180, type: "triangle", gain: 0.055 });
    tone({ freq: NOTE(5), dur: 240, type: "triangle", gain: 0.045, delay: 85 });
  },
  finish: () => {
    [0, 2, 4, 5].forEach((n, i) => tone({ freq: NOTE(n), dur: 170, type: "triangle", gain: 0.06, delay: i * 115 }));
    [0, 2, 4, 7].forEach((n) => tone({ freq: NOTE(n + 3), dur: 550, type: "triangle", gain: 0.035, delay: 520 }));
  },
  whistle: () => {
    [0, 420].forEach((d) => {
      tone({ freq: 880, to: 1040, dur: 340, type: "sine", gain: 0.035, delay: d, attack: 35 });
      tone({ freq: 1108, to: 1280, dur: 340, type: "sine", gain: 0.025, delay: d, attack: 35 });
    });
  },
  rocket: () => {
    noise({ dur: 1500, gain: 0.22, filter: "lowpass", freq: 160, to: 2000 });
    tone({ freq: 70, to: 240, dur: 1500, type: "triangle", gain: 0.045 });
  },
  lift: () => noise({ dur: 520, gain: 0.12, filter: "bandpass", freq: 300, to: 1800, q: 1.2 }),
  bump: () => {
    tone({ freq: 150, to: 95, dur: 200, gain: 0.09 });
    noise({ dur: 180, gain: 0.09, filter: "lowpass", freq: 500, to: 220 });
  },
  snap: () => {
    noise({ dur: 35, gain: 0.18, filter: "bandpass", freq: 2400, q: 2.5 });
    tone({ freq: 1100, to: 800, dur: 55, gain: 0.025 });
  },
  hint: () => [0, 2, 4].forEach((n, i) => tone({ freq: NOTE(n + 4), dur: 160, gain: 0.035, delay: i * 90 })),
};

const animalBuffers = new Map<string, AudioBuffer>();

/* --------------------------------- Voice pack -------------------------------- */

type VoiceLineMap = Record<string, Record<Lang, string>>;
type VoiceDict = Record<string, Record<Lang, string>>;
const lines = voiceData.lines as unknown as VoiceLineMap;
const vocab = voiceData.vocab as VoiceDict;
const countWords = voiceData.numbers as Record<Lang, string[]>;
const manifest = voiceManifest as Record<Lang, Record<string, string>>;


function fallbackText(key: string, lang: Lang): string {
  if (lines[key]) return lines[key][lang];
  if (key.startsWith("word.")) {
    const id = key.slice(5);
    return vocab[id]?.[lang] ?? id;
  }
  if (key.startsWith("number.")) {
    const i = Number(key.slice(7)) - 1;
    return countWords[lang]?.[i] ?? String(i + 1);
  }
  return key;
}

function voicePrefix(lang: Lang) {
  return lang === "de" ? ["de"] : lang === "bs" ? ["bs", "hr", "sr"] : ["en"];
}

function pickDeviceVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  if (!("speechSynthesis" in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  const prefixes = voicePrefix(lang);
  const matching = voices.filter((v) => prefixes.some((p) => v.lang.toLowerCase().startsWith(p)));
  const preferred =
    matching.find((v) => /google|samantha|ava|katja|seraphina|vesna|gabrijela/i.test(v.name)) ?? matching[0];
  return preferred;
}

function speakWithDevice(text: string, lang: Lang): Promise<void> {
  return new Promise((resolve) => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return resolve();
      const u = new SpeechSynthesisUtterance(text);
      const voice = pickDeviceVoice(lang);
      u.lang = voice?.lang ?? (lang === "de" ? "de-DE" : lang === "bs" ? "bs-BA" : "en-US");
      if (voice) u.voice = voice;
      u.rate = Math.max(0.55, Math.min(1.25, 0.9 * voiceSpeed));
      u.pitch = 1.12;
      const safety = window.setTimeout(resolve, 9000);
      u.onend = () => {
        window.clearTimeout(safety);
        resolve();
      };
      u.onerror = () => {
        window.clearTimeout(safety);
        resolve();
      };
      synth.speak(u);
    } catch {
      resolve();
    }
  });
}

let voiceAudio: HTMLAudioElement | null = null;
let voiceSource: AudioBufferSourceNode | null = null;
let voiceBufferGain: GainNode | null = null;
const voiceBuffers = new Map<string, AudioBuffer>();
let voiceRun = 0;
let voiceTimers: number[] = [];

function cancelVoice() {
  voiceRun++;
  voiceTimers.forEach((t) => window.clearTimeout(t));
  voiceTimers = [];
  if (voiceAudio) {
    try {
      voiceAudio.pause();
      voiceAudio.currentTime = 0;
    } catch {
      // ignore
    }
    voiceAudio = null;
  }
  if (voiceSource) {
    try {
      voiceSource.stop();
    } catch {
      // A source that has already finished cannot always be stopped again.
    }
    voiceSource = null;
  }
  if (voiceBufferGain) {
    try {
      voiceBufferGain.disconnect();
    } catch {
      // ignore
    }
    voiceBufferGain = null;
  }
  try {
    window.speechSynthesis?.cancel();
  } catch {
    // ignore
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(resolve, ms);
    voiceTimers.push(timer);
  });
}

/**
 * Prefer Web Audio for the bundled clips. The AudioContext is unlocked by the
 * first tap, so later prompts still work on iOS where delayed HTMLAudio.play()
 * calls can be blocked by autoplay policy. HTMLAudio remains the fallback.
 */
async function playBuffer(rel: string, run: number): Promise<boolean> {
  try {
    const c = getCtx();
    if (c.state === "suspended") {
      try {
        await c.resume();
      } catch {
        // Fall through to the HTMLAudio fallback below.
      }
    }
    if (c.state !== "running" || run !== voiceRun) return c.state === "running";

    const url = `${BASE}audio/voice/${rel}`;
    let buffer = voiceBuffers.get(url);
    if (!buffer) {
      const response = await fetch(url);
      if (!response.ok) return false;
      buffer = await c.decodeAudioData(await response.arrayBuffer());
      voiceBuffers.set(url, buffer);
    }
    if (run !== voiceRun || !enabled) return true;

    await new Promise<void>((resolve) => {
      const source = c.createBufferSource();
      const gain = c.createGain();
      source.buffer = buffer!;
      source.playbackRate.value = voiceSpeed;
      gain.gain.value = 0.95;
      source.connect(gain);
      gain.connect(c.destination);
      voiceSource = source;
      voiceBufferGain = gain;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        window.clearTimeout(safety);
        if (voiceSource === source) voiceSource = null;
        if (voiceBufferGain === gain) voiceBufferGain = null;
        try {
          gain.disconnect();
        } catch {
          // ignore
        }
        resolve();
      };
      source.onended = finish;
      const safety = window.setTimeout(() => {
        try {
          source.stop();
        } catch {
          // ignore
        }
        finish();
      }, 15000);
      source.start();
    });
    return true;
  } catch {
    return false;
  }
}

async function playOne(key: string, lang: Lang, run: number): Promise<void> {
  if (!enabled || run !== voiceRun) return;
  const rel = manifest[lang]?.[key];
  if (rel) {
    if (await playBuffer(rel, run)) return;
    if (!enabled || run !== voiceRun) return;
    await new Promise<void>((resolve) => {
      const audio = new Audio(`${BASE}audio/voice/${rel}`);
      audio.preload = "auto";
      audio.playbackRate = voiceSpeed;
      voiceAudio = audio;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        window.clearTimeout(safety);
        if (voiceAudio === audio) voiceAudio = null;
        resolve();
      };
      audio.onended = done;
      audio.onerror = done;
      const safety = window.setTimeout(done, 15000);
      audio.play().catch(() => {
        done();
        if (run === voiceRun) void speakWithDevice(fallbackText(key, lang), lang);
      });
    });
    return;
  }
  await speakWithDevice(fallbackText(key, lang), lang);
}

/* The clip that is playing now, so automatic prompts can wait for it instead of cutting it off. */
let playing = false;
let current: Promise<void> = Promise.resolve();
/** Bumped only by a real stop (leaving a game, muting): queued prompts are then dropped. */
let stopGen = 0;

function sayKeys(keys: string[], lang: Lang, gap = 70): Promise<void> {
  cancelVoice();
  if (!enabled || keys.length === 0) {
    playing = false;
    return Promise.resolve();
  }
  const run = voiceRun;
  playing = true;
  const job = (async () => {
    try {
      for (let i = 0; i < keys.length; i++) {
        if (!enabled || run !== voiceRun) return;
        await playOne(keys[i], lang, run);
        if (i < keys.length - 1) await wait(gap);
      }
    } finally {
      if (current === job) playing = false;
    }
  })();
  current = job;
  return job;
}

/**
 * Automatic prompts (next word, next round, an instruction) wait until the voice
 * that is playing has finished, so a word is never cut off in the middle.
 * Taps still use say(), which answers at once.
 */
async function cueKeys(keys: string[], lang: Lang, gap = 70): Promise<void> {
  const gen = stopGen;
  const until = Date.now() + 12000;
  let waited = false;
  while (playing && Date.now() < until) {
    waited = true;
    // Never wait on a clip that might not report its end: check again every 250 ms.
    await Promise.race([current, new Promise((r) => window.setTimeout(r, 250))]);
    if (gen !== stopGen) return;
  }
  if (waited) await new Promise((r) => window.setTimeout(r, 160));
  if (gen !== stopGen || !enabled) return;
  // Something new started during the short pause: wait for that too.
  if (playing) return cueKeys(keys, lang, gap);
  return sayKeys(keys, lang, gap);
}

function stopAll() {
  stopGen++;
  playing = false;
  cancelVoice();
}

/* --------------------------------- Public API -------------------------------- */

export const sounds = {
  isEnabled: () => enabled,
  getVoiceSpeed: () => voiceSpeed,

  setEnabled(v: boolean) {
    enabled = v;
    try {
      localStorage.setItem(MUTE_KEY, v ? "1" : "0");
    } catch {
      // ignore
    }
    if (!v) stopAll();
  },

  setVoiceSpeed(v: number) {
    voiceSpeed = Math.max(0.7, Math.min(1.3, v));
    try {
      localStorage.setItem(SPEED_KEY, String(voiceSpeed));
    } catch {
      // ignore
    }
    if (voiceAudio) voiceAudio.playbackRate = voiceSpeed;
    if (voiceSource) voiceSource.playbackRate.value = voiceSpeed;
  },

  /** A short, real CC0 animal recording (not synthesized speech). */
  animal(id: string) {
    if (!enabled) return;
    const url = `${BASE}audio/animals/${id}.mp3`;
    try {
      const c = getCtx();
      if (c.state === "running") {
        const cached = animalBuffers.get(url);
        if (cached) {
          const src = c.createBufferSource();
          src.buffer = cached;
          src.connect(c.destination);
          src.start();
          return;
        }
        void fetch(url)
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("animal sound missing"))))
          .then((data) => c.decodeAudioData(data))
          .then((buf) => {
            animalBuffers.set(url, buf);
            if (!enabled) return;
            const src = c.createBufferSource();
            src.buffer = buf;
            src.connect(c.destination);
            src.start();
          })
          .catch(() => {
            const audio = new Audio(url);
            void audio.play().catch(() => undefined);
          });
        return;
      }
    } catch {
      // fall through to HTMLAudio
    }
    try {
      const audio = new Audio(url);
      void audio.play().catch(() => undefined);
    } catch {
      // ignore
    }
  },

  /** Friendly tuned percussion for Echo Pals and Music Pals. */
  instrument(pad: number, world = 0) {
    if (!enabled) return;
    try {
      const notes = [392, 440, 523.25, 659.25];
      const types: OscillatorType[] = ["triangle", "sine", "triangle", "sine"];
      const i = ((pad % 4) + 4) % 4;
      const lifts = [1, 1.06, 1.122, 1.26];
      const freq = notes[i] * lifts[world % 4];
      tone({ freq, dur: 380, type: types[i], gain: 0.075 });
      tone({ freq: freq * 2, dur: 150, type: "sine", gain: 0.024, delay: 8 });
    } catch {
      // ignore
    }
  },

  unlock() {
    try {
      getCtx();
    } catch {
      // ignore
    }
  },

  play(name: SfxName) {
    if (!enabled) return;
    try {
      SFX[name]();
      // The visual effects layer listens for these tiny events, so chimes and
      // sparkles arrive together in every game without duplicating feedback code.
      window.dispatchEvent(new CustomEvent("tala:feedback", { detail: { name } }));
    } catch {
      // Audio is optional; never interrupt play.
    }
  },

  say(key: string, lang: Lang) {
    void sayKeys([key], lang);
  },

  sayKeys(keys: string[], lang: Lang, gap = 70) {
    void sayKeys(keys, lang, gap);
  },

  /** Like say(), but resolves when the clip has finished playing. */
  sayAsync(key: string, lang: Lang): Promise<void> {
    return sayKeys([key], lang);
  },

  /** Automatic prompt: waits for the current voice to finish instead of cutting it off. */
  cue(key: string, lang: Lang) {
    void cueKeys([key], lang);
  },

  cueKeys(keys: string[], lang: Lang, gap = 70) {
    void cueKeys(keys, lang, gap);
  },

  /** Like cue(), but resolves when the prompt has finished playing. */
  cueAsync(key: string, lang: Lang): Promise<void> {
    return cueKeys([key], lang);
  },

  /** True while a voice clip is playing. */
  isSpeaking: () => playing,

  speak(text: string, lang: Lang) {
    cancelVoice();
    playing = false;
    if (!enabled) return;
    void speakWithDevice(text, lang);
  },

  /** Xylophone note: index on the C-major scale starting at middle C (0..7). */
  note(i: number) {
    if (!enabled) return;
    try {
      const SCALE = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25, 587.33, 659.25];
      const f = SCALE[Math.max(0, Math.min(SCALE.length - 1, i))];
      tone({ freq: f, dur: 900, type: "sine", gain: 0.09, attack: 4 });
      tone({ freq: f * 2, dur: 380, type: "triangle", gain: 0.025, attack: 3 });
      tone({ freq: f * 4.2, dur: 120, type: "sine", gain: 0.012, attack: 2 });
    } catch {
      // Audio is optional.
    }
  },

  stopVoice: stopAll,
};
