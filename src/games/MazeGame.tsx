import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { IconArrow } from "../components/Icons";
import { BeeMascot } from "../components/art/Bee";
import { MISSIONS } from "../data/content";
import { APP_TEXT } from "../data/appText";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "maze")!;
const MAZES = 3;
const GOALS = ["flower", "honey", "rose"];

type Dir = "up" | "down" | "left" | "right";
const STEP: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };

interface Maze { cols: number; rows: number; open: Set<Dir>[]; drops: Set<number> }

const cellKey = (x: number, y: number, cols: number) => y * cols + x;

/** A "perfect" maze (exactly one way between any two cells), carved by a random walk. */
function makeMaze(cols: number, rows: number): Maze {
  const open = Array.from({ length: cols * rows }, () => new Set<Dir>());
  const seen = new Set<number>([0]);
  const stack: [number, number][] = [[0, 0]];
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const dirs = (Object.keys(STEP) as Dir[]).filter((d) => {
      const nx = x + STEP[d][0];
      const ny = y + STEP[d][1];
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen.has(cellKey(nx, ny, cols));
    });
    if (!dirs.length) { stack.pop(); continue; }
    const d = dirs[Math.floor(Math.random() * dirs.length)];
    const nx = x + STEP[d][0];
    const ny = y + STEP[d][1];
    open[cellKey(x, y, cols)].add(d);
    open[cellKey(nx, ny, cols)].add(OPP[d]);
    seen.add(cellKey(nx, ny, cols));
    stack.push([nx, ny]);
  }
  // Honey drops to pick up on the way (never on start or goal).
  const drops = new Set<number>();
  while (drops.size < Math.min(4, Math.floor((cols * rows) / 8))) {
    const c = 1 + Math.floor(Math.random() * (cols * rows - 2));
    drops.add(c);
  }
  return { cols, rows, open, drops };
}

/** Bibi's maze: lead the bee to the flower. Mazes grow with every round and game level. */
const MazeGame: React.FC<GameProps & { level?: number }> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const [round, setRound] = useState(0);
  const size = useMemo(() => {
    const cols = Math.min(9, 3 + level + round);
    return { cols, rows: Math.min(11, cols + 1 + Math.floor(round / 2)) };
  }, [level, round]);
  const maze = useMemo(() => makeMaze(size.cols, size.rows), [size]);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [trail, setTrail] = useState<number[]>([0]);
  const [drops, setDrops] = useState<Set<number>>(new Set());
  const [bump, setBump] = useState(0);
  const [won, setWon] = useState(false);
  const posRef = useRef(pos);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const wonRef = useRef(false);
  const dropsRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    wonRef.current = false;
    posRef.current = { x: 0, y: 0 };
    dropsRef.current = new Set(maze.drops);
    setPos({ x: 0, y: 0 });
    setTrail([0]);
    setDrops(new Set(maze.drops));
    setWon(false);
  }, [maze]);

  const goalX = maze.cols - 1;
  const goalY = maze.rows - 1;

  /* Holding an arrow walks cell by cell at a calm pace. */
  const hold = useRef<number | null>(null);
  const stopHold = useCallback(() => {
    if (hold.current != null) window.clearInterval(hold.current);
    hold.current = null;
  }, []);
  useEffect(() => stopHold, [stopHold]);

  /** Moves exactly one cell. Returns false when a wall is in the way. */
  const step = (d: Dir, quiet = false): boolean => {
    if (wonRef.current) return false;
    let { x, y } = posRef.current;
    if (!maze.open[cellKey(x, y, maze.cols)].has(d)) {
      if (!quiet) {
        sounds.play("bump");
        setBump((b) => b + 1);
      }
      return false;
    }
    x += STEP[d][0];
    y += STEP[d][1];
    const c = cellKey(x, y, maze.cols);
    posRef.current = { x, y };
    setPos({ x, y });
    sounds.play("tap");
    // Walking back shortens the trail instead of doubling it.
    setTrail((t) => (t.length > 1 && t[t.length - 2] === c ? t.slice(0, -1) : [...t, c]));
    setDrops((prev) => {
      if (!prev.has(c)) return prev;
      const next = new Set(prev);
      next.delete(c);
      return next;
    });
    if (dropsRef.current.has(c)) { dropsRef.current.delete(c); sounds.play("star"); }
    if (x === goalX && y === goalY) {
      wonRef.current = true;
      setWon(true);
      stopHold();
      tracing.current = false;
      sounds.play("success");
      sounds.play("sparkle");
      const n = round + 1;
      if (n >= MAZES) later(() => onComplete(3), 1100);
      else {
        onComplete(n, { silent: true });
        later(() => setRound(n), 1300);
      }
    }
    return true;
  };
  const stepRef = useRef(step);
  stepRef.current = step;

  const startHold = (d: Dir) => {
    stopHold();
    if (!stepRef.current(d)) return;
    hold.current = window.setInterval(() => {
      if (!stepRef.current(d, true)) stopHold();
    }, 280);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
      const d = map[e.key];
      if (d) { e.preventDefault(); stepRef.current(d); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Finger tracing: drag over the board and Bibi follows cell by cell. */
  const board = useRef<HTMLDivElement>(null);
  const tracing = useRef(false);
  const cellAt = (clientX: number, clientY: number) => {
    const r = board.current!.getBoundingClientRect();
    return {
      cx: Math.floor(((clientX - r.left) / r.width) * maze.cols),
      cy: Math.floor(((clientY - r.top) / r.height) * maze.rows),
    };
  };
  const follow = (clientX: number, clientY: number) => {
    const { cx, cy } = cellAt(clientX, clientY);
    if (cx < 0 || cy < 0 || cx >= maze.cols || cy >= maze.rows) return;
    const { x, y } = posRef.current;
    // Only step into a neighbouring cell; a wall in between simply blocks.
    if (Math.abs(cx - x) + Math.abs(cy - y) !== 1) return;
    const d: Dir = cx > x ? "right" : cx < x ? "left" : cy > y ? "down" : "up";
    stepRef.current(d, true);
  };

  // Wall lines for the SVG: each cell draws its top and left walls, plus the outer frame.
  const walls = useMemo(() => {
    const out: string[] = [];
    for (let y = 0; y < maze.rows; y++) {
      for (let x = 0; x < maze.cols; x++) {
        const o = maze.open[cellKey(x, y, maze.cols)];
        if (!o.has("up")) out.push(`M${x} ${y}H${x + 1}`);
        if (!o.has("left")) out.push(`M${x} ${y}V${y + 1}`);
      }
    }
    out.push(`M0 ${maze.rows}H${maze.cols}V0`);
    return out.join("");
  }, [maze]);

  const trailPath = trail.map((c, i) => `${i ? "L" : "M"}${(c % maze.cols) + 0.5} ${Math.floor(c / maze.cols) + 0.5}`).join("");
  const cellPct = { w: 100 / maze.cols, h: 100 / maze.rows };

  return (
    <GameShell mission={mission} current={round + 1} total={MAZES} onBack={onBack} introKey="ins.maze">
      <div className="bb-maze">
        <p className="bb-maze-tip">{a.game.mazeTip}</p>
        <div
          className="bb-maze-board"
          style={{ aspectRatio: `${maze.cols} / ${maze.rows}` }}
          ref={board}
          onPointerDown={(e) => {
            const { cx, cy } = cellAt(e.clientX, e.clientY);
            const { x, y } = posRef.current;
            // Tracing starts when the finger lands on Bibi or right next to her.
            if (Math.abs(cx - x) + Math.abs(cy - y) > 1) return;
            tracing.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            follow(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => { if (tracing.current) follow(e.clientX, e.clientY); }}
          onPointerUp={() => { tracing.current = false; }}
          onPointerCancel={() => { tracing.current = false; }}
        >
          <svg className="bb-maze-svg" viewBox={`-0.1 -0.1 ${maze.cols + 0.2} ${maze.rows + 0.2}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={trailPath} fill="none" stroke="#f7cf5d" strokeWidth="0.22" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.05 0.28" />
            <path d={walls} fill="none" stroke="#6f8f4e" strokeWidth="0.16" strokeLinecap="round" />
            <path d={walls} fill="none" stroke="#9fcf7f" strokeWidth="0.07" strokeLinecap="round" />
          </svg>
          {[...drops].map((c) => (
            <span key={c} className="bb-maze-drop" style={{ left: `${(c % maze.cols) * cellPct.w}%`, top: `${Math.floor(c / maze.cols) * cellPct.h}%`, width: `${cellPct.w}%`, height: `${cellPct.h}%` }}>
              <i />
            </span>
          ))}
          <span className="bb-maze-goal" style={{ left: `${goalX * cellPct.w}%`, top: `${goalY * cellPct.h}%`, width: `${cellPct.w}%`, height: `${cellPct.h}%` }}>
            <Picto id={GOALS[round % GOALS.length]} />
          </span>
          <span
            key={bump}
            className={`bb-maze-bee${bump ? " is-bump" : ""}${won ? " is-won" : ""}`}
            style={{ left: `${pos.x * cellPct.w}%`, top: `${pos.y * cellPct.h}%`, width: `${cellPct.w}%`, height: `${cellPct.h}%` }}
          >
            <BeeMascot mood={won ? "cheer" : "happy"} />
          </span>
        </div>
        <div className="bb-maze-pad">
          <button type="button" className="hop-move-button bb-maze-up" onPointerDown={(e) => { e.preventDefault(); startHold("up"); }} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold} onContextMenu={(e) => e.preventDefault()} aria-label="up"><IconArrow dir="up" size={34} /></button>
          <button type="button" className="hop-move-button bb-maze-left" onPointerDown={(e) => { e.preventDefault(); startHold("left"); }} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold} onContextMenu={(e) => e.preventDefault()} aria-label="left"><IconArrow dir="left" size={34} /></button>
          <button type="button" className="hop-move-button bb-maze-right" onPointerDown={(e) => { e.preventDefault(); startHold("right"); }} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold} onContextMenu={(e) => e.preventDefault()} aria-label="right"><IconArrow dir="right" size={34} /></button>
          <button type="button" className="hop-move-button bb-maze-down" onPointerDown={(e) => { e.preventDefault(); startHold("down"); }} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold} onContextMenu={(e) => e.preventDefault()} aria-label="down"><IconArrow dir="down" size={34} /></button>
        </div>
      </div>
    </GameShell>
  );
};

export default MazeGame;
