import React, { useMemo, useState, useEffect, useRef } from "react";
import GameShell from "../components/GameShell";
import { Burst, Confetti } from "../components/Effects";
import { MEMORY_POOL } from "../assets/images";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import { useViewport } from "../utils/viewport";
import { shuffle } from "../utils/shuffle";
import type { GameProps } from "../App";

// Gentle difficulty curve for 2-5 year olds (max 16 cards)
const ROUNDS = [
  { pairs: 2, poolShift: 0 },
  { pairs: 3, poolShift: 4 },
  { pairs: 6, poolShift: 8 },
  { pairs: 8, poolShift: 0 },
] as const;
const TOTAL_PAIRS = ROUNDS.reduce((a, r) => a + r.pairs, 0);
const GAP = 12;

/** pick the column count that gives the biggest cards for this screen */
const bestGrid = (n: number, w: number, h: number) => {
  let best = { cols: 2, size: 0 };
  for (let cols = 2; cols <= Math.min(8, n); cols++) {
    const rows = Math.ceil(n / cols);
    const size = Math.min((w - GAP * (cols - 1)) / cols, (h - GAP * (rows - 1)) / rows);
    if (size > best.size) best = { cols, size };
  }
  return { cols: best.cols, size: Math.floor(Math.min(best.size, 200)) };
};

const MemoryGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang } = useLang();
  const vp = useViewport();
  const [roundIndex, setRoundIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [seed, setSeed] = useState(0);

  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [totalMoves, setTotalMoves] = useState(0);
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number }[]>([]);
  const [confetti, setConfetti] = useState(0);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const pairs = ROUNDS[roundIndex].pairs;

  const cards = useMemo(() => {
    if (MEMORY_POOL.length === 0) return [];
    const start = (ROUNDS[roundIndex].poolShift + roundIndex * pairs) % MEMORY_POOL.length;
    const rotated = [...MEMORY_POOL.slice(start), ...MEMORY_POOL.slice(0, start)];
    const pool = shuffle(rotated);
    const picked = Array.from({ length: pairs }, (_, i) => pool[i % pool.length]);
    return shuffle([...picked, ...picked]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIndex, pairs, seed]);

  const resetRoundState = () => {
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  // round completed
  useEffect(() => {
    if (cards.length === 0 || matched.length !== cards.length) return;
    setTotalMoves((tm) => tm + moves);
    const isLast = roundIndex >= ROUNDS.length - 1;

    const t1 = window.setTimeout(() => {
      sounds.play("fanfare");
      setConfetti(Date.now());
    }, 300);
    const t2 = window.setTimeout(() => {
      if (isLast) {
        // perfect play = 1 move per pair; small kids get plenty of slack
        const ratio = (totalMoves + moves) / TOTAL_PAIRS;
        const stars = ratio <= 2 ? 3 : ratio <= 3 ? 2 : 1;
        setFinished(true);
        onComplete(stars, `Total moves: ${totalMoves + moves}`);
      } else {
        setRoundIndex((ri) => ri + 1);
        resetRoundState();
        sounds.play("whoosh");
      }
    }, 1500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matched.length, cards.length]);

  const handleFlip = (idx: number, el: HTMLElement) => {
    if (flipped.includes(idx) || matched.includes(idx) || flipped.length === 2) return;
    sounds.play("flip");
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length < 2) return;

    setMoves((m) => m + 1);
    const [a, b] = next;
    if (cards[a] === cards[b]) {
      window.setTimeout(() => {
        sounds.play("success");
        sounds.play("sparkle");
        setMatched((mm) => [...mm, a, b]);
        setFlipped([]);
        const g = gridRef.current?.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        if (g) {
          const id = Date.now();
          setSparks((s) => [...s, { id, x: r.left - g.left + r.width / 2, y: r.top - g.top + r.height / 2 }]);
          window.setTimeout(() => setSparks((s) => s.filter((x) => x.id !== id)), 800);
        }
      }, 450);
    } else {
      window.setTimeout(() => {
        sounds.play("error");
        setFlipped([]);
      }, 1000);
    }
  };

  const { cols, size } = bestGrid(cards.length, Math.min(vp.w - 32, 1100), vp.h - 150);

  return (
    <GameShell onBack={onBack} current={roundIndex + 1} total={ROUNDS.length} score={0}>
      <Confetti seed={confetti} count={40} />
      <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: "1.3rem", textAlign: "center", letterSpacing: 2 }}>
          {Array.from({ length: pairs }, (_, i) => (
            <span key={i} className={i < matched.length / 2 ? "pop" : undefined} style={{ display: "inline-block" }}>
              {i < matched.length / 2 ? "⭐" : "⚪"}
            </span>
          ))}
        </div>

        {finished && (
          <button
            className="btn btn-yellow pop"
            style={{ fontSize: "1.3rem" }}
            onClick={() => {
              setFinished(false);
              setTotalMoves(0);
              resetRoundState();
              setRoundIndex(0);
              setSeed((s) => s + 1);
            }}
          >
            🔄 {lang === "de" ? "Nochmal spielen" : "Igraj opet"}
          </button>
        )}

        <div
          ref={gridRef}
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, ${size}px)`,
            gap: GAP,
            justifyContent: "center",
          }}
        >
          {cards.map((src, idx) => {
            const open = flipped.includes(idx) || matched.includes(idx);
            const isMatched = matched.includes(idx);
            return (
              <button
                key={`${roundIndex}-${seed}-${idx}`}
                type="button"
                onClick={(e) => handleFlip(idx, e.currentTarget)}
                className="flipCard zoomIn"
                style={{ width: size, height: size, animationDelay: `${idx * 0.04}s` }}
              >
                <div className={`flipInner${open ? " open" : ""}`}>
                  <div className="flipFace flipBack" style={{ fontSize: size * 0.4 }}>
                    ⭐
                  </div>
                  <div
                    className="flipFace flipFront"
                    style={{ boxShadow: isMatched ? "0 0 0 4px #22c55e, 0 0 18px rgba(34,197,94,0.6)" : undefined }}
                  >
                    <img src={src} alt="card" draggable={false} />
                  </div>
                </div>
              </button>
            );
          })}
          {sparks.map((s) => (
            <Burst key={s.id} x={s.x} y={s.y} emoji="⭐" count={8} radius={size * 0.7} />
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default MemoryGame;
