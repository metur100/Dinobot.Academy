import type { Lang } from "./i18n";
import { TRANSLATIONS } from "./i18n";
import { NEW_MISSIONS } from "./expanded";

export type GameId = string;
export type GroupId = "words" | "animals" | "letters" | "numbers" | "shapes" | "matching" | "logic" | "world" | "create" | "fun";
export type EngineKind = "quiz" | "memory" | "sort" | "count" | "spell" | "find" | "pop" | "sticker";
export type LocalizedText = { en: string; de: string; bs: string };

export interface Mission {
  id: GameId;
  group: GroupId;
  age: number;
  color: string;
  tint: string;
  title: LocalizedText;
  icon?: string;
  engine?: EngineKind;
  config?: Record<string, any>;
}

export const GROUP_ORDER: GroupId[] = ["words", "animals", "letters", "numbers", "shapes", "matching", "logic", "world", "create", "fun"];

export const GROUP_META: Record<GroupId, { title: LocalizedText; color: string; tint: string; icon: string }> = {
  words: { title: { en: "First Words", de: "Erste Wörter", bs: "Prve riječi" }, color: "#E9965B", tint: "#FFF0E3", icon: "apple" },
  animals: { title: { en: "Animals & Nature", de: "Tiere & Natur", bs: "Životinje i priroda" }, color: "#58B99B", tint: "#E6F7F0", icon: "cow" },
  letters: { title: { en: "Letters & Reading", de: "Buchstaben & Lesen", bs: "Slova i čitanje" }, color: "#6CA8E8", tint: "#E8F3FF", icon: "book" },
  numbers: { title: { en: "Numbers & Counting", de: "Zahlen & Zählen", bs: "Brojevi i brojanje" }, color: "#8474CD", tint: "#EFEBFF", icon: "game_die" },
  shapes: { title: { en: "Shapes & Colors", de: "Formen & Farben", bs: "Oblici i boje" }, color: "#E98763", tint: "#FFEDE5", icon: "circle" },
  matching: { title: { en: "Matching & Memory", de: "Zuordnen & Merken", bs: "Spajanje i pamćenje" }, color: "#EC7B86", tint: "#FFE9EC", icon: "puzzle_piece" },
  logic: { title: { en: "Logic & Patterns", de: "Logik & Muster", bs: "Logika i nizovi" }, color: "#4BA9A5", tint: "#E5F7F5", icon: "robot" },
  world: { title: { en: "Around Us", de: "Welt um uns", bs: "Svijet oko nas" }, color: "#7EAD5B", tint: "#EEF7E6", icon: "earth" },
  create: { title: { en: "Creative Play", de: "Kreativ spielen", bs: "Kreativna igra" }, color: "#E2A543", tint: "#FFF5DE", icon: "art_palette" },
  fun: { title: { en: "Brain & Fun", de: "Denken & Spaß", bs: "Mozgalice i zabava" }, color: "#48ABC4", tint: "#E6F8FC", icon: "balloon" },
};

type OldTitleId = keyof typeof TRANSLATIONS.en.missions;
const oldTitle = (id: OldTitleId): LocalizedText => ({
  en: TRANSLATIONS.en.missions[id].title,
  de: TRANSLATIONS.de.missions[id].title,
  bs: TRANSLATIONS.bs.missions[id].title,
});

const CUSTOM_GROUPS: { id: OldTitleId; group: GroupId; age: number }[] = [
  { id: "animals", group: "animals", age: 3 },
  { id: "echo", group: "fun", age: 4 },
  { id: "letterTrain", group: "letters", age: 5 },
  { id: "storySteps", group: "letters", age: 4 },
  { id: "picturePuzzle", group: "matching", age: 4 },
  { id: "memory", group: "matching", age: 3 },
  { id: "shapeSorter", group: "shapes", age: 3 },
  { id: "patternPath", group: "logic", age: 4 },
  { id: "feedDino", group: "world", age: 3 },
  { id: "roboCode", group: "logic", age: 5 },
  { id: "mathRocket", group: "numbers", age: 5 },
  { id: "coloring", group: "create", age: 3 },
  { id: "cloudHop", group: "fun", age: 3 },
  { id: "stickerStudio", group: "create", age: 3 },
];

const CUSTOM_MISSIONS: Mission[] = CUSTOM_GROUPS.map((m) => ({
  id: m.id,
  group: m.group,
  age: m.age,
  color: GROUP_META[m.group].color,
  tint: GROUP_META[m.group].tint,
  title: oldTitle(m.id),
}));

const EXPANDED_MISSIONS: Mission[] = (NEW_MISSIONS as unknown as Omit<Mission, "color" | "tint">[]).map((m) => ({
  ...m,
  color: GROUP_META[m.group].color,
  tint: GROUP_META[m.group].tint,
}));

/** 10 categories × 10 games = 100 activities. */
export const MISSIONS: Mission[] = [...CUSTOM_MISSIONS, ...EXPANDED_MISSIONS];

/* ---------------------------------- Memory ---------------------------------- */

export const MEMORY_BUDDIES = [
  "tala", "tiko", "cat", "bunny", "fox", "bear", "frog", "owl", "panda", "lion", "penguin", "dino", "mouse", "whale", "monkey", "rooster", "sheep", "horse",
] as const;

export type BuddyId = (typeof MEMORY_BUDDIES)[number];

export const MEMORY_OBJECTS = [
  "apple", "banana", "carrot", "berry", "pear", "cookie", "flower", "butterfly", "bird", "tree",
  "sun", "moon", "fish", "cloud", "star", "heart", "rocket", "boat", "cat", "duck", "dog", "frog", "boat", "cake",
];

export type MemoryKind = "buddies" | "objects" | "mixed";

export const MEMORY_ROUNDS: { pairs: number; kind: MemoryKind }[] = [
  { pairs: 2, kind: "buddies" },
  { pairs: 3, kind: "buddies" },
  { pairs: 4, kind: "objects" },
  { pairs: 5, kind: "objects" },
  { pairs: 6, kind: "mixed" },
  { pairs: 7, kind: "mixed" },
  { pairs: 8, kind: "mixed" },
];

/* ------------------------------- Picture puzzle ------------------------------- */

export type PuzzleScene = "cat" | "rocket" | "whale" | "snail" | "cottage" | "dino" | "puppy" | "robot";

export const PUZZLE_ROUNDS: { scene: PuzzleScene; size: 2 | 3; labelKey: string }[] = [
  { scene: "cat", size: 2, labelKey: "sceneCat" },
  { scene: "rocket", size: 2, labelKey: "sceneRocket" },
  { scene: "whale", size: 3, labelKey: "sceneWhale" },
  { scene: "snail", size: 3, labelKey: "sceneSnail" },
  { scene: "cottage", size: 3, labelKey: "sceneCottage" },
  { scene: "dino", size: 3, labelKey: "sceneDino" },
  { scene: "puppy", size: 3, labelKey: "scenePuppy" },
  { scene: "robot", size: 3, labelKey: "sceneRobot" },
];

export const puzzleImage = (scene: PuzzleScene) => `${import.meta.env.BASE_URL}images/puzzles/${scene}.svg`;

/* ---------------------------------- Animals --------------------------------- */

export type AnimalId = "cow" | "dog" | "cat" | "sheep" | "duck" | "pig" | "horse" | "frog" | "bird" | "elephant" | "monkey" | "rooster";

export const ANIMALS: { id: AnimalId; scene: "farm" | "friends"; color: string }[] = [
  { id: "cow", scene: "farm", color: "#F4B786" },
  { id: "sheep", scene: "farm", color: "#E7DFF5" },
  { id: "pig", scene: "farm", color: "#F4B7C9" },
  { id: "duck", scene: "farm", color: "#FFE083" },
  { id: "horse", scene: "farm", color: "#D9AB8B" },
  { id: "rooster", scene: "farm", color: "#F3C46D" },
  { id: "dog", scene: "friends", color: "#E7BA8F" },
  { id: "cat", scene: "friends", color: "#F3C46D" },
  { id: "bird", scene: "friends", color: "#9DCFE4" },
  { id: "frog", scene: "friends", color: "#A8D994" },
  { id: "elephant", scene: "friends", color: "#B8C8D8" },
  { id: "monkey", scene: "friends", color: "#D5AB8B" },
];

export const ANIMAL_QUIZ_LENGTH = 8;

/* ---------------------------------- Echo Pals -------------------------------- */

export const ECHO_PADS = ["tala", "tiko", "cat", "owl"] as const;
export type EchoPad = (typeof ECHO_PADS)[number];
export const ECHO_ROUNDS = [2, 2, 3, 3, 3, 4, 4, 4, 5];

/* ------------------------------ Pattern Path -------------------------------- */

export const PATTERN_ROUNDS: { seq: string[]; answer: string; options: string[] }[] = [
  { seq: ["apple", "banana", "apple", "banana", "apple"], answer: "banana", options: ["banana", "apple", "carrot"] },
  { seq: ["sun", "moon", "sun", "moon", "sun"], answer: "moon", options: ["sun", "moon", "cloud"] },
  { seq: ["cat", "duck", "cat", "duck", "cat"], answer: "duck", options: ["cat", "duck", "fish"] },
  { seq: ["flower", "leaf", "flower", "leaf", "flower"], answer: "leaf", options: ["flower", "leaf", "apple"] },
  { seq: ["car", "boat", "car", "boat", "car"], answer: "boat", options: ["car", "boat", "bird"] },
  { seq: ["pear", "pear", "apple", "apple", "pear"], answer: "pear", options: ["apple", "pear", "banana"] },
  { seq: ["cloud", "cloud", "sun", "sun", "cloud"], answer: "cloud", options: ["sun", "cloud", "moon"] },
  { seq: ["cookie", "cookie", "berry", "berry", "cookie"], answer: "cookie", options: ["berry", "cookie", "pear"] },
  { seq: ["frog", "frog", "bird", "bird", "frog"], answer: "frog", options: ["bird", "frog", "fish"] },
  { seq: ["star", "star", "heart", "heart", "star"], answer: "star", options: ["heart", "star", "rocket"] },
  { seq: ["apple", "banana", "pear", "apple", "banana"], answer: "pear", options: ["apple", "banana", "pear"] },
  { seq: ["cat", "duck", "fish", "cat", "duck"], answer: "fish", options: ["cat", "duck", "fish"] },
  { seq: ["car", "boat", "rocket", "car", "boat"], answer: "rocket", options: ["car", "boat", "rocket"] },
  { seq: ["flower", "leaf", "tree", "flower", "leaf"], answer: "tree", options: ["flower", "leaf", "tree"] },
  { seq: ["sun", "cloud", "rainbow", "sun", "cloud"], answer: "rainbow", options: ["sun", "cloud", "rainbow"] },
  { seq: ["apple", "apple", "banana", "apple", "apple"], answer: "banana", options: ["banana", "apple", "pear"] },
  { seq: ["sun", "moon", "moon", "sun", "moon"], answer: "moon", options: ["sun", "moon", "cloud"] },
  { seq: ["cat", "duck", "fish", "fish", "cat"], answer: "duck", options: ["cat", "duck", "fish"] },
  { seq: ["star", "star", "heart", "star", "star"], answer: "heart", options: ["heart", "star", "rocket"] },
  { seq: ["apple", "banana", "banana", "apple", "banana"], answer: "banana", options: ["apple", "banana", "carrot"] },
];

/* --------------------------------- Story Steps ------------------------------- */

export type StoryId = "plant" | "butterfly" | "chick" | "rain" | "bathdog" | "cake" | "appletree" | "daynight";

export const STORIES: { id: StoryId; palette: [string, string, string] }[] = [
  { id: "plant", palette: ["#FFF1D9", "#F1F8E8", "#E6F7F0"] },
  { id: "butterfly", palette: ["#F5F9E6", "#EEF8E8", "#F8EFFB"] },
  { id: "chick", palette: ["#FFF4DD", "#FFF1C8", "#FFF8EA"] },
  { id: "rain", palette: ["#EAF4FA", "#DDEEF8", "#F9F0DA"] },
  { id: "bathdog", palette: ["#F4E8DA", "#DFF3FA", "#F8FBF3"] },
  { id: "cake", palette: ["#FFF3DB", "#F7EAD8", "#FFE8EC"] },
  { id: "appletree", palette: ["#FFF3DA", "#EFF7E5", "#FFF6E7"] },
  { id: "daynight", palette: ["#C9EEFA", "#FFD5A6", "#5C6DA8"] },
];

/* ---------------------------------- Echo shapes ------------------------------- */

export type ShapeId = "circle" | "square" | "triangle" | "star" | "heart" | "diamond" | "oval" | "rectangle" | "pentagon" | "hexagon" | "cross";

export const SHAPES: { id: ShapeId; color: string; soft: string }[] = [
  { id: "circle", color: "#F08A72", soft: "#FFE4DD" },
  { id: "square", color: "#6AAEDF", soft: "#E5F2FD" },
  { id: "triangle", color: "#F2BE50", soft: "#FFF4D8" },
  { id: "star", color: "#9A86DB", soft: "#F0EBFF" },
  { id: "heart", color: "#E3779F", soft: "#FFE8F0" },
  { id: "diamond", color: "#5DB6A2", soft: "#E1F5EF" },
  { id: "oval", color: "#EA9C60", soft: "#FFEBDD" },
  { id: "rectangle", color: "#73B4DD", soft: "#E5F3FD" },
  { id: "pentagon", color: "#B28BDD", soft: "#F1E9FC" },
  { id: "hexagon", color: "#68B98D", soft: "#E4F5EA" },
  { id: "cross", color: "#E48B76", soft: "#FFEAE3" },
];

export const SHAPE_LEVELS: ShapeId[][] = [
  ["circle", "square", "triangle", "star", "heart"],
  ["diamond", "oval", "rectangle", "pentagon", "hexagon"],
  ["star", "heart", "oval", "pentagon", "cross"],
  ["circle", "triangle", "diamond", "rectangle", "cross"],
];

/* ---------------------------------- Coloring --------------------------------- */

export type ColorId = "red" | "orange" | "yellow" | "green" | "teal" | "blue" | "purple" | "pink";

export const PALETTE: { id: ColorId; hex: string }[] = [
  { id: "red", hex: "#F26D6D" },
  { id: "orange", hex: "#F5A04C" },
  { id: "yellow", hex: "#F7CF5D" },
  { id: "green", hex: "#7CBF7A" },
  { id: "teal", hex: "#54B9B0" },
  { id: "blue", hex: "#6A9FE8" },
  { id: "purple", hex: "#9C87DB" },
  { id: "pink", hex: "#EC8EB1" },
];

export type ColoringSceneId = "butterfly" | "fish" | "rocket" | "flower" | "cat" | "house" | "rainbow" | "tree";

export const COLORING_SCENES: ColoringSceneId[] = ["butterfly", "fish", "rocket", "flower", "cat", "house", "rainbow", "tree"];

/* --------------------------------- Feed Munch -------------------------------- */

export const FOODS = ["apple", "banana", "carrot", "berry", "pear", "cookie", "orange", "cheese", "bread", "milk"] as const;
export type FoodId = (typeof FOODS)[number];
export type DinoFriend = "munch" | "momo";

export const DINO_FRIENDS: { id: DinoFriend; color: string; belly: string; accent: string }[] = [
  { id: "munch", color: "#8CC98E", belly: "#BEE3AB", accent: "#F4B768" },
  { id: "momo", color: "#F19AB1", belly: "#FFD6DE", accent: "#B39AE4" },
];

export const FEED_ROUNDS: { friend: DinoFriend; food: FoodId }[] = [
  { friend: "munch", food: "apple" },
  { friend: "munch", food: "banana" },
  { friend: "munch", food: "carrot" },
  { friend: "munch", food: "berry" },
  { friend: "munch", food: "pear" },
  { friend: "munch", food: "orange" },
  { friend: "munch", food: "cheese" },
  { friend: "munch", food: "bread" },
  { friend: "munch", food: "cookie" },
  { friend: "munch", food: "milk" },
  { friend: "momo", food: "banana" },
  { friend: "momo", food: "berry" },
  { friend: "momo", food: "pear" },
  { friend: "momo", food: "apple" },
  { friend: "momo", food: "cheese" },
  { friend: "momo", food: "carrot" },
  { friend: "momo", food: "cookie" },
  { friend: "momo", food: "milk" },
  { friend: "momo", food: "orange" },
  { friend: "momo", food: "bread" },
];

/* ---------------------------------- Balloons --------------------------------- */

export const BALLOON_SCENES = ["meadow", "beach", "space", "garden"] as const;
export type BalloonScene = (typeof BALLOON_SCENES)[number];
export const BALLOON_COLORS = ["#F48C8C", "#F4BE58", "#79C7B4", "#7BAEEB", "#B79BE0", "#EB96B4", "#F1A35C", "#8BC98D"];
export const BALLOON_SURPRISES = ["star", "heart", "flower", "balloon", "bird", "butterfly", "apple", "cookie", "rocket", "cloud"];

/* --------------------------------- Sound Train ------------------------------- */

export type TrainWord = { vocab: string; letter: string };

const LETTER_TRAINS: Record<Lang, TrainWord[][]> = {
  en: [
    [
      { vocab: "apple", letter: "A" }, { vocab: "ball", letter: "B" }, { vocab: "cat", letter: "C" }, { vocab: "duck", letter: "D" }, { vocab: "fish", letter: "F" },
    ],
    [
      { vocab: "hat", letter: "H" }, { vocab: "moon", letter: "M" }, { vocab: "sun", letter: "S" }, { vocab: "tree", letter: "T" }, { vocab: "leaf", letter: "L" },
    ],
    [
      { vocab: "rainbow", letter: "R" }, { vocab: "owl", letter: "O" }, { vocab: "cloud", letter: "C" }, { vocab: "house", letter: "H" }, { vocab: "nest", letter: "N" },
    ],
    [
      { vocab: "whale", letter: "W" }, { vocab: "flower", letter: "F" }, { vocab: "boat", letter: "B" }, { vocab: "rocket", letter: "R" }, { vocab: "car", letter: "C" },
    ],
  ],
  de: [
    [
      { vocab: "apple", letter: "A" }, { vocab: "ball", letter: "B" }, { vocab: "cat", letter: "K" }, { vocab: "duck", letter: "E" }, { vocab: "fish", letter: "F" },
    ],
    [
      { vocab: "hat", letter: "H" }, { vocab: "moon", letter: "M" }, { vocab: "sun", letter: "S" }, { vocab: "tree", letter: "B" }, { vocab: "rainbow", letter: "R" },
    ],
    [
      { vocab: "owl", letter: "E" }, { vocab: "cloud", letter: "W" }, { vocab: "nest", letter: "N" }, { vocab: "carrot", letter: "K" }, { vocab: "banana", letter: "B" },
    ],
    [
      { vocab: "boat", letter: "B" }, { vocab: "cake", letter: "K" }, { vocab: "bird", letter: "V" }, { vocab: "rabbit", letter: "H" }, { vocab: "rocket", letter: "R" },
    ],
  ],
  bs: [
    [
      { vocab: "apple", letter: "J" }, { vocab: "balloon", letter: "B" }, { vocab: "cat", letter: "M" }, { vocab: "duck", letter: "P" }, { vocab: "fish", letter: "R" },
    ],
    [
      { vocab: "hat", letter: "Š" }, { vocab: "moon", letter: "M" }, { vocab: "sun", letter: "S" }, { vocab: "tree", letter: "D" }, { vocab: "leaf", letter: "L" },
    ],
    [
      { vocab: "car", letter: "A" }, { vocab: "cake", letter: "K" }, { vocab: "butterfly", letter: "L" }, { vocab: "cloud", letter: "O" }, { vocab: "bird", letter: "P" },
    ],
    [
      { vocab: "rainbow", letter: "D" }, { vocab: "nest", letter: "G" }, { vocab: "rabbit", letter: "Z" }, { vocab: "boat", letter: "B" }, { vocab: "flower", letter: "C" },
    ],
  ],
};

export const getLetterTrains = (lang: Lang): TrainWord[][] => LETTER_TRAINS[lang];

export const LETTER_DISTRACTORS: Record<Lang, string[]> = {
  en: ["A", "B", "C", "D", "F", "H", "K", "L", "M", "N", "O", "R", "S", "T", "W"],
  de: ["A", "B", "E", "F", "H", "K", "L", "M", "N", "R", "S", "V", "W"],
  bs: ["A", "B", "C", "D", "G", "J", "K", "L", "M", "O", "P", "R", "S", "Š", "Z"],
};

/* --------------------------------- Pip’s Path -------------------------------- */

export interface RoboLevel {
  grid: number;
  start: [number, number];
  goal: [number, number];
  walls: [number, number][];
  maxSteps: number;
}

export const ROBO_LEVELS: RoboLevel[] = [
  { grid: 4, start: [0, 3], goal: [3, 3], walls: [], maxSteps: 6 },
  { grid: 4, start: [0, 3], goal: [2, 1], walls: [[0, 2], [1, 2]], maxSteps: 7 },
  { grid: 4, start: [3, 3], goal: [0, 0], walls: [[1, 1], [1, 2], [2, 2]], maxSteps: 9 },
  { grid: 4, start: [0, 3], goal: [2, 0], walls: [[0, 1], [1, 1], [1, 2], [3, 2]], maxSteps: 9 },
  { grid: 4, start: [0, 0], goal: [3, 3], walls: [[2, 0], [1, 1], [2, 1], [2, 2]], maxSteps: 10 },
  { grid: 4, start: [3, 3], goal: [0, 0], walls: [[2, 3], [1, 2], [1, 1], [2, 1]], maxSteps: 10 },
  { grid: 4, start: [1, 3], goal: [1, 0], walls: [[0, 2], [1, 2], [1, 1], [3, 3]], maxSteps: 9 },
  { grid: 4, start: [0, 3], goal: [3, 0], walls: [[1, 2], [2, 2], [0, 1], [1, 1], [2, 0]], maxSteps: 10 },
  { grid: 4, start: [0, 3], goal: [3, 0], walls: [[1, 1], [2, 1], [1, 2]], maxSteps: 10 },
  { grid: 4, start: [3, 3], goal: [1, 0], walls: [[3, 1], [2, 1], [2, 2], [0, 2]], maxSteps: 10 },
  { grid: 4, start: [0, 3], goal: [3, 0], walls: [[1, 3], [2, 2], [2, 1], [1, 1]], maxSteps: 10 },
  { grid: 4, start: [0, 0], goal: [2, 3], walls: [[0, 2], [1, 2], [1, 1], [3, 1]], maxSteps: 10 },
];

export type RobotDir = "up" | "down" | "left" | "right";

export const DIR_DELTA: Record<RobotDir, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

/** Breadth-first search used by the hint button. */
export function shortestRobotPath(level: RoboLevel): RobotDir[] {
  const key = ([x, y]: [number, number]) => `${x},${y}`;
  const walls = new Set(level.walls.map(key));
  const queue: { pos: [number, number]; path: RobotDir[] }[] = [{ pos: level.start, path: [] }];
  const seen = new Set<string>([key(level.start)]);
  const dirs: RobotDir[] = ["right", "down", "up", "left"];
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur.pos[0] === level.goal[0] && cur.pos[1] === level.goal[1]) return cur.path;
    for (const d of dirs) {
      const [dx, dy] = DIR_DELTA[d];
      const nx = cur.pos[0] + dx;
      const ny = cur.pos[1] + dy;
      if (nx < 0 || ny < 0 || nx >= level.grid || ny >= level.grid) continue;
      if (walls.has(`${nx},${ny}`) || seen.has(`${nx},${ny}`)) continue;
      seen.add(`${nx},${ny}`);
      queue.push({ pos: [nx, ny], path: [...cur.path, d] });
    }
  }
  return [];
}

/* -------------------------------- Math Rocket ------------------------------- */

export type MathQuestion = { a: number; b: number; op: "+" | "-"; answer: number };

export const MATH_PLANETS: MathQuestion[][] = [
  [
    { a: 2, b: 1, op: "+", answer: 3 },
    { a: 3, b: 1, op: "+", answer: 4 },
    { a: 2, b: 2, op: "+", answer: 4 },
    { a: 4, b: 1, op: "+", answer: 5 },
    { a: 3, b: 3, op: "+", answer: 6 },
  ],
  [
    { a: 4, b: 3, op: "+", answer: 7 },
    { a: 5, b: 2, op: "+", answer: 7 },
    { a: 6, b: 2, op: "-", answer: 4 },
    { a: 7, b: 3, op: "-", answer: 4 },
    { a: 8, b: 1, op: "-", answer: 7 },
  ],
  [
    { a: 5, b: 5, op: "+", answer: 10 },
    { a: 8, b: 3, op: "-", answer: 5 },
    { a: 6, b: 4, op: "+", answer: 10 },
    { a: 9, b: 4, op: "-", answer: 5 },
    { a: 7, b: 2, op: "+", answer: 9 },
  ],
  [
    { a: 6, b: 3, op: "+", answer: 9 },
    { a: 9, b: 2, op: "-", answer: 7 },
    { a: 5, b: 4, op: "+", answer: 9 },
    { a: 8, b: 5, op: "-", answer: 3 },
    { a: 10, b: 4, op: "-", answer: 6 },
  ],
];

export function answerChoices(answer: number, salt: number): number[] {
  const pool = new Set<number>([answer]);
  let offset = 1;
  while (pool.size < 3) {
    if (answer - offset >= 0) pool.add(answer - offset);
    if (pool.size < 3 && answer + offset <= 10) pool.add(answer + offset);
    offset++;
  }
  const arr = [...pool];
  const shift = salt % arr.length;
  return [...arr.slice(shift), ...arr.slice(0, shift)];
}

/* -------------------------------- Sticker Studio ------------------------------ */

export const STICKER_SCENES: { id: "garden" | "beach" | "space" | "party"; stickers: string[]; sky: string }[] = [
  { id: "garden", stickers: ["flower", "butterfly", "cat", "tree", "sun", "cloud", "apple", "pear", "rabbit", "bird"], sky: "#E4F5EA" },
  { id: "beach", stickers: ["whale", "boat", "fish", "sun", "cloud", "bird", "ball", "heart", "star", "duck"], sky: "#E4F6FB" },
  { id: "space", stickers: ["rocket", "star", "moon", "cloud", "heart", "ball", "owl", "cat", "fish", "rainbow"], sky: "#E7E3FC" },
  { id: "party", stickers: ["cake", "balloon", "cookie", "apple", "banana", "star", "heart", "cat", "duck", "hat"], sky: "#FFE9EF" },
];

/* ---------------------------------- Cloud Hop -------------------------------- */

export const HOP_WORLDS = ["sceneMeadow", "sceneSeaside", "sceneNight", "sceneRainbow"] as const;
export const HOP_SCENE_SECONDS = 15;
