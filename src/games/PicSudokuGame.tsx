import React, { useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";
import { missionById, starsFor, tx, useLater } from "./kit";

const SETS = [
  ["apple", "banana", "strawberry", "pear"],
  ["cat", "dog", "rabbit", "frog"],
  ["sun", "moon", "star", "cloud"],
  ["car", "bus", "train", "airplane"],
  ["red", "blue", "yellow", "green"],
];
const ROUNDS = 3;
const TIP = tx("Every row and column has each picture once", "Jedes Bild einmal in jeder Reihe und Spalte", "Svaka slika jednom u svakom redu i koloni");

/** A valid grid: 3×3 Latin square, or 4×4 with 2×2 boxes, then shuffled. */
function makeGrid(n: 3 | 4): number[][] {
  let g = n === 3
    ? [[0, 1, 2], [1, 2, 0], [2, 0, 1]]
    : [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
  const sym = shuffle(Array.from({ length: n }, (_, i) => i));
  if (n === 3) {
    const rows = shuffle([0, 1, 2]);
    const cols = shuffle([0, 1, 2]);
    g = rows.map((r) => cols.map((c) => g[r][c]));
  } else {
    const band = (): number[] => {
      const bands = shuffle([0, 1]);
      return bands.flatMap((b) => shuffle([b * 2, b * 2 + 1]));
    };
    const rows = band();
    const cols = band();
    g = rows.map((r) => cols.map((c) => g[r][c]));
  }
  return g.map((row) => row.map((v) => sym[v]));
}

/** Picture sudoku: fill the empty squares so every row and column has each picture once. */
const PicSudokuGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("picSudoku");
  const later = useLater();
  const rounds = useMemo(() => shuffle(SETS).slice(0, ROUNDS).map((set, r) => {
    const n: 3 | 4 = level + r >= 4 ? 4 : 3;
    const grid = makeGrid(n);
    const blanks = n === 3 ? Math.min(6, 3 + level + r - 1) : Math.min(10, 4 + level + r);
    const holes = new Set(shuffle(Array.from({ length: n * n }, (_, i) => i)).slice(0, blanks));
    return { n, set: set.slice(0, n), grid, holes };
  }), [level]);
  const [round, setRound] = useState(0);
  const [filled, setFilled] = useState<Record<number, number>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const p = rounds[round];
  const open = [...p.holes].filter((c) => filled[c] == null);

  const choose = (sym: number) => {
    const cell = selected ?? open[0];
    if (cell == null) return;
    const answer = p.grid[Math.floor(cell / p.n)][cell % p.n];
    if (sym !== answer) {
      sounds.play("soft");
      setWrong(cell);
      setMistakes((m) => m + 1);
      later(() => setWrong(null), 450);
      return;
    }
    sounds.play("pop");
    const next = { ...filled, [cell]: sym };
    setFilled(next);
    const left = [...p.holes].filter((c) => next[c] == null);
    setSelected(left[0] ?? null);
    if (!left.length) {
      sounds.play("success");
      const n = round + 1;
      if (n >= rounds.length) later(() => onComplete(starsFor(mistakes, 1, 4)), 1200);
      else {
        onComplete(n, { silent: true });
        later(() => { setRound(n); setFilled({}); setSelected(null); }, 1400);
      }
    }
  };

  const current = selected ?? open[0];

  return (
    <GameShell mission={mission} current={round + 1} total={rounds.length} onBack={onBack} introKey="ins.sudoku">
      <div className="kit-sudoku">
        <p className="bb-maze-tip">{TIP[lang]}</p>
        <div className="kit-square">
          <div className={`kit-sudoku-grid is-${p.n}`} style={{ gridTemplateColumns: `repeat(${p.n}, 1fr)` }}>
          {p.grid.flat().map((v, cell) => {
            const hole = p.holes.has(cell);
            const val = hole ? filled[cell] : v;
            return (
              <button
                key={`${round}-${cell}`}
                type="button"
                className={`kit-sudoku-cell${hole ? " is-hole" : ""}${hole && val != null ? " is-filled" : ""}${current === cell && hole && val == null ? " is-selected" : ""}${wrong === cell ? " is-wrong" : ""}`}
                onClick={() => { if (hole && val == null) { sounds.play("tap"); setSelected(cell); } }}
                disabled={!hole || val != null}
              >
                {val != null && <Picto id={p.set[val]} />}
              </button>
            );
          })}
        </div>
        </div>
        <div className="kit-sudoku-palette">
          {p.set.map((id, sym) => (
            <button key={id} type="button" className="kit-sudoku-pick" onClick={() => choose(sym)}>
              <Picto id={id} />
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default PicSudokuGame;
