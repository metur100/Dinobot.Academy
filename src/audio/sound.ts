// All sounds are synthesized with the Web Audio API => no audio files, no background music.

export type SfxName =
  | "tap"
  | "success"
  | "error"
  | "fanfare"
  | "tada"
  | "sparkle"
  | "star"
  | "pop"
  | "bigPop"
  | "squeak"
  | "inflate"
  | "chomp"
  | "yum"
  | "burp"
  | "whoosh"
  | "crash"
  | "coin"
  | "horn"
  | "heart"
  | "paint"
  | "magic"
  | "flip"
  | "snap"
  | "robotStep"
  | "bump"
  | "powerup"
  | "beepboop"
  | "blip"
  | "chug"
  | "whistle"
  | "countdown"
  | "liftoff"
  | "plop"
  | "fuel";

export type AnimalName =
  | "cow" | "dog" | "cat" | "sheep" | "pig" | "duck" | "horse" | "rooster"
  | "frog" | "lion" | "elephant" | "monkey" | "owl" | "bee" | "snake" | "mouse";

const MUTE_KEY = "dinobot-muted";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let enabled = (() => {
  try {
    return localStorage.getItem(MUTE_KEY) !== "1";
  } catch {
    return true;
  }
})();

const getCtx = () => {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    ctx = new AC() as AudioContext;
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};

const getNoise = (c: AudioContext) => {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
};

type ToneOpts = {
  freq: number;
  to?: number; // glide target
  dur: number; // ms
  type?: OscillatorType;
  gain?: number;
  delay?: number; // ms
  attack?: number; // ms
  vibrato?: number; // Hz depth
};

const tone = ({ freq, to, dur, type = "sine", gain = 0.08, delay = 0, attack = 8, vibrato }: ToneOpts) => {
  const c = getCtx();
  const t0 = c.currentTime + delay / 1000;
  const t1 = t0 + dur / 1000;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t1);
  if (vibrato) {
    const lfo = c.createOscillator();
    const lg = c.createGain();
    lfo.frequency.value = 7;
    lg.gain.value = vibrato;
    lfo.connect(lg);
    lg.connect(o.frequency);
    lfo.start(t0);
    lfo.stop(t1 + 0.05);
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack / 1000);
  g.gain.exponentialRampToValueAtTime(0.0001, t1);
  o.connect(g);
  g.connect(master!);
  o.start(t0);
  o.stop(t1 + 0.05);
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

const noise = ({ dur, gain = 0.1, filter = "bandpass", freq = 1200, to, q = 1, delay = 0 }: NoiseOpts) => {
  const c = getCtx();
  const t0 = c.currentTime + delay / 1000;
  const t1 = t0 + dur / 1000;
  const src = c.createBufferSource();
  src.buffer = getNoise(c);
  const f = c.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t0);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t1);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t1);
  src.connect(f);
  f.connect(g);
  g.connect(master!);
  src.start(t0, Math.random() * 0.5);
  src.stop(t1 + 0.05);
};

// C-major pentatonic: any combination sounds nice
const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.3];
const noteAt = (i: number) => NOTES[((i % NOTES.length) + NOTES.length) % NOTES.length];

const SFX: Record<SfxName, () => void> = {
  tap: () => tone({ freq: 700, to: 520, dur: 50, gain: 0.04 }),
  success: () => {
    tone({ freq: 784, dur: 110, type: "triangle", gain: 0.08 });
    tone({ freq: 1175, dur: 160, type: "triangle", gain: 0.08, delay: 90 });
  },
  error: () => tone({ freq: 330, to: 170, dur: 260, gain: 0.07, vibrato: 18 }), // soft "boing"
  fanfare: () => {
    [0, 2, 4, 5].forEach((n, i) => tone({ freq: noteAt(n), dur: 190, type: "triangle", gain: 0.08, delay: i * 120 }));
    [0, 2, 4].forEach((n) => tone({ freq: noteAt(n + 5), dur: 520, type: "triangle", gain: 0.05, delay: 500 }));
  },
  tada: () => {
    tone({ freq: 523, dur: 140, type: "square", gain: 0.04 });
    tone({ freq: 659, dur: 140, type: "square", gain: 0.04, delay: 110 });
    [523, 659, 784, 1047].forEach((f) => tone({ freq: f, dur: 700, type: "triangle", gain: 0.05, delay: 240 }));
    SFX.sparkle();
  },
  sparkle: () => {
    for (let i = 0; i < 7; i++) tone({ freq: noteAt(5 + Math.floor(Math.random() * 7)), dur: 160, gain: 0.035, delay: i * 55 });
  },
  star: () => [0, 2, 4, 7].forEach((n, i) => tone({ freq: noteAt(n + 3), dur: 200, type: "triangle", gain: 0.07, delay: i * 90 })),
  pop: () => {
    noise({ dur: 90, gain: 0.35, filter: "bandpass", freq: 1800, to: 500, q: 0.8 });
    tone({ freq: 620, to: 110, dur: 80, gain: 0.08 });
  },
  bigPop: () => {
    noise({ dur: 420, gain: 0.45, filter: "lowpass", freq: 3000, to: 150 });
    tone({ freq: 160, to: 40, dur: 300, gain: 0.18 });
    SFX.sparkle();
  },
  squeak: () => tone({ freq: 900, to: 1500, dur: 120, gain: 0.05, vibrato: 60 }), // rubbery wobble
  inflate: () => noise({ dur: 180, gain: 0.12, filter: "bandpass", freq: 500, to: 1400, q: 2 }),
  chomp: () => {
    noise({ dur: 70, gain: 0.25, filter: "lowpass", freq: 1400 });
    noise({ dur: 70, gain: 0.22, filter: "lowpass", freq: 1100, delay: 120 });
    noise({ dur: 60, gain: 0.18, filter: "lowpass", freq: 900, delay: 240 });
    tone({ freq: 140, to: 90, dur: 80, type: "square", gain: 0.03, delay: 120 });
  },
  yum: () => tone({ freq: 330, to: 520, dur: 380, gain: 0.07, vibrato: 12 }),
  burp: () => {
    tone({ freq: 110, to: 70, dur: 420, type: "sawtooth", gain: 0.06, vibrato: 14 });
    noise({ dur: 380, gain: 0.08, filter: "lowpass", freq: 400 });
  },
  whoosh: () => noise({ dur: 450, gain: 0.25, filter: "bandpass", freq: 300, to: 3000, q: 1.2 }),
  crash: () => {
    noise({ dur: 450, gain: 0.4, filter: "lowpass", freq: 4000, to: 200 });
    tone({ freq: 120, to: 40, dur: 350, gain: 0.2 });
    noise({ dur: 160, gain: 0.15, filter: "highpass", freq: 5000, delay: 60 }); // tinkle
  },
  coin: () => {
    tone({ freq: 988, dur: 70, type: "square", gain: 0.035 });
    tone({ freq: 1319, dur: 180, type: "square", gain: 0.035, delay: 70 });
  },
  horn: () => {
    // two detuned saws => big truck "HONK HONK"
    [0, 300].forEach((d) => {
      tone({ freq: 233, dur: 240, type: "sawtooth", gain: 0.05, delay: d, attack: 20 });
      tone({ freq: 294, dur: 240, type: "sawtooth", gain: 0.04, delay: d, attack: 20 });
    });
  },
  heart: () => [0, 4, 7].forEach((n, i) => tone({ freq: noteAt(n), to: noteAt(n) * 1.02, dur: 180, gain: 0.07, delay: i * 80 })),
  paint: () => {
    noise({ dur: 120, gain: 0.18, filter: "bandpass", freq: 900, to: 400, q: 1.5 });
    tone({ freq: 260 + Math.random() * 120, to: 900, dur: 150, gain: 0.07, delay: 30 }); // "bloop"
  },
  magic: () => {
    for (let i = 0; i < 12; i++) tone({ freq: noteAt(i), dur: 260, gain: 0.03, delay: i * 45 });
    tone({ freq: 1047, dur: 900, type: "triangle", gain: 0.04, delay: 520, vibrato: 8 });
  },
  flip: () => noise({ dur: 90, gain: 0.2, filter: "highpass", freq: 1800, to: 4000 }),
  snap: () => {
    noise({ dur: 30, gain: 0.3, filter: "bandpass", freq: 2500, q: 3 });
    tone({ freq: 1400, to: 900, dur: 50, type: "square", gain: 0.03 });
  },
  robotStep: () => {
    tone({ freq: 440, dur: 60, type: "square", gain: 0.03 });
    tone({ freq: 660, dur: 60, type: "square", gain: 0.03, delay: 70 });
  },
  bump: () => {
    tone({ freq: 140, to: 55, dur: 220, gain: 0.16 });
    noise({ dur: 120, gain: 0.2, filter: "lowpass", freq: 600 });
  },
  powerup: () => tone({ freq: 300, to: 1500, dur: 500, type: "square", gain: 0.035, vibrato: 30 }),
  beepboop: () => {
    for (let i = 0; i < 5; i++) tone({ freq: 400 + Math.random() * 700, dur: 70, type: "square", gain: 0.03, delay: i * 85 });
  },
  blip: () => tone({ freq: 880, dur: 60, type: "square", gain: 0.03 }),
  chug: () => {
    // "tschu-tschu": 4 steam puffs
    for (let i = 0; i < 4; i++) noise({ dur: 110, gain: 0.3 - i * 0.04, filter: "lowpass", freq: 700, to: 300, delay: i * 190 });
  },
  whistle: () => {
    [0, 520].forEach((d) => {
      tone({ freq: 880, dur: 420, type: "triangle", gain: 0.05, delay: d, attack: 40, vibrato: 6 });
      tone({ freq: 1108, dur: 420, type: "triangle", gain: 0.04, delay: d, attack: 40, vibrato: 6 });
    });
  },
  countdown: () => tone({ freq: 660, dur: 160, type: "square", gain: 0.04 }),
  liftoff: () => {
    noise({ dur: 2200, gain: 0.35, filter: "lowpass", freq: 180, to: 2400 });
    tone({ freq: 55, to: 220, dur: 2200, type: "sawtooth", gain: 0.05 });
  },
  plop: () => {
    tone({ freq: 320, to: 110, dur: 160, gain: 0.14 });
    noise({ dur: 60, gain: 0.15, filter: "lowpass", freq: 500 });
  },
  fuel: () => {
    for (let i = 0; i < 5; i++) tone({ freq: 380 + i * 120 + Math.random() * 60, to: 700 + i * 150, dur: 90, gain: 0.05, delay: i * 55 });
  },
};

// ---------------- animal voices (cartoon-style synth) ----------------
const ANIMALS: Record<AnimalName, () => void> = {
  cow: () => {
    tone({ freq: 150, to: 118, dur: 1000, type: "sawtooth", gain: 0.045, attack: 160, vibrato: 3 });
    tone({ freq: 300, to: 236, dur: 1000, type: "triangle", gain: 0.03, attack: 160 });
  },
  dog: () =>
    [0, 300].forEach((d) => {
      noise({ dur: 120, gain: 0.3, filter: "bandpass", freq: 900, q: 1.5, delay: d });
      tone({ freq: 340, to: 170, dur: 150, type: "square", gain: 0.05, delay: d });
    }),
  cat: () => {
    tone({ freq: 520, to: 920, dur: 260, type: "triangle", gain: 0.06, attack: 30 });
    tone({ freq: 920, to: 460, dur: 480, type: "triangle", gain: 0.06, delay: 250, vibrato: 12 });
  },
  sheep: () => {
    tone({ freq: 330, to: 300, dur: 800, type: "sawtooth", gain: 0.045, attack: 40, vibrato: 30 });
    tone({ freq: 660, to: 600, dur: 800, type: "triangle", gain: 0.02, attack: 40, vibrato: 30 });
  },
  pig: () =>
    [0, 170, 340].forEach((d) => {
      tone({ freq: 230, to: 150, dur: 120, type: "square", gain: 0.045, delay: d });
      noise({ dur: 120, gain: 0.15, filter: "bandpass", freq: 650, q: 4, delay: d });
    }),
  duck: () =>
    [0, 260].forEach((d) => {
      tone({ freq: 500, to: 380, dur: 150, type: "sawtooth", gain: 0.05, delay: d });
      noise({ dur: 150, gain: 0.18, filter: "bandpass", freq: 1300, q: 5, delay: d });
    }),
  horse: () => tone({ freq: 760, to: 380, dur: 900, type: "sawtooth", gain: 0.04, attack: 30, vibrato: 70 }),
  rooster: () => {
    const steps: [number, number, number][] = [
      [500, 720, 150],
      [700, 640, 150],
      [650, 950, 220],
      [950, 560, 480],
    ];
    let d = 0;
    steps.forEach(([f, to, dur]) => {
      tone({ freq: f, to, dur, type: "sawtooth", gain: 0.04, delay: d, vibrato: 10 });
      d += dur;
    });
  },
  frog: () =>
    [0, 350].forEach((d) => {
      tone({ freq: 170, dur: 60, type: "square", gain: 0.06, delay: d });
      tone({ freq: 210, dur: 110, type: "square", gain: 0.06, delay: d + 80 });
    }),
  lion: () => {
    noise({ dur: 1200, gain: 0.35, filter: "lowpass", freq: 900, to: 250 });
    tone({ freq: 95, to: 60, dur: 1200, type: "sawtooth", gain: 0.08, attack: 120, vibrato: 9 });
  },
  elephant: () => {
    tone({ freq: 420, to: 640, dur: 360, type: "sawtooth", gain: 0.05, vibrato: 30 });
    tone({ freq: 640, to: 480, dur: 650, type: "sawtooth", gain: 0.05, delay: 340, vibrato: 40 });
  },
  monkey: () =>
    [0, 180, 380, 560].forEach((d, i) => tone({ freq: i < 2 ? 420 : 720, to: i < 2 ? 620 : 980, dur: 150, gain: 0.06, delay: d })),
  owl: () => [0, 480].forEach((d) => tone({ freq: 390, to: 350, dur: 360, gain: 0.08, delay: d, attack: 70 })),
  bee: () => {
    tone({ freq: 210, dur: 1000, type: "sawtooth", gain: 0.025, attack: 80, vibrato: 18 });
    tone({ freq: 216, dur: 1000, type: "sawtooth", gain: 0.02, attack: 80 });
  },
  snake: () => noise({ dur: 1000, gain: 0.16, filter: "highpass", freq: 4200 }),
  mouse: () => [0, 130, 260].forEach((d) => tone({ freq: 2400, to: 2900, dur: 80, gain: 0.04, delay: d })),
};

// ---------------- engine loop (runner) ----------------
let engine: { osc: OscillatorNode; osc2: OscillatorNode; gain: GainNode; filter: BiquadFilterNode } | null = null;

/** set by the Android app via webView.addJavascriptInterface(..., "AndroidTTS") */
type NativeTts = { speak(text: string, lang: string): void; stop(): void };
const nativeTts = (): NativeTts | undefined => (window as unknown as { AndroidTTS?: NativeTts }).AndroidTTS;

export const sounds = {
  isEnabled: () => enabled,

  setEnabled(v: boolean) {
    enabled = v;
    try {
      localStorage.setItem(MUTE_KEY, v ? "0" : "1");
    } catch {
      // ignore
    }
    if (!v) {
      sounds.stopEngine();
      try {
        nativeTts()?.stop();
        window.speechSynthesis?.cancel();
      } catch {
        // ignore
      }
    }
  },

  /** call inside a user gesture once (mobile browsers start audio suspended) */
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
    } catch {
      // ignore
    }
  },

  animal(name: AnimalName) {
    if (!enabled) return;
    try {
      ANIMALS[name]();
    } catch {
      // ignore
    }
  },

  /** xylophone-like note i of a pentatonic scale (wraps around) */
  note(i: number) {
    if (!enabled) return;
    try {
      const f = noteAt(i);
      tone({ freq: f, dur: 420, type: "triangle", gain: 0.08, attack: 4 });
      tone({ freq: f * 2, dur: 180, gain: 0.03, attack: 2 });
    } catch {
      // ignore
    }
  },

  /** paint-pot color pick: every color has its own pitch */
  colorNote(i: number) {
    if (!enabled) return;
    try {
      tone({ freq: noteAt(i + 2), dur: 220, gain: 0.06, vibrato: 6 });
    } catch {
      // ignore
    }
  },

  startEngine() {
    if (!enabled || engine) return;
    try {
      const c = getCtx();
      const osc = c.createOscillator();
      const osc2 = c.createOscillator();
      const filter = c.createBiquadFilter();
      const gain = c.createGain();
      osc.type = "sawtooth";
      osc2.type = "square";
      osc.frequency.value = 55;
      osc2.frequency.value = 27.5;
      filter.type = "lowpass";
      filter.frequency.value = 380;
      gain.gain.value = 0.0001;
      gain.gain.exponentialRampToValueAtTime(0.035, c.currentTime + 0.4);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(master!);
      osc.start();
      osc2.start();
      engine = { osc, osc2, gain, filter };
    } catch {
      engine = null;
    }
  },

  /** 0..1 => engine pitch */
  setEngine(level: number) {
    if (!engine || !ctx) return;
    const f = 50 + level * 45;
    engine.osc.frequency.setTargetAtTime(f, ctx.currentTime, 0.15);
    engine.osc2.frequency.setTargetAtTime(f / 2, ctx.currentTime, 0.15);
    engine.filter.frequency.setTargetAtTime(320 + level * 500, ctx.currentTime, 0.15);
  },

  stopEngine() {
    if (!engine || !ctx) return;
    const e = engine;
    engine = null;
    try {
      e.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      e.osc.stop(ctx.currentTime + 0.4);
      e.osc2.stop(ctx.currentTime + 0.4);
    } catch {
      // ignore
    }
  },

  /** read a short prompt aloud (small kids can't read yet) */
  speak(text: string, lang: "de" | "bs") {
    if (!enabled) return;
    try {
      // Android WebView has no speechSynthesis: the app injects a native TextToSpeech bridge instead
      const native = nativeTts();
      if (native) {
        native.speak(text, lang);
        return;
      }
      const synth = window.speechSynthesis;
      if (!synth) return;
      const prefixes = lang === "de" ? ["de"] : ["bs", "hr", "sr"];
      const voices = synth.getVoices();
      const voice = prefixes.map((p) => voices.find((v) => v.lang.toLowerCase().startsWith(p))).find(Boolean);
      // voices loaded but none fits => stay silent instead of reading with a wrong accent
      if (voices.length > 0 && !voice) return;

      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice?.lang ?? (lang === "de" ? "de-DE" : "hr-HR");
      if (voice) u.voice = voice;
      u.rate = 0.9;
      u.pitch = 1.25;
      synth.cancel();
      synth.speak(u);
    } catch {
      // ignore
    }
  },
};
