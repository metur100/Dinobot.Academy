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
  /** Tricky sounds that speech therapists practise most: shown first, with their own clips. */
  core?: boolean;
  /** Vowel: the letter is in almost every word, so games use it at the start of words. */
  vowel?: boolean;
}

/** A letter of the full alphabet. Words are picked from the vocabulary automatically. */
interface Letter { id: string; label: string; match: string; vowel?: boolean }

const SOUNDS_EN: SpeechSound[] = [
  { id: "s", label: "S", match: "s(?!h)|c(?=[eiy])", cue: "snake", color: "#5DB6A2", words: ["sun", "socks", "soap", "sofa", "seal", "sandwich", "salad", "dinosaur", "bicycle", "house", "bus", "mouse", "horse", "juice", "dress", "cactus"], core: true },
  { id: "r", label: "R", match: "r", cue: "tiger", color: "#EF8C76", words: ["rabbit", "rocket", "rainbow", "robot", "rooster", "rose", "ring", "rain", "carrot", "parrot", "giraffe", "zebra", "car", "star", "pear", "bear", "chair", "door"], core: true },
  { id: "l", label: "L", match: "l", cue: "guitar", color: "#79BFE8", words: ["lion", "leaf", "lollipop", "ladder", "ladybug", "lemon", "balloon", "jellyfish", "yellow", "umbrella", "dolphin", "ball", "owl", "snail", "bell", "apple"], core: true },
  { id: "k", label: "K", match: "ck|k|c(?![hiey])", cue: "watch", color: "#A795E2", words: ["cat", "cow", "cake", "car", "cookie", "cup", "kite", "key", "monkey", "rocket", "chicken", "pancakes", "duck", "book", "truck", "snake"], core: true },
  { id: "g", label: "G", match: "g", cue: "bottle", color: "#F5B94E", words: ["goat", "grapes", "guitar", "gloves", "tiger", "dragon", "eagle", "pig", "dog", "frog", "bag", "hedgehog"], core: true },
  { id: "f", label: "F", match: "ph|ff|f", cue: "wind", color: "#78BB8A", words: ["fish", "fox", "frog", "fire", "flower", "fork", "feather", "elephant", "butterfly", "giraffe", "waffle", "dolphin", "leaf", "scarf"], core: true },
  { id: "sh", label: "Sh", match: "sh", cue: "shh", color: "#EC92B0", words: ["sheep", "ship", "shark", "shoe", "shell", "shower", "fish", "toothbrush"], core: true },
  { id: "ch", label: "Ch", match: "tch|ch", cue: "train", color: "#E9965B", words: ["cheese", "chicken", "chair", "cherries", "teacher", "watch", "peach", "sandwich"], core: true },
  { id: "th", label: "Th", match: "th", cue: "tongue", color: "#6CA8E8", words: ["thumb", "thermometer", "feather", "mouth", "tooth"], core: true },
];

const SOUNDS_DE: SpeechSound[] = [
  { id: "s", label: "S", match: "s(?!ch)|ß", cue: "snake", color: "#5DB6A2", words: ["sun", "sofa", "juice", "socks", "soap", "salad", "sandwich", "rabbit", "nose", "cheese", "rose", "dinosaur", "house", "bus", "ice_cream", "mouse", "cactus", "coconut", "fox"], core: true },
  { id: "sch", label: "Sch", match: "sch", cue: "shh", color: "#EC92B0", words: ["sheep", "scarf", "ship", "shoe", "school", "snail", "pig", "snake", "snowman", "butterfly", "turtle", "key", "shower", "bag", "shell", "bottle", "fish", "frog"], core: true },
  { id: "r", label: "R", match: "r", cue: "tiger", color: "#EF8C76", words: ["rocket", "rain", "rainbow", "robot", "rose", "ring", "scooter", "backpack", "seal", "crown", "crab", "tractor", "pear", "zebra", "carrot", "giraffe", "drum"], core: true },
  { id: "l", label: "L", match: "l", cue: "guitar", color: "#79BFE8", words: ["lion", "spoon", "lollipop", "ladder", "truck", "flower", "balloon", "owl", "cloud", "bell", "flute", "ball", "scarf", "hedgehog", "apple", "bird"], core: true },
  { id: "k", label: "K", match: "ck|k", cue: "watch", color: "#A795E2", words: ["cat", "cow", "cookie", "cake", "cheese", "crown", "candle", "cherries", "cactus", "box", "snail", "socks", "rocket", "bell", "backpack"], core: true },
  { id: "g", label: "G", match: "g", cue: "bottle", color: "#F5B94E", words: ["fork", "violin", "guitar", "giraffe", "bell", "hedgehog", "bird", "rain", "goat", "airplane"], core: true },
  { id: "f", label: "F", match: "pf|f|v(?=o)", cue: "wind", color: "#78BB8A", words: ["fish", "fox", "frog", "window", "airplane", "bicycle", "flute", "fire", "feather", "monkey", "giraffe", "apple", "spoon", "waffle", "sheep", "ship"], core: true },
  { id: "z", label: "Z", match: "tz|z", cue: "tooth", color: "#6CA8E8", words: ["train", "tent", "zebra", "goat", "tooth", "toothbrush", "lemon", "cat", "candle", "mushroom", "heart", "salt"], core: true },
];

const SOUNDS_BS: SpeechSound[] = [
  { id: "s", label: "S", match: "s", cue: "snake", color: "#5DB6A2", words: ["sun", "owl", "cheese", "juice", "elephant", "ice_cream", "watch", "soap", "salad", "sled", "fox", "dinosaur", "dog", "nose", "bus", "coconut", "cactus"], core: true },
  { id: "z", label: "Z", match: "z(?!h)", cue: "bee", color: "#F5B94E", words: ["rabbit", "star", "kite", "zebra", "tooth", "bell", "snake", "goat", "boots", "corn"], core: true },
  { id: "c", label: "C", match: "c", cue: "bird", color: "#79BFE8", words: ["flower", "shoe", "sun", "sheep", "watermelon", "fox", "bird", "game_die", "lollipop", "rabbit", "thumb", "castle"], core: true },
  { id: "sh", label: "Š", match: "š", cue: "shh", color: "#EC92B0", words: ["hat", "scarf", "carrot", "tent", "cup", "bat", "shell", "spoon", "pear", "rain", "mouse", "chicken", "shower"], core: true },
  { id: "zh", label: "Ž", match: "ž", cue: "beetle", color: "#78BB8A", words: ["frog", "giraffe", "yellow", "rose", "hedgehog", "snail"], core: true },
  { id: "ch", label: "Č", match: "č", cue: "train", color: "#E9965B", words: ["tea", "socks", "hammer", "boots", "teapot", "toothbrush", "cat", "cake", "key", "sandwich"], core: true },
  { id: "r", label: "R", match: "r", cue: "tiger", color: "#EF8C76", words: ["fish", "rocket", "crab", "robot", "rose", "hand", "backpack", "scooter", "cow", "pear", "crown", "bed", "tractor", "ant", "guitar", "ladybug", "cheese", "tiger", "butterfly", "hat"], core: true },
  { id: "l", label: "L", match: "l(?!j)", cue: "guitar", color: "#A795E2", words: ["ball", "lion", "fox", "leaf", "lollipop", "butterfly", "watermelon", "lemon", "elephant", "balloon", "cake", "dolphin", "ice_cream", "scarf"], core: true },
  { id: "k", label: "K", match: "k", cue: "chicken", color: "#6CA8E8", words: ["cow", "house", "cake", "cookie", "whale", "bathtub", "game_die", "crown", "chicken", "cactus", "goat", "cat", "duck", "apple", "crab", "juice", "backpack"], core: true },
];


const LETTERS_EN: Letter[] = [
  { id: "a", label: "A", match: "a", vowel: true }, { id: "b", label: "B", match: "b" }, { id: "d", label: "D", match: "d" },
  { id: "e", label: "E", match: "e(?!$)", vowel: true }, { id: "h", label: "H", match: "^h|(?<=\\s)h" }, { id: "i", label: "I", match: "i", vowel: true },
  { id: "j", label: "J", match: "j|dg(?=e)" }, { id: "m", label: "M", match: "m" }, { id: "n", label: "N", match: "n" },
  { id: "o", label: "O", match: "o", vowel: true }, { id: "p", label: "P", match: "p(?!h)" }, { id: "t", label: "T", match: "t(?!h)" },
  { id: "u", label: "U", match: "u", vowel: true }, { id: "v", label: "V", match: "v" }, { id: "w", label: "W", match: "^w(?!r)|(?<=\\s)w(?!r)" },
  { id: "y", label: "Y", match: "^y|y(?=[aeiou])" }, { id: "z", label: "Z", match: "zz|z" },
];

const LETTERS_DE: Letter[] = [
  { id: "a", label: "A", match: "a(?![ui])", vowel: true }, { id: "ae", label: "Ä", match: "ä(?!u)", vowel: true }, { id: "b", label: "B", match: "b" },
  { id: "ch", label: "Ch", match: "(?<!s)ch" }, { id: "d", label: "D", match: "d" }, { id: "e", label: "E", match: "(?<![ia])e(?![iu])", vowel: true },
  { id: "ei", label: "Ei", match: "ei", vowel: true }, { id: "au", label: "Au", match: "au", vowel: true }, { id: "h", label: "H", match: "^h|(?<=[\\s-])h" },
  { id: "i", label: "I", match: "ie|(?<![ae])i", vowel: true }, { id: "j", label: "J", match: "j" }, { id: "m", label: "M", match: "m" },
  { id: "n", label: "N", match: "n" }, { id: "o", label: "O", match: "o", vowel: true }, { id: "oe", label: "Ö", match: "ö", vowel: true },
  { id: "p", label: "P", match: "p(?!f)" }, { id: "t", label: "T", match: "t(?!z)" }, { id: "u", label: "U", match: "(?<![ae])u", vowel: true },
  { id: "ue", label: "Ü", match: "ü", vowel: true }, { id: "w", label: "W", match: "w" },
];

const LETTERS_BS: Letter[] = [
  { id: "a", label: "A", match: "a", vowel: true }, { id: "b", label: "B", match: "b" }, { id: "cc", label: "Ć", match: "ć" },
  { id: "d", label: "D", match: "d(?!ž)" }, { id: "dzh", label: "Dž", match: "dž" }, { id: "dj", label: "Đ", match: "đ" },
  { id: "e", label: "E", match: "e", vowel: true }, { id: "f", label: "F", match: "f" }, { id: "g", label: "G", match: "g" },
  { id: "h", label: "H", match: "h" }, { id: "i", label: "I", match: "i", vowel: true }, { id: "j", label: "J", match: "(?<![ln])j" },
  { id: "lj", label: "Lj", match: "lj" }, { id: "m", label: "M", match: "m" }, { id: "n", label: "N", match: "n(?!j)" },
  { id: "nj", label: "Nj", match: "nj" }, { id: "o", label: "O", match: "o", vowel: true }, { id: "p", label: "P", match: "p" },
  { id: "t", label: "T", match: "t" }, { id: "u", label: "U", match: "u", vowel: true }, { id: "v", label: "V", match: "v" },
];

const LETTER_COLORS = ["#E58A68", "#5FAE8C", "#6EA5CF", "#E2A33E", "#9A88CB", "#DE8AA2", "#5DB6A2", "#E9965B"];

/**
 * Picks practice words for a letter: words that start with it first, then words with the
 * sound in one clear place, then the rest. Single words beat phrases.
 */
function wordsFor(lang: Lang, letter: Letter, limit = 16): string[] {
  const all = new RegExp(letter.match);
  const start = new RegExp(`^(?:${letter.match})`);
  const scored = Object.keys(vocabulary)
    .map((id) => {
      const word = (vocabulary[id]?.[lang] ?? "").toLowerCase();
      if (!word || !all.test(word)) return null;
      const phrase = /[\s-]/.test(word);
      const hits = (word.match(new RegExp(letter.match, "g")) ?? []).length;
      let score = start.test(word) ? 0 : hits === 1 ? 2 : 4;
      if (phrase) score += 1;
      if (letter.vowel && !start.test(word)) score += 3;
      return { id, score: score + word.length / 100 };
    })
    .filter((x): x is { id: string; score: number } => !!x)
    .sort((a, b) => a.score - b.score);
  // Two pictures with the same word (boat/ship are both "brod") would sound identical.
  const seen = new Set<string>();
  return scored
    .filter((x) => {
      const word = (vocabulary[x.id]?.[lang] ?? "").toLowerCase();
      if (seen.has(word)) return false;
      seen.add(word);
      return true;
    })
    .slice(0, limit)
    .map((x) => x.id);
}

function letterSounds(lang: Lang, letters: Letter[], core: SpeechSound[]): SpeechSound[] {
  const extra = letters.map((letter, i): SpeechSound => {
    const words = wordsFor(lang, letter);
    return { ...letter, cue: words[0] ?? "star", color: LETTER_COLORS[i % LETTER_COLORS.length], words };
  });
  return [...core, ...extra.filter((s) => s.words.length >= 3)];
}

export const SPEECH_SOUNDS: Record<Lang, SpeechSound[]> = {
  en: letterSounds("en", LETTERS_EN, SOUNDS_EN),
  de: letterSounds("de", LETTERS_DE, SOUNDS_DE),
  bs: letterSounds("bs", LETTERS_BS, SOUNDS_BS),
};

/** Sorted alphabet order for the "all letters" grid. */
export const alphabet = (lang: Lang) =>
  [...SPEECH_SOUNDS[lang]].sort((a, b) => a.label.localeCompare(b.label, lang === "bs" ? "hr" : lang));

/** Mnemonic picture ids used by the sound cards. */
export const CUE_PICTURE: Record<string, string> = {
  snake: "snake", tiger: "tiger", guitar: "guitar", watch: "watch", bottle: "bottle", wind: "wind",
  shh: "bee:shush", train: "train", tongue: "bee:tongue", tooth: "tooth", bee: "bee", bird: "bird",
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

/**
 * Pictures for sound games: `hits` have the sound, `misses` do not.
 * Vowels are in almost every word, so for them only the first sound counts.
 */
export function soundPools(lang: Lang, sound: SpeechSound): { hits: string[]; misses: string[]; byStart: boolean } {
  const pool = Array.from(new Set(SPEECH_SOUNDS[lang].flatMap((s) => s.words)));
  const startRe = new RegExp(`^(?:${sound.match})`);
  const starts = (w: string) => startRe.test(norm(lang, w));
  const byStart = !!sound.vowel && sound.words.filter(starts).length >= 4;
  const hits = byStart ? sound.words.filter(starts) : sound.words;
  const misses = pool.filter((w) => (byStart ? !starts(w) : !hasSound(lang, sound, w)));
  return { hits, misses, byStart };
}
