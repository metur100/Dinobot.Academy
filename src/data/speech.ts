/**
 * Speech-therapy (logopedic) content for Babblebee.
 *
 * Every word is a vocabulary id from voice-source.json, so it has a picture
 * and a recorded voice clip in all three languages. The sound sets differ per
 * language because each language has its own tricky sounds and its own words.
 */
import type { Lang } from "./i18n";
import { vocabulary } from "./LangContext";

export type Position = "start" | "middle" | "end";

export interface SpeechSound {
  /** Stable id inside the language, e.g. "s", "sh", "r". */
  id: string;
  /** Big label shown on the card, e.g. "S", "Sch", "Š". */
  label: string;
  /** Regex source that finds the sound in the written word (lowercase). */
  match: string;
  /** Picture that helps remember the sound (snake for S, tiger for R …). */
  cue: string;
  /** Card colour. */
  color: string;
  /** Practice words (vocabulary ids). */
  words: string[];
}

const SOUNDS_EN: SpeechSound[] = [
  { id: "s", label: "S", match: "s(?!h)|c(?=[eiy])", cue: "snake", color: "#5DB6A2", words: ["sun", "socks", "soap", "sofa", "seal", "sandwich", "salad", "dinosaur", "bicycle", "house", "bus", "mouse", "horse", "juice", "dress", "cactus"] },
  { id: "r", label: "R", match: "r", cue: "tiger", color: "#EF8C76", words: ["rabbit", "rocket", "rainbow", "robot", "rooster", "rose", "ring", "rain", "carrot", "parrot", "giraffe", "zebra", "car", "star", "pear", "bear", "chair", "door"] },
  { id: "l", label: "L", match: "l", cue: "guitar", color: "#79BFE8", words: ["lion", "leaf", "lollipop", "ladder", "ladybug", "lemon", "balloon", "jellyfish", "yellow", "umbrella", "dolphin", "ball", "owl", "snail", "bell", "apple"] },
  { id: "k", label: "K", match: "ck|k|c(?![hiey])", cue: "watch", color: "#A795E2", words: ["cat", "cow", "cake", "car", "cookie", "cup", "kite", "key", "monkey", "rocket", "chicken", "pancakes", "duck", "book", "truck", "snake"] },
  { id: "g", label: "G", match: "g", cue: "bottle", color: "#F5B94E", words: ["goat", "grapes", "guitar", "gloves", "tiger", "dragon", "eagle", "pig", "dog", "frog", "bag", "hedgehog"] },
  { id: "f", label: "F", match: "ph|ff|f", cue: "wind", color: "#78BB8A", words: ["fish", "fox", "frog", "fire", "flower", "fork", "feather", "elephant", "butterfly", "giraffe", "waffle", "dolphin", "leaf", "scarf"] },
  { id: "sh", label: "Sh", match: "sh", cue: "shh", color: "#EC92B0", words: ["sheep", "ship", "shark", "shoe", "shell", "shower", "fish", "toothbrush"] },
  { id: "ch", label: "Ch", match: "tch|ch", cue: "train", color: "#E9965B", words: ["cheese", "chicken", "chair", "cherries", "teacher", "watch", "peach", "sandwich"] },
  { id: "th", label: "Th", match: "th", cue: "tongue", color: "#6CA8E8", words: ["thumb", "thermometer", "feather", "mouth", "tooth"] },
];

const SOUNDS_DE: SpeechSound[] = [
  { id: "s", label: "S", match: "s(?!ch)|ß", cue: "snake", color: "#5DB6A2", words: ["sun", "sofa", "juice", "socks", "soap", "salad", "sandwich", "rabbit", "nose", "cheese", "rose", "dinosaur", "house", "bus", "ice_cream", "mouse", "cactus", "coconut", "fox"] },
  { id: "sch", label: "Sch", match: "sch", cue: "shh", color: "#EC92B0", words: ["sheep", "scarf", "ship", "shoe", "school", "snail", "pig", "snake", "snowman", "butterfly", "turtle", "key", "shower", "bag", "shell", "bottle", "fish", "frog"] },
  { id: "r", label: "R", match: "r", cue: "tiger", color: "#EF8C76", words: ["rocket", "rain", "rainbow", "robot", "rose", "ring", "scooter", "backpack", "seal", "crown", "crab", "tractor", "pear", "zebra", "carrot", "giraffe", "drum"] },
  { id: "l", label: "L", match: "l", cue: "guitar", color: "#79BFE8", words: ["lion", "spoon", "lollipop", "ladder", "truck", "flower", "balloon", "owl", "cloud", "bell", "flute", "ball", "scarf", "hedgehog", "apple", "bird"] },
  { id: "k", label: "K", match: "ck|k", cue: "watch", color: "#A795E2", words: ["cat", "cow", "cookie", "cake", "cheese", "crown", "candle", "cherries", "cactus", "box", "snail", "socks", "rocket", "bell", "backpack"] },
  { id: "g", label: "G", match: "g", cue: "bottle", color: "#F5B94E", words: ["fork", "violin", "guitar", "giraffe", "bell", "hedgehog", "bird", "rain", "goat", "airplane"] },
  { id: "f", label: "F", match: "pf|f|v(?=o)", cue: "wind", color: "#78BB8A", words: ["fish", "fox", "frog", "window", "airplane", "bicycle", "flute", "fire", "feather", "monkey", "giraffe", "apple", "spoon", "waffle", "sheep", "ship"] },
  { id: "z", label: "Z", match: "tz|z", cue: "tooth", color: "#6CA8E8", words: ["train", "tent", "zebra", "goat", "tooth", "toothbrush", "lemon", "cat", "candle", "mushroom", "heart", "salt"] },
];

const SOUNDS_BS: SpeechSound[] = [
  { id: "s", label: "S", match: "s", cue: "snake", color: "#5DB6A2", words: ["sun", "owl", "cheese", "juice", "elephant", "ice_cream", "watch", "soap", "salad", "sled", "fox", "dinosaur", "dog", "nose", "bus", "coconut", "cactus"] },
  { id: "z", label: "Z", match: "z(?!h)", cue: "bee", color: "#F5B94E", words: ["rabbit", "star", "kite", "zebra", "tooth", "bell", "snake", "goat", "boots", "corn"] },
  { id: "c", label: "C", match: "c", cue: "bird", color: "#79BFE8", words: ["flower", "shoe", "sun", "sheep", "watermelon", "fox", "bird", "game_die", "lollipop", "rabbit", "thumb", "castle"] },
  { id: "sh", label: "Š", match: "š", cue: "shh", color: "#EC92B0", words: ["hat", "scarf", "carrot", "tent", "cup", "bat", "shell", "spoon", "pear", "rain", "mouse", "chicken", "shower"] },
  { id: "zh", label: "Ž", match: "ž", cue: "beetle", color: "#78BB8A", words: ["frog", "giraffe", "yellow", "rose", "hedgehog", "snail"] },
  { id: "ch", label: "Č", match: "č", cue: "train", color: "#E9965B", words: ["tea", "socks", "hammer", "boots", "teapot", "toothbrush", "cat", "cake", "key", "sandwich"] },
  { id: "r", label: "R", match: "r", cue: "tiger", color: "#EF8C76", words: ["fish", "rocket", "crab", "robot", "rose", "hand", "backpack", "scooter", "cow", "pear", "crown", "bed", "tractor", "ant", "guitar", "ladybug", "cheese", "tiger", "butterfly", "hat"] },
  { id: "l", label: "L", match: "l(?!j)", cue: "guitar", color: "#A795E2", words: ["ball", "lion", "fox", "leaf", "lollipop", "butterfly", "watermelon", "lemon", "elephant", "balloon", "cake", "dolphin", "ice_cream", "scarf"] },
  { id: "k", label: "K", match: "k", cue: "chicken", color: "#6CA8E8", words: ["cow", "house", "cake", "cookie", "whale", "bathtub", "game_die", "crown", "chicken", "cactus", "goat", "cat", "duck", "apple", "crab", "juice", "backpack"] },
];

export const SPEECH_SOUNDS: Record<Lang, SpeechSound[]> = { en: SOUNDS_EN, de: SOUNDS_DE, bs: SOUNDS_BS };

/** Mnemonic picture ids used by the sound cards. */
export const CUE_PICTURE: Record<string, string> = {
  snake: "snake", tiger: "tiger", guitar: "guitar", watch: "watch", bottle: "bottle", wind: "wind",
  shh: "f:shushing-face", train: "train", tongue: "f:face-with-tongue", tooth: "tooth", bee: "bee", bird: "bird",
  beetle: "beetle", chicken: "chicken",
};

const norm = (lang: Lang, id: string) => (vocabulary[id]?.[lang] ?? id).toLowerCase();


/** Returns the match ranges of a sound inside a word. */
export function soundMatches(lang: Lang, sound: SpeechSound, id: string): { start: number; end: number }[] {
  const word = norm(lang, id);
  const re = new RegExp(sound.match, "g");
  const out: { start: number; end: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(word))) {
    out.push({ start: m.index, end: m.index + m[0].length });
    if (m[0].length === 0) re.lastIndex++;
  }
  return out;
}

export function hasSound(lang: Lang, sound: SpeechSound, id: string) {
  return soundMatches(lang, sound, id).length > 0;
}

/** Single position of the sound, or null when it appears in several places or in a phrase. */
export function soundPosition(lang: Lang, sound: SpeechSound, id: string): Position | null {
  const raw = norm(lang, id);
  if (/[\s-]/.test(raw)) return null;
  const word = raw;
  // English silent final "e" (house, juice, giraffe) does not count as a sound.
  const spokenEnd = lang === "en" && word.endsWith("e") ? word.length - 1 : word.length;
  const re = new RegExp(sound.match, "g");
  const positions = new Set<Position>();
  let m: RegExpExecArray | null;
  while ((m = re.exec(word))) {
    const start = m.index;
    const end = start + m[0].length;
    positions.add(start === 0 ? "start" : end >= spokenEnd ? "end" : "middle");
    if (m[0].length === 0) re.lastIndex++;
  }
  return positions.size === 1 ? [...positions][0] : null;
}

/** Splits a word into plain/highlighted parts for display. */
export function highlightParts(lang: Lang, sound: SpeechSound | null, id: string, word: string) {
  if (!sound) return [{ text: word, hit: false }];
  const lower = word.toLowerCase();
  const re = new RegExp(sound.match, "g");
  const parts: { text: string; hit: boolean }[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(lower))) {
    if (m.index > last) parts.push({ text: word.slice(last, m.index), hit: false });
    parts.push({ text: word.slice(m.index, m.index + m[0].length), hit: true });
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < word.length) parts.push({ text: word.slice(last), hit: false });
  void id;
  return parts;
}

export function findSound(lang: Lang, soundId: string) {
  return SPEECH_SOUNDS[lang].find((s) => s.id === soundId) ?? null;
}

/* ---------------------------- Sound-alike / rhymes --------------------------- */

/** Pairs that sound almost the same: used for "Which did you hear?" and rhymes. */
export const RHYME_PAIRS: Record<Lang, [string, string][]> = {
  en: [["cat", "hat"], ["bear", "pear"], ["mouse", "house"], ["goat", "boat"], ["sheep", "ship"], ["rose", "nose"], ["bee", "key"], ["bell", "shell"], ["frog", "dog"], ["star", "car"], ["cake", "snake"], ["fox", "socks"]],
  de: [["mouse", "house"], ["rabbit", "nose"], ["dog", "mouth"], ["cow", "shoe"], ["ice_cream", "circle"], ["whale", "scarf"], ["tooth", "rooster"]],
  bs: [["lion", "ant"], ["goat", "pink"], ["cactus", "bus"], ["fox", "bird"], ["cat", "duck"], ["tea", "kite"], ["soap", "lemon"], ["coconut", "nose"], ["hat", "cheese"], ["lollipop", "watermelon"]],
};

/* ---------------------------------- Syllables -------------------------------- */

/** Words split into syllables for the syllable drum (shown as chunks). */
export const SYLLABLES: Record<Lang, { id: string; parts: string[] }[]> = {
  en: [
    { id: "cat", parts: ["cat"] }, { id: "fish", parts: ["fish"] }, { id: "sun", parts: ["sun"] }, { id: "dog", parts: ["dog"] },
    { id: "apple", parts: ["ap", "ple"] }, { id: "monkey", parts: ["mon", "key"] }, { id: "robot", parts: ["ro", "bot"] }, { id: "rabbit", parts: ["rab", "bit"] },
    { id: "tiger", parts: ["ti", "ger"] }, { id: "banana", parts: ["ba", "na", "na"] }, { id: "elephant", parts: ["el", "e", "phant"] },
    { id: "butterfly", parts: ["but", "ter", "fly"] }, { id: "dinosaur", parts: ["di", "no", "saur"] }, { id: "tomato", parts: ["to", "ma", "to"] },
    { id: "watermelon", parts: ["wa", "ter", "mel", "on"] }, { id: "helicopter", parts: ["hel", "i", "cop", "ter"] },
  ],
  de: [
    { id: "house", parts: ["Haus"] }, { id: "ball", parts: ["Ball"] }, { id: "fish", parts: ["Fisch"] }, { id: "cow", parts: ["Kuh"] },
    { id: "apple", parts: ["Ap", "fel"] }, { id: "pear", parts: ["Bir", "ne"] }, { id: "cat", parts: ["Kat", "ze"] }, { id: "sun", parts: ["Son", "ne"] },
    { id: "banana", parts: ["Ba", "na", "ne"] }, { id: "rocket", parts: ["Ra", "ke", "te"] }, { id: "tomato", parts: ["To", "ma", "te"] },
    { id: "elephant", parts: ["E", "le", "fant"] }, { id: "carrot", parts: ["Ka", "rot", "te"] }, { id: "robot", parts: ["Ro", "bo", "ter"] },
    { id: "rainbow", parts: ["Re", "gen", "bo", "gen"] }, { id: "watermelon", parts: ["Was", "ser", "me", "lo", "ne"] },
  ],
  bs: [
    { id: "dog", parts: ["pas"] }, { id: "cheese", parts: ["sir"] }, { id: "juice", parts: ["sok"] }, { id: "rabbit", parts: ["zec"] }, { id: "lion", parts: ["lav"] },
    { id: "fish", parts: ["ri", "ba"] }, { id: "cat", parts: ["mač", "ka"] }, { id: "frog", parts: ["ža", "ba"] }, { id: "owl", parts: ["so", "va"] },
    { id: "apple", parts: ["ja", "bu", "ka"] }, { id: "banana", parts: ["ba", "na", "na"] }, { id: "rocket", parts: ["ra", "ke", "ta"] },
    { id: "turtle", parts: ["kor", "nja", "ča"] }, { id: "watermelon", parts: ["lu", "be", "ni", "ca"] }, { id: "ladybug", parts: ["bu", "ba", "ma", "ra"] },
    { id: "octopus", parts: ["ho", "bot", "ni", "ca"] },
  ],
};

/* --------------------------------- Mouth gym -------------------------------- */

export type MouthMove =
  | "smile" | "kiss" | "open" | "puff" | "smilekiss"
  | "up" | "down" | "side" | "lick" | "horse"
  | "snake" | "bee" | "lion" | "cow";

/** How long (seconds) the child holds or repeats each move. */
export const MOUTH_BEATS: Record<MouthMove, number> = {
  smile: 4, kiss: 4, open: 4, puff: 4, smilekiss: 6,
  up: 4, down: 4, side: 6, lick: 6, horse: 5,
  snake: 4, bee: 4, lion: 4, cow: 4,
};

/** Picture shown next to the coach for animal noises. */
export const MOUTH_PICTURE: Partial<Record<MouthMove, string>> = {
  snake: "snake", bee: "bee", lion: "lion", cow: "cow", horse: "horse", puff: "balloon", kiss: "fish",
};

/* ------------------------------- Where is it? ------------------------------- */

export type Prep = "in" | "on" | "under" | "next";
export const PREPS: Prep[] = ["in", "on", "under", "next"];
export const PREP_OBJECTS = ["cat", "dog", "ball", "teddy"] as const;
