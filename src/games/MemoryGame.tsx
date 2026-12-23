import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import BuddyFace from "../components/art/BuddyFace";
import ObjectIcon from "../components/art/ObjectIcon";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import { MEMORY_BUDDIES, MEMORY_OBJECTS, MEMORY_ROUNDS, MISSIONS, type BuddyId } from "../data/content";
import type { GameProps } from "../App";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "memory")!;
const OBJECTS = Array.from(new Set(MEMORY_OBJECTS));

interface Card {
  uid: string;
  kind: "buddy" | "object";
  id: string;
}

const makeCards = (roundIndex: number): Card[] => {
  const { pairs, kind } = MEMORY_ROUNDS[roundIndex];
  const buddies = shuffle([...MEMORY_BUDDIES]);
  const objects = shuffle([...OBJECTS]);
  const picked: Omit<Card, "uid">[] = [];
  for (let i = 0; i < pairs; i++) {
    const useBuddy = kind === "buddies" || (kind === "mixed" && i % 2 === 0);
    picked.push(useBuddy ? { kind: "buddy", id: buddies[i % buddies.length] } : { kind: "object", id: objects[i % objects.length] });
  }
  return shuffle([...picked, ...picked]).map((c, i) => ({ ...c, uid: `${roundIndex}-${i}-${c.id}` }));
};

const MemoryGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const [roundIndex, setRoundIndex] = useState(0);
  const [cards, setCards] = useState<Card[]>(() => makeCards(0));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);

  const round = MEMORY_ROUNDS[roundIndex];
  const cols = round.pairs <= 2 ? 2 : round.pairs <= 5 ? round.pairs : 4;
  const rows = Math.ceil((round.pairs * 2) / cols);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const startRound = (index: number) => {
    setRoundIndex(index);
    setCards(makeCards(index));
    setFlipped([]);
    setMatched([]);
    setLocked(false);
    setPause(false);
  };

  const handleCard = (index: number) => {
    if (locked || pause || flipped.includes(index) || matched.includes(index)) return;
    if (flipped.length === 0) sounds.play("flip");
    const next = [...flipped, index];
    setFlipped(next);
    if (next.length < 2) return;
    setLocked(true);
    const [a, b] = next;
    if (cards[a].kind === cards[b].kind && cards[a].id === cards[b].id) {
      later(() => {
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        setLocked(false);
        sounds.play("success");
        sounds.play("sparkle");
        if (nextMatched.length === cards.length) {
          const nextIndex = roundIndex + 1;
          if (nextIndex >= MEMORY_ROUNDS.length) {
            later(() => onComplete(3), 650);
            return;
          }
          if (nextIndex === 2) onComplete(1, { silent: true });
          if (nextIndex === 4) onComplete(2, { silent: true });
          if (nextIndex % 2 === 0) {
            later(() => setPause(true), 650);
          } else {
            later(() => startRound(nextIndex), 650);
          }
        }
      }, 400);
    } else {
      later(() => {
        setFlipped([]);
        setLocked(false);
        sounds.play("soft");
      }, 800);
    }
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={MEMORY_ROUNDS.length} onBack={onBack} introKey="game.memory">
      <div className="memory-stage">
        <div
          className="memory-board"
          style={{ "--cols": cols, "--rows": rows } as React.CSSProperties}
        >
          {cards.map((card, i) => {
            const open = flipped.includes(i) || matched.includes(i);
            const isMatched = matched.includes(i);
            return (
              <button
                key={card.uid}
                type="button"
                data-buddy={card.id}
                className={`memory-card${open ? " is-open" : ""}${isMatched ? " is-matched" : ""}`}
                onClick={() => handleCard(i)}
                aria-label={`${roundIndex + 1}.${i + 1}`}
                aria-pressed={open}
              >
                <span className="memory-card-inner">
                  <span className="memory-face memory-face--back" aria-hidden="true"><i>✦</i></span>
                  <span className="memory-face memory-face--front" aria-hidden="true">
                    {card.kind === "buddy" ? <BuddyFace type={card.id as BuddyId} /> : <ObjectIcon name={card.id as any} />}
                    {isMatched && <b className="memory-check">✓</b>}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {pause && <CozyPause onDone={() => startRound(roundIndex + 1)} />}
    </GameShell>
  );
};

export default MemoryGame;
