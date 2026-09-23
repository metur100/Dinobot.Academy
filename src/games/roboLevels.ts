// Robo-Code levels. S = robot start, G = battery (goal), * = star to collect,
// # = rock, T = tree, ~ = water, . = free.  Every level is checked to be solvable (see solve()).
export const LEVELS: string[][] = [
  ["....", "S.G.", "...."],
  [".S..", "....", ".G.."],
  ["S...", "....", "...G"],
  ["S#G", "..."],
  ["S.*.", "....", "...G"],
  ["..G..", ".###.", "..S.."],
  ["S.T..", "..T.G", "....."],
  [".....", ".*.*.", "..S..", "..#..", "..G.."],
  ["S~~~G", ".~.~.", "....."],
  ["T.*..T", "..T...", "S.T.*G", "......"],
  ["S.....", "####..", "G....."],
  ["..G..", ".~~~.", ".~*~.", ".....", "..S.."],
  ["S....", "~~~.~", ".*...", "....G"],
  ["S..~..", ".#.~.#", ".#...G", ".#.~.#", "*..~.."],
  ["..*..", ".#.#.", "S...G", ".#.#.", "..*.."],
  ["G...*", "~~~.~", "*....", ".~~~~", "S...."],
  [".*.#G", ".T.#.", ".T...", "S#.*."],
  ["S.#.*", "..#..", ".....", "*.#.G"],
  ["*.....", ".####.", ".#..#.", ".#G.#.", ".#..#.", "S....."],
  ["S.#*..", "..#.#.", "*...#.", ".##.#.", "....#G", "......"],
];

export type Dir = "U" | "D" | "L" | "R";
export const DIRS: Record<Dir, [number, number]> = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };

export type Parsed = {
  rows: number;
  cols: number;
  start: [number, number];
  goal: [number, number];
  stars: [number, number][];
  blocked: (r: number, c: number) => boolean;
  cell: (r: number, c: number) => string;
};

export const parse = (lv: string[]): Parsed => {
  let start: [number, number] = [0, 0];
  let goal: [number, number] = [0, 0];
  const stars: [number, number][] = [];
  lv.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      if (ch === "S") start = [r, c];
      if (ch === "G") goal = [r, c];
      if (ch === "*") stars.push([r, c]);
    })
  );
  const rows = lv.length;
  const cols = lv[0].length;
  const cell = (r: number, c: number) => lv[r]?.[c] ?? "#";
  const blocked = (r: number, c: number) => r < 0 || c < 0 || r >= rows || c >= cols || "#T~".includes(cell(r, c));
  return { rows, cols, start, goal, stars, blocked, cell };
};

/** Shortest command list from (r,c,mask) to the goal with all stars (BFS). null = impossible. */
export const solve = (p: Parsed, from?: { r: number; c: number; mask: number }): Dir[] | null => {
  const all = (1 << p.stars.length) - 1;
  const starIdx = (r: number, c: number) => p.stars.findIndex(([sr, sc]) => sr === r && sc === c);
  const s0 = from ?? { r: p.start[0], c: p.start[1], mask: 0 };
  const key = (r: number, c: number, m: number) => `${r},${c},${m}`;
  const prev = new Map<string, { k: string; d: Dir } | null>();
  const q: [number, number, number][] = [[s0.r, s0.c, s0.mask]];
  prev.set(key(s0.r, s0.c, s0.mask), null);
  while (q.length) {
    const [r, c, m] = q.shift()!;
    if (r === p.goal[0] && c === p.goal[1] && m === all) {
      const out: Dir[] = [];
      let k = key(r, c, m);
      while (prev.get(k)) {
        const pv = prev.get(k)!;
        out.unshift(pv.d);
        k = pv.k;
      }
      return out;
    }
    for (const d of Object.keys(DIRS) as Dir[]) {
      const nr = r + DIRS[d][0];
      const nc = c + DIRS[d][1];
      if (p.blocked(nr, nc)) continue;
      const si = starIdx(nr, nc);
      const nm = si >= 0 ? m | (1 << si) : m;
      const nk = key(nr, nc, nm);
      if (prev.has(nk)) continue;
      prev.set(nk, { k: key(r, c, m), d });
      q.push([nr, nc, nm]);
    }
  }
  return null;
};
