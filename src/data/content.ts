import type { Lang } from "./i18n";

export type GameId =
  | "memory"
  | "picturePuzzle"
  | "animals"
  | "syllable"
  | "cloudHop"
  | "coloring"
  | "feedDino"
  | "balloons"
  | "shapeSorter"
  | "letterTrain"
  | "roboCode"
  | "mathRocket";

export type GroupId = "speak" | "look" | "create";

export interface Mission {
  id: GameId;
  group: GroupId;
  age: number;
  color: string;
  tint: string;
  featured?: boolean;
}

export const MISSIONS: Mission[] = [
  { id: "animals", group: "speak", age: 3, color: "#58B99B", tint: "#E6F7F0" },
  { id: "syllable", group: "speak", age: 4, color: "#E9965B", tint: "#FFF0E3" },
  { id: "letterTrain", group: "speak", age: 5, color: "#6CA8E8", tint: "#E8F3FF" },
  { id: "picturePuzzle", group: "look", age: 4, color: "#EC7B86", tint: "#FFE9EC", featured: true },
  { id: "memory", group: "look", age: 3, color: "#9A86DB", tint: "#F0EBFF" },
  { id: "cloudHop", group: "look", age: 4, color: "#48ABC4", tint: "#E6F8FC" },
  { id: "coloring", group: "create", age: 3, color: "#E2A543", tint: "#FFF5DE" },
  { id: "feedDino", group: "create", age: 3, color: "#7EAD5B", tint: "#EEF7E6" },
  { id: "balloons", group: "create", age: 3, color: "#DD7AA5", tint: "#FFEAF3" },
  { id: "shapeSorter", group: "create", age: 3, color: "#E98763", tint: "#FFEDE5" },
  { id: "roboCode", group: "create", age: 5, color: "#4BA9A5", tint: "#E5F7F5" },
  { id: "mathRocket", group: "create", age: 5, color: "#8474CD", tint: "#EFEBFF" },
];

export const GROUP_ORDER: GroupId[] = ["speak", "look", "create"];

/* ---------------------------------- Art ---------------------------------- */

export const MEMORY_BUDDIES = [
  "tala",
  "tiko",
  "cat",
  "bunny",
  "fox",
  "bear",
  "frog",
  "owl",
  "panda",
  "lion",
  "penguin",
  "dino",
  "mouse",
  "whale",
] as const;

export type BuddyId = (typeof MEMORY_BUDDIES)[number];

export const MEMORY_ROUNDS = [
  { pairs: 2 },
  { pairs: 3 },
  { pairs: 4 },
  { pairs: 6 },
];

/* ------------------------------- Picture puzzle ------------------------------- */

export type PuzzleScene = "cat" | "rocket" | "whale" | "snail" | "cottage" | "dino";

export const PUZZLE_ROUNDS: { scene: PuzzleScene; size: 2 | 3; labelKey: string }[] = [
  { scene: "cat", size: 2, labelKey: "sceneCat" },
  { scene: "rocket", size: 2, labelKey: "sceneRocket" },
  { scene: "whale", size: 3, labelKey: "sceneWhale" },
  { scene: "snail", size: 3, labelKey: "sceneSnail" },
  { scene: "cottage", size: 3, labelKey: "sceneCottage" },
  { scene: "dino", size: 3, labelKey: "sceneDino" },
];

export const puzzleImage = (scene: PuzzleScene) => `${import.meta.env.BASE_URL}images/puzzles/${scene}.svg`;

/* ---------------------------------- Animals --------------------------------- */

export type AnimalId = "cow" | "dog" | "cat" | "sheep" | "duck" | "pig" | "owl" | "horse";

export const ANIMALS: { id: AnimalId; scene: "farm" | "cozy"; color: string }[] = [
  { id: "cow", scene: "farm", color: "#F4B786" },
  { id: "dog", scene: "farm", color: "#E7BA8F" },
  { id: "cat", scene: "farm", color: "#F3C46D" },
  { id: "sheep", scene: "farm", color: "#E7DFF5" },
  { id: "duck", scene: "farm", color: "#FFE083" },
  { id: "pig", scene: "farm", color: "#F4B7C9" },
  { id: "horse", scene: "cozy", color: "#D9AB8B" },
  { id: "owl", scene: "cozy", color: "#9DCCD8" },
];

/* ---------------------------------- Shapes ---------------------------------- */

export type ShapeId = "circle" | "square" | "triangle" | "star" | "heart" | "diamond";

export const SHAPES: { id: ShapeId; color: string; soft: string }[] = [
  { id: "circle", color: "#F08A72", soft: "#FFE4DD" },
  { id: "square", color: "#6AAEDF", soft: "#E5F2FD" },
  { id: "triangle", color: "#F2BE50", soft: "#FFF4D8" },
  { id: "star", color: "#9A86DB", soft: "#F0EBFF" },
  { id: "heart", color: "#E3779F", soft: "#FFE8F0" },
  { id: "diamond", color: "#5DB6A2", soft: "#E1F5EF" },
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

export type ColoringSceneId = "butterfly" | "fish" | "flower" | "rocket" | "cat" | "house";

export const COLORING_SCENES: ColoringSceneId[] = ["butterfly", "fish", "rocket", "flower", "cat", "house"];

/* --------------------------------- Feed Munch -------------------------------- */

export const FOODS = ["apple", "banana", "carrot", "berry", "pear", "cookie"] as const;
export type FoodId = (typeof FOODS)[number];

export const FEED_ROUNDS: { food: FoodId; distractors: FoodId[] }[] = [
  { food: "apple", distractors: ["banana"] },
  { food: "banana", distractors: ["pear"] },
  { food: "carrot", distractors: ["apple", "cookie"] },
  { food: "berry", distractors: ["banana", "carrot"] },
  { food: "pear", distractors: ["apple", "berry"] },
  { food: "cookie", distractors: ["carrot", "pear"] },
  { food: "apple", distractors: ["pear", "berry"] },
  { food: "banana", distractors: ["carrot", "cookie"] },
  { food: "carrot", distractors: ["berry", "apple"] },
  { food: "berry", distractors: ["banana", "pear"] },
  { food: "pear", distractors: ["cookie", "carrot"] },
  { food: "cookie", distractors: ["apple", "banana"] },
];

/* --------------------------------- Balloons --------------------------------- */

export const BALLOON_COUNTS = [3, 4, 5, 4, 6, 5];
export const BALLOON_COLORS = ["#F48C8C", "#F4BE58", "#79C7B4", "#7BAEEB", "#B79BE0", "#EB96B4"];

/* --------------------------------- Sound Train ------------------------------- */

export type TrainWord = { vocab: string; letter: string };

const LETTER_TRAINS: Record<Lang, TrainWord[][]> = {
  en: [
    [
      { vocab: "apple", letter: "A" },
      { vocab: "ball", letter: "B" },
      { vocab: "cat", letter: "C" },
      { vocab: "duck", letter: "D" },
    ],
    [
      { vocab: "fish", letter: "F" },
      { vocab: "hat", letter: "H" },
      { vocab: "moon", letter: "M" },
      { vocab: "sun", letter: "S" },
    ],
    [
      { vocab: "tree", letter: "T" },
      { vocab: "leaf", letter: "L" },
      { vocab: "rainbow", letter: "R" },
      { vocab: "cloud", letter: "C" },
    ],
  ],
  de: [
    [
      { vocab: "apple", letter: "A" },
      { vocab: "ball", letter: "B" },
      { vocab: "cat", letter: "K" },
      { vocab: "duck", letter: "E" },
    ],
    [
      { vocab: "fish", letter: "F" },
      { vocab: "hat", letter: "H" },
      { vocab: "moon", letter: "M" },
      { vocab: "sun", letter: "S" },
    ],
    [
      { vocab: "tree", letter: "B" },
      { vocab: "rainbow", letter: "R" },
      { vocab: "owl", letter: "E" },
      { vocab: "cloud", letter: "W" },
    ],
  ],
  bs: [
    [
      { vocab: "apple", letter: "J" },
      { vocab: "balloon", letter: "B" },
      { vocab: "cat", letter: "M" },
      { vocab: "duck", letter: "P" },
    ],
    [
      { vocab: "fish", letter: "R" },
      { vocab: "hat", letter: "Š" },
      { vocab: "moon", letter: "M" },
      { vocab: "sun", letter: "S" },
    ],
    [
      { vocab: "tree", letter: "D" },
      { vocab: "leaf", letter: "L" },
      { vocab: "owl", letter: "S" },
      { vocab: "whale", letter: "K" },
    ],
  ],
};

export const getLetterTrains = (lang: Lang): TrainWord[][] => LETTER_TRAINS[lang];

export const LETTER_DISTRACTORS: Record<Lang, string[]> = {
  en: ["A", "B", "C", "D", "F", "H", "L", "M", "R", "S", "T", "W"],
  de: ["A", "B", "E", "F", "H", "K", "L", "M", "R", "S", "W"],
  bs: ["B", "D", "J", "K", "L", "M", "P", "R", "S", "Š", "T"],
};

/* --------------------------------- Pip’s Path -------------------------------- */

export interface RoboLevel {
  grid: number;
  start: [number, number]; // col, row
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
  ],
  [
    { a: 4, b: 3, op: "+", answer: 7 },
    { a: 5, b: 2, op: "+", answer: 7 },
    { a: 6, b: 2, op: "-", answer: 4 },
    { a: 7, b: 3, op: "-", answer: 4 },
  ],
  [
    { a: 5, b: 5, op: "+", answer: 10 },
    { a: 8, b: 3, op: "-", answer: 5 },
    { a: 6, b: 4, op: "+", answer: 10 },
    { a: 9, b: 4, op: "-", answer: 5 },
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

/* ------------------------------- Syllable Garden ----------------------------- */

export const SYLLABLE_ORDER: Record<Lang, string[]> = {
  en: ["sun", "apple", "fish", "rabbit", "butterfly", "flower", "elephant", "rainbow"],
  de: ["tree", "sun", "fish", "apple", "butterfly", "flower", "elephant", "rainbow"],
  bs: ["rabbit", "cat", "fish", "apple", "banana", "butterfly", "umbrella", "car"],
};
