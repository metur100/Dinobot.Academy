import React, { useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";
import { missionById, starsFor, tx, useLater } from "./kit";

const COLS = 4;
const ROWS = 3;
const ROUNDS = 3;
const SCENES = [
  { bg: "linear-gradient(#cdeaf7 0%, #eaf6e3 58%, #bfe0a6 100%)", items: ["cow", "sheep", "pig", "duck", "horse", "rooster", "tree", "flower", "sun", "cloud", "dog", "cat", "tractor", "rabbit"] },
  { bg: "linear-gradient(#a8dff5 0%, #dff4f3 60%, #f3dcae 100%)", items: ["fish", "whale", "dolphin", "octopus", "crab", "jellyfish", "turtle", "seal", "shell", "ship", "sun", "shark", "boat"] },
  { bg: "linear-gradient(#fdf1dc 0%, #f8e6cf 100%)", items: ["bed", "chair", "teddy", "book", "ball", "lamp", "alarm_clock", "sofa", "kite", "robot", "drum", "guitar", "cat", "plate"] },
  { bg: "linear-gradient(#2f3a6b 0%, #5a5496 70%, #8a78b8 100%)", items: ["moon", "star", "rocket", "earth", "astronaut", "cloud", "sparkles", "robot", "comet", "airplane", "helicopter", "owl"] },
];
const TIP = tx("Find what is different in the bottom picture", "Finde, was im unteren Bild anders ist", "Pronađi šta je drugačije na donjoj slici");

interface Cell { cell: number; id: string; alt: string | null; dx: number; dy: number; tilt: number }

/** Spot the difference: two scenes, the bottom one has a few changes. Tap them in either picture. */
const SpotDiffGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("spotDiff");
  const later = useLater();
  const diffs = Math.min(5, 2 + Math.ceil(level / 2));
  const rounds = useMemo(() => shuffle(SCENES).slice(0, ROUNDS).map((scene) => {
    const pool = shuffle(scene.items.filter((id) => id !== "lamp" && id !== "comet"));
    const count = Math.min(COLS * ROWS - 1, 7 + level);
    const cells = shuffle(Array.from({ length: COLS * ROWS }, (_, i) => i)).slice(0, count);
    const list: Cell[] = cells.map((cell, i) => ({ cell, id: pool[i % pool.length], alt: null, dx: Math.random() * 24 - 12, dy: Math.random() * 20 - 10, tilt: Math.random() * 16 - 8 }));
    // A change is either a missing picture or a swapped one.
    shuffle(list).slice(0, diffs).forEach((c, k) => {
      const spare = pool.filter((id) => !list.some((x) => x.id === id));
      c.alt = k % 2 === 0 || !spare.length ? "" : spare[k % spare.length];
    });
    return { bg: scene.bg, list };
  }), [level, diffs]);
  const [round, setRound] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [miss, setMiss] = useState<{ x: number; y: number; k: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const scene = rounds[round];
  const changes = scene.list.filter((c) => c.alt !== null);

  const tapBoard = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;
    const fy = (e.clientY - r.top) / r.height;
    const cell = Math.min(ROWS - 1, Math.floor(fy * ROWS)) * COLS + Math.min(COLS - 1, Math.floor(fx * COLS));
    const hit = changes.find((c) => c.cell === cell);
    if (hit) {
      if (found.includes(cell)) return;
      sounds.play("sparkle");
      const next = [...found, cell];
      setFound(next);
      if (next.length === changes.length) {
        sounds.play("success");
        const n = round + 1;
        if (n >= rounds.length) later(() => onComplete(starsFor(mistakes, 2, 5)), 1300);
        else {
          onComplete(n, { silent: true });
          later(() => { setRound(n); setFound([]); }, 1500);
        }
      }
      return;
    }
    // Only count a mistake when a picture was tapped, not empty sky.
    if (!scene.list.some((c) => c.cell === cell)) return;
    sounds.play("soft");
    setMistakes((m) => m + 1);
    setMiss({ x: fx * 100, y: fy * 100, k: Date.now() });
  };

  const board = (bottom: boolean) => (
    <div className="kit-diff-board" style={{ background: scene.bg }} onPointerDown={tapBoard}>
      {scene.list.map((c) => {
        const id = bottom && c.alt !== null ? c.alt : c.id;
        const x = (c.cell % COLS) * (100 / COLS);
        const y = Math.floor(c.cell / COLS) * (100 / ROWS);
        return (
          <span key={c.cell} className="kit-diff-cell" style={{ left: `${x}%`, top: `${y}%`, width: `${100 / COLS}%`, height: `${100 / ROWS}%` }}>
            {id && <span className="kit-diff-pic" style={{ transform: `translate(${c.dx}%, ${c.dy}%) rotate(${c.tilt}deg)` }}><Picto id={id} /></span>}
            {found.includes(c.cell) && <i className="kit-diff-ring" />}
          </span>
        );
      })}
      {miss && <i key={miss.k} className="kit-diff-miss" style={{ left: `${miss.x}%`, top: `${miss.y}%` }} />}
    </div>
  );

  return (
    <GameShell mission={mission} current={round + 1} total={rounds.length} onBack={onBack} introKey="ins.diff">
      <div className="kit-diff">
        <div className="kit-diff-head">
          <p className="bb-maze-tip">{TIP[lang]}</p>
          <span className="kit-diff-count">
            {changes.map((c, i) => <i key={c.cell} className={i < found.length ? "is-on" : ""} />)}
          </span>
        </div>
        {board(false)}
        {board(true)}
      </div>
    </GameShell>
  );
};

export default SpotDiffGame;
