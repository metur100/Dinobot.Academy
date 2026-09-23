import React, { useMemo, useState, useEffect } from "react";
import GameShell from "../components/GameShell";
import { MEMORY_POOL } from "../assets/images";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";

type Props = { onComplete: (stars: number, detail: string) => void; onBack: () => void };

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Gentle difficulty curve for 2-5 year olds (max 16 cards)
const ROUNDS = [
  { grid: 2, pairs: 2, poolShift: 0 },
  { grid: 3, pairs: 3, poolShift: 4 },
  { grid: 4, pairs: 6, poolShift: 8 },
  { grid: 4, pairs: 8, poolShift: 0 },
] as const;
const TOTAL_PAIRS = ROUNDS.reduce((a, r) => a + r.pairs, 0);

type RoundIndex = 0 | 1 | 2 | 3;

const MemoryGame: React.FC<Props> = ({ onComplete, onBack }) => {
  const { lang } = useLang();
  const [roundIndex, setRoundIndex] = useState<RoundIndex>(0);
  const [finished, setFinished] = useState(false);
  const [seed, setSeed] = useState(0);

  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const [roundsWon, setRoundsWon] = useState(0);
  const [totalMoves, setTotalMoves] = useState(0);

  const roundDef = ROUNDS[roundIndex];
  const grid = roundDef.grid;
  const pairs = roundDef.pairs;

  // build deck for the current round (changes when round changes)
  const cards = useMemo(() => {
    const poolLen = MEMORY_POOL.length;

    // safety: if pool empty, avoid crash
    if (poolLen === 0) return [];

    // rotate by shift (so round 3 uses a different “window”)
    const start = (roundDef.poolShift + roundIndex * pairs) % poolLen;
    const rotated = [...MEMORY_POOL.slice(start), ...MEMORY_POOL.slice(0, start)];

    // KEY CHANGE: shuffle rotated pool so rounds are always random
    const randomizedPool = shuffle(rotated);

    // pick exactly N unique images for pairs
    // (if you ever have fewer images than needed, reuse safely)
    const picked: string[] = [];
    for (let i = 0; i < pairs; i++) {
      picked.push(randomizedPool[i % randomizedPool.length]);
    }

    // make pairs + shuffle deck
    return shuffle([...picked, ...picked]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIndex, roundDef.poolShift, pairs, seed]);

  const resetRoundState = () => {
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  // when a round is completed
  useEffect(() => {
    if (cards.length === 0) return;
    if (matched.length !== cards.length) return;

    setRoundsWon((w) => w + 1);
    setTotalMoves((tm) => tm + moves);

    const isLast = roundIndex >= ROUNDS.length - 1;

    const t = window.setTimeout(() => {
      if (isLast) {
        // perfect play = 1 move per pair; small kids get plenty of slack
        const ratio = (totalMoves + moves) / TOTAL_PAIRS;
        const stars = ratio <= 2 ? 3 : ratio <= 3 ? 2 : 1;
        sounds.play("fanfare");
        setFinished(true);
        onComplete(stars, `Rounds: ${ROUNDS.length}/${ROUNDS.length}, Total moves: ${totalMoves + moves}`);
      } else {
        sounds.play("fanfare");
        setRoundIndex((ri) => (ri + 1) as RoundIndex);
        resetRoundState();
      }
    }, 650);

    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matched.length, cards.length]);

  const handleFlip = (idx: number) => {
    if (flipped.includes(idx) || matched.includes(idx)) return;
    if (flipped.length === 2) return;

    const next = [...flipped, idx];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;

      if (cards[a] === cards[b]) {
        sounds.play("success");
        setMatched((mm) => [...mm, a, b]);
        window.setTimeout(() => setFlipped([]), 260);
      } else {
        window.setTimeout(() => setFlipped([]), 700);
      }
    }
  };

  return (
    <GameShell onBack={onBack} current={roundIndex + 1} total={ROUNDS.length} score={roundsWon}>
      <div style={{ width: "100%", maxWidth: 1100, margin: "0 auto", padding: "0 14px 40px" }}>
        <div style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: 14, textAlign: "center" }}>
          {"🟢".repeat(matched.length / 2)}
          {"⚪".repeat(Math.max(0, pairs - matched.length / 2))}
        </div>

        {finished && (
          <div className="pop" style={{ textAlign: "center", marginBottom: 16 }}>
            <button
              className="btn btn-yellow"
              style={{ fontSize: "1.3rem" }}
              onClick={() => {
                setFinished(false);
                setRoundsWon(0);
                setTotalMoves(0);
                resetRoundState();
                setRoundIndex(0);
                setSeed((s) => s + 1);
              }}
            >
              🔄 {lang === "de" ? "Nochmal spielen" : "Igraj opet"}
            </button>
          </div>
        )}

        <div
          className="memoryGrid"
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${grid}, minmax(0, 1fr))`,
            gap: grid <= 3 ? 20 : 14,
            maxWidth: grid <= 2 ? 420 : grid === 3 ? 560 : 680,
            margin: "0 auto",
          }}
        >
          {cards.map((src, idx) => {
            const isFlipped = flipped.includes(idx) || matched.includes(idx);

            return (
              <button
                key={`${roundIndex}-${idx}`}
                type="button"
                onClick={() => handleFlip(idx)}
                className="memoryCard"
              >
                {isFlipped ? (
                  <img src={src} alt="card" draggable={false} className="memoryImg" />
                ) : (
                  <div className="memoryBack" style={{ display: "grid", placeItems: "center", fontSize: "2.4rem", opacity: 0.8 }}>
                    ⭐
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
};

export default MemoryGame;
