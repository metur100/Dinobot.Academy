/**
 * Local-only progress for Babblebee: stars, daily streak, daily adventure,
 * sticker album, badges and practice counters. Nothing leaves the device.
 */
import type { Lang } from "./i18n";
import { MISSIONS, missionsFor, type GroupId, type Mission } from "./content";
import { SPEECH_SOUNDS } from "./speech";
import { MASTERY_ACTS, SOUND_ACTS, soundMissionId } from "./catalog";

const KEY = "babblebee-progress-v1";
const OLD_STARS_KEY = "learnplay-stars-v3";

export interface Progress {
  v: 1;
  stars: Record<string, number>;
  plays: Record<string, number>;
  days: string[];
  streak: number;
  bestStreak: number;
  lastDay: string | null;
  daily: { day: string; done: string[]; claimed: boolean };
  dailyClaims: number;
  stickers: string[];
  badges: string[];
  wordsSaid: number;
  blows: number;
  mouthMoves: number;
  xp: number;
}

const empty = (): Progress => ({
  v: 1, stars: {}, plays: {}, days: [], streak: 0, bestStreak: 0, lastDay: null,
  daily: { day: "", done: [], claimed: false }, dailyClaims: 0, stickers: [], badges: [],
  wordsSaid: 0, blows: 0, mouthMoves: 0, xp: 0,
});

/* ----------------------------------- Dates ---------------------------------- */

export const dayKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };

/* ---------------------------------- Storage --------------------------------- */

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.v === 1) return { ...empty(), ...parsed };
    }
    // Carry over stars from the previous version for games that still exist.
    const old = JSON.parse(localStorage.getItem(OLD_STARS_KEY) || "{}");
    const p = empty();
    if (old && typeof old === "object") {
      for (const [id, n] of Object.entries(old)) {
        if (typeof n === "number" && MISSIONS.some((m) => m.id === id)) p.stars[id] = Math.max(0, Math.min(3, n));
      }
    }
    return p;
  } catch {
    return empty();
  }
}

export function saveProgress(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* memory only */ }
}

export function resetProgress(): Progress {
  const p = empty();
  saveProgress(p);
  return p;
}

/* ----------------------------------- Streak --------------------------------- */

/** The streak shown today: it stays alive if the child played today or yesterday. */
export function liveStreak(p: Progress) {
  if (!p.lastDay) return 0;
  return p.lastDay === dayKey() || p.lastDay === yesterdayKey() ? p.streak : 0;
}

export const playedToday = (p: Progress) => p.lastDay === dayKey();

/* ---------------------------------- Levels ---------------------------------- */

const LEVEL_XP = [0, 60, 150, 280, 450, 680, 960, 1300, 1700, 2200, 2800, 3500, 4300, 5200, 6200];
export function levelInfo(xp: number) {
  let level = 1;
  for (let i = 0; i < LEVEL_XP.length; i++) if (xp >= LEVEL_XP[i]) level = i + 1;
  const extra = Math.max(0, level - LEVEL_XP.length);
  const floor = level <= LEVEL_XP.length ? LEVEL_XP[level - 1] : LEVEL_XP[LEVEL_XP.length - 1] + extra * 1000;
  const next = level < LEVEL_XP.length ? LEVEL_XP[level] : floor + 1000;
  return { level, floor, next, ratio: Math.max(0, Math.min(1, (xp - floor) / (next - floor))) };
}

/* ---------------------------------- Stickers -------------------------------- */

export const STICKER_PAGES: { id: string; items: string[] }[] = [
  { id: "farm", items: ["cow", "pig", "sheep", "horse", "rooster", "duck", "goat", "rabbit", "dog", "cat", "chicken", "turkey"] },
  { id: "wild", items: ["lion", "tiger", "elephant", "giraffe", "zebra", "monkey", "bear", "fox", "deer", "hedgehog", "owl", "snake"] },
  { id: "sea", items: ["whale", "dolphin", "octopus", "crab", "jellyfish", "shark", "turtle", "seal", "fish", "shell", "penguin", "ship"] },
  { id: "garden", items: ["butterfly", "bee", "ladybug", "snail", "ant", "beetle", "spider", "frog", "parrot", "eagle", "bird", "rose"] },
  { id: "treats", items: ["ice_cream", "cupcake", "doughnut", "lollipop", "cookie", "cake", "strawberry", "cherries", "watermelon", "pancakes", "popcorn", "honey"] },
  { id: "magic", items: ["unicorn", "dragon", "castle", "crown", "rainbow", "rocket", "robot", "dinosaur", "sparkles", "star", "i:hive", "i:trophy"] },
];
export const ALL_STICKERS = STICKER_PAGES.flatMap((p) => p.items);

function pickSticker(p: Progress): string | null {
  const left = ALL_STICKERS.filter((s) => !p.stickers.includes(s));
  if (!left.length) return null;
  // Fill pages in order so a page completes now and then: prefer the first
  // page that is not full, but keep some surprise inside it.
  const page = STICKER_PAGES.find((pg) => pg.items.some((s) => !p.stickers.includes(s)))!;
  const options = page.items.filter((s) => !p.stickers.includes(s));
  return options[Math.floor(Math.random() * options.length)] ?? left[0];
}

/* ----------------------------------- Badges --------------------------------- */

export interface BadgeDef {
  id: string;
  icon: string;
  goal: number;
  value: (p: Progress, lang: Lang) => number;
}

const totalStars = (p: Progress) => Object.values(p.stars).reduce((a, b) => a + b, 0);
const playedIn = (p: Progress, group: GroupId) => MISSIONS.filter((m) => m.group === group && (p.plays[m.id] ?? 0) > 0).length;
const groupsTried = (p: Progress) => (["sounds", "mouth", "listen", "words", "think", "create"] as GroupId[]).filter((g) => playedIn(p, g) > 0).length;
export const soundMastery = (p: Progress, lang: Lang, sound: string) =>
  MASTERY_ACTS.reduce((sum, act) => sum + (p.stars[soundMissionId(lang, sound, act)] ?? 0), 0);
const masteredSounds = (p: Progress, lang: Lang) => SPEECH_SOUNDS[lang].filter((s) => soundMastery(p, lang, s.id) >= 9).length;

export const BADGES: BadgeDef[] = [
  { id: "first", icon: "i:sparkles", goal: 1, value: (p) => Object.values(p.plays).reduce((a, b) => a + b, 0) },
  { id: "streak3", icon: "i:flame", goal: 3, value: (p) => p.bestStreak },
  { id: "streak7", icon: "i:honey", goal: 7, value: (p) => p.bestStreak },
  { id: "streak30", icon: "i:trophy", goal: 30, value: (p) => p.bestStreak },
  { id: "talker", icon: "i:mic", goal: 25, value: (p) => p.wordsSaid },
  { id: "chatterbox", icon: "i:bubble", goal: 150, value: (p) => p.wordsSaid },
  { id: "sound1", icon: "snake", goal: 1, value: (p, l) => masteredSounds(p, l) },
  { id: "sound4", icon: "tiger", goal: 4, value: (p, l) => masteredSounds(p, l) },
  { id: "mouth", icon: "bee:kiss", goal: 40, value: (p) => p.mouthMoves },
  { id: "breath", icon: "candle", goal: 15, value: (p) => p.blows },
  { id: "ears", icon: "i:ear", goal: 6, value: (p) => playedIn(p, "listen") },
  { id: "explorer", icon: "i:leaf", goal: 6, value: (p) => groupsTried(p) },
  { id: "daily5", icon: "i:gift", goal: 5, value: (p) => p.dailyClaims },
  { id: "stars50", icon: "i:star", goal: 50, value: (p) => totalStars(p) },
  { id: "stickers24", icon: "unicorn", goal: 24, value: (p) => p.stickers.length },
  { id: "album", icon: "i:sticker", goal: ALL_STICKERS.length, value: (p) => p.stickers.length },
];

function newBadges(p: Progress, lang: Lang): string[] {
  return BADGES.filter((b) => !p.badges.includes(b.id) && b.value(p, lang) >= b.goal).map((b) => b.id);
}

/* ------------------------------- Daily adventure ---------------------------- */

function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
}

/**
 * Three activities a day, same for the whole day: a warm-up for the mouth,
 * a speech-sound practice (the least practised sound first), and one
 * listening / word game. That is a full, short speech-practice routine.
 */
export function dailyPlan(lang: Lang, day = dayKey()): Mission[] {
  const rnd = seeded(`${day}-${lang}`);
  const pick = <T,>(list: T[]) => list[Math.floor(rnd() * list.length)];
  const pool = missionsFor(lang);
  const mouth = pick(pool.filter((m) => m.group === "mouth" && m.engine));
  // Rotate through every speech sound, one per day, so the plan never changes during a day.
  // The tricky sounds are what speech practice is about, so the daily plan rotates through them.
  const sounds = SPEECH_SOUNDS[lang].filter((s) => s.core);
  const dayNumber = Math.floor(new Date(`${day}T12:00:00`).getTime() / 86400000);
  const target = sounds[((dayNumber % sounds.length) + sounds.length) % sounds.length];
  const act = pick(SOUND_ACTS);
  const speech = pool.find((m) => m.id === soundMissionId(lang, target.id, act))!;
  const third = pick(pool.filter((m) => (m.group === "listen" || m.group === "words") && m.engine));
  return [mouth, speech, third].filter(Boolean);
}

/* --------------------------------- Completing ------------------------------- */

export interface Reward {
  stars: number;
  xp: number;
  sticker: string | null;
  badges: string[];
  streak: number;
  streakUp: boolean;
  dailyDone: number;
  dailyTotal: number;
  dailyComplete: boolean;
  levelUp: number | null;
  /** The game itself reached a new level (harder, more rounds next time). */
  gameLevelUp: number | null;
}

export interface Practice { words?: number; blows?: number; moves?: number }

/** Records a finished game and returns what the child earned. */
export function completeGame(prev: Progress, missionId: string, stars: number, lang: Lang, practice: Practice = {}): { next: Progress; reward: Reward } {
  const p: Progress = JSON.parse(JSON.stringify(prev));
  const today = dayKey();
  const firstPlay = !(p.plays[missionId] > 0);
  const oldLevel = levelInfo(p.xp).level;
  const oldGameLevel = levelForPlays(p.plays[missionId] ?? 0);

  p.plays[missionId] = (p.plays[missionId] ?? 0) + 1;
  p.stars[missionId] = Math.max(p.stars[missionId] ?? 0, stars);
  p.wordsSaid += practice.words ?? 0;
  p.blows += practice.blows ?? 0;
  p.mouthMoves += practice.moves ?? 0;

  // Streak: one game a day keeps it going.
  let streakUp = false;
  if (p.lastDay !== today) {
    p.streak = p.lastDay === yesterdayKey() ? p.streak + 1 : 1;
    p.bestStreak = Math.max(p.bestStreak, p.streak);
    p.lastDay = today;
    if (!p.days.includes(today)) p.days = [...p.days, today].slice(-400);
    streakUp = true;
  }

  // Daily adventure.
  if (p.daily.day !== today) p.daily = { day: today, done: [], claimed: false };
  const plan = dailyPlan(lang, today).map((m) => m.id);
  if (plan.includes(missionId) && !p.daily.done.includes(missionId)) p.daily.done = [...p.daily.done, missionId];
  const dailyComplete = plan.every((id) => p.daily.done.includes(id)) && !p.daily.claimed;

  // XP: playing always counts; stars and the first try count extra.
  let xp = 10 + stars * 5 + (firstPlay ? 15 : 0);
  if (streakUp) xp += 10;
  p.xp += xp;

  // A sticker for every new game finished.
  let sticker: string | null = null;
  if (firstPlay && stars > 0) {
    sticker = pickSticker(p);
    if (sticker) p.stickers = [...p.stickers, sticker];
  }

  const badges = newBadges(p, lang);
  p.badges = [...p.badges, ...badges];
  const newLevel = levelInfo(p.xp).level;

  return {
    next: p,
    reward: {
      stars, xp, sticker, badges, streak: p.streak, streakUp,
      dailyDone: plan.filter((id) => p.daily.done.includes(id)).length, dailyTotal: plan.length, dailyComplete,
      levelUp: newLevel > oldLevel ? newLevel : null,
      gameLevelUp: levelForPlays(p.plays[missionId]) > oldGameLevel ? levelForPlays(p.plays[missionId]) : null,
    },
  };
}

/** Opens today's gift after all three daily activities. */
export function claimDaily(prev: Progress, lang: Lang): { next: Progress; sticker: string | null; badges: string[]; xp: number } {
  const p: Progress = JSON.parse(JSON.stringify(prev));
  if (p.daily.day !== dayKey() || p.daily.claimed) return { next: prev, sticker: null, badges: [], xp: 0 };
  p.daily.claimed = true;
  p.dailyClaims += 1;
  p.xp += 40;
  const sticker = pickSticker(p);
  if (sticker) p.stickers = [...p.stickers, sticker];
  const badges = newBadges(p, lang);
  p.badges = [...p.badges, ...badges];
  return { next: p, sticker, badges, xp: 40 };
}

export const dailyDoneIds = (p: Progress) => (p.daily.day === dayKey() ? p.daily.done : []);
export const dailyClaimed = (p: Progress) => p.daily.day === dayKey() && p.daily.claimed;

/** Days played in the last 7 days (oldest first) for the week strip. */
export function lastWeek(p: Progress) {
  const out: { key: string; played: boolean; weekday: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    out.push({ key, played: p.days.includes(key), weekday: d.getDay() });
  }
  return out;
}

/* ---------------------------------- Levels ---------------------------------- */

/** Games grow with the child: level 2 after two finishes, level 3 after five. */
/** Plays needed for each game level (level 1 is free). */
export const LEVEL_PLAYS = [0, 2, 4, 7, 11] as const;
export const MAX_GAME_LEVEL = LEVEL_PLAYS.length;

export const levelForPlays = (n: number) => {
  let level = 1;
  LEVEL_PLAYS.forEach((need, i) => { if (n >= need) level = i + 1; });
  return level;
};

export const gameLevel = (p: Progress, id: string) => levelForPlays(p.plays[id] ?? 0);

/** 0..1 progress towards the next game level (1 when the top level is reached). */
export const gameLevelProgress = (p: Progress, id: string) => {
  const n = p.plays[id] ?? 0;
  const level = levelForPlays(n);
  if (level >= MAX_GAME_LEVEL) return 1;
  const from = LEVEL_PLAYS[level - 1];
  const to = LEVEL_PLAYS[level];
  return (n - from) / (to - from);
};

/** A copy of the mission with a harder setup for higher levels (more choices, more rounds). */
export function withLevel(m: Mission, level: number): Mission {
  if (level <= 1 || !m.engine) return m;
  const up = level - 1;
  const c = { ...(m.config as Record<string, unknown>) };
  const num = (k: string, fallback: number) => (typeof c[k] === "number" ? (c[k] as number) : fallback);
  switch (m.engine) {
    case "quiz":
      if (c.mode !== "pair") c.options = Math.min(6, num("options", 3) + up);
      c.rounds = num("rounds", 8) + up * 2;
      break;
    case "sort":
      c.perBin = num("perBin", 4) + Math.min(up, 3);
      break;
    case "count":
    case "say":
    case "where":
    case "spot":
      c.rounds = num("rounds", 8) + up * 2;
      break;
    case "hunt":
      c.field = Math.min(10, 6 + up * 2);
      break;
    case "catch":
      c.speed = 1 + up * 0.18;
      c.goal = 8 + up * 2;
      break;
    default:
      break;
  }
  return { ...m, config: c };
}
