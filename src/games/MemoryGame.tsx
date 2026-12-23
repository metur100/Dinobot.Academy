import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import BuddyFace from "../components/art/BuddyFace";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import { IconStar } from "../components/Icons";
import { MEMORY_BUDDIES, MEMORY_ROUNDS, MISSIONS, type BuddyId } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { useNarrate } from "../hooks/useNarrate";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "memory")!;

interface Card {
  uid: string;
  buddy: BuddyId;
}

const makeCards = (roundIndex: number): Card[] => {
  const pairs = MEMORY_ROUNDS[roundIndex].pairs;
  const start = (roundIndex * 3) % MEMORY_BUDDIES.length;
  const pool = Array.from({ length: MEMORY_BUDDIES.length }, (_, i) => MEMORY_BUDDIES[(start + i) % MEMORY_BUDDIES.length]);
  const picked = shuffle(pool).slice(0, pairs);
  const cards = [...picked, ...picked].map((buddy, i) => ({ uid: `${roundIndex}-${i}-${buddy}`, buddy }));
  return shuffle(cards);
};

const MemoryGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang } = useLang();
  const [roundIndex, setRoundIndex] = useState(0);
  const [seed, setSeed] = useState(0);
  const [cards, setCards] = useState<Card[]>(() => makeCards(0));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [pause, setPause] = useState(false);
  const [promptKey, setPromptKey] = useState("memory.welcome");
  const timers = useRef<number[]>([]);

  const pairs = MEMORY_ROUNDS[roundIndex].pairs;
  const cols = pairs <= 2 ? 2 : pairs <= 4 ? pairs : 4;
  const matchedPairs = matched.length / 2;

  useNarrate([promptKey], `${roundIndex}-${promptKey}-${seed}`);

  useEffect(() => {
    return () => timers.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  };

  const startRound = (nextIndex: number) => {
    setRoundIndex(nextIndex);
    setCards(makeCards(nextIndex));
    setFlipped([]);
    setMatched([]);
    setLocked(false);
    setPause(false);
    setPromptKey("memory.round");
    setSeed((s) => s + 1);
  };

  const handleCard = (index: number) => {
    if (locked || pause || flipped.includes(index) || matched.includes(index)) return;
    if (flipped.length === 0) sounds.play("flip");
    const next = [...flipped, index];
    setFlipped(next);
    if (next.length < 2) return;

    setLocked(true);
    const [a, b] = next;
    if (cards[a].buddy === cards[b].buddy) {
      later(() => {
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        setLocked(false);
        sounds.play("success");
        sounds.play("sparkle");
        setPromptKey("memory.match");

        if (nextMatched.length === cards.length) {
          const isFinal = roundIndex === MEMORY_ROUNDS.length - 1;
          if (isFinal) {
            later(() => onComplete(3), 900);
            return;
          }
          // Keep progress safe at every round, then offer a tiny breathing pause.
          onComplete(Math.min(2, roundIndex + 1), { silent: true });
          later(() => {
            sounds.play("whoosh");
            setPause(true);
          }, 900);
        }
      }, 450);
    } else {
      later(() => {
        setFlipped([]);
        setLocked(false);
        sounds.play("soft");
        setPromptKey("tryAgain");
      }, 1000);
    }
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={MEMORY_ROUNDS.length} onBack={onBack} wide>
      <div className="activity">
        <PromptBubble text={vt(promptKey)} onRepeat={() => sounds.say(promptKey, lang)} mascot="tiko" />
        <div className="memory-roundline">
          <div className="memory-pairs">
            {Array.from({ length: pairs }, (_, i) => (
              <span key={i} className={`pair-dot${i < matchedPairs ? " is-on" : ""}`}>
                {i < matchedPairs ? <IconStar size={20} /> : <i />}
              </span>
            ))}
          </div>
          <span className="memory-count">{matchedPairs} / {pairs} {t.games.memory.pairs}</span>
        </div>

        <div
          className="memory-board"
          style={{ "--cols": cols, maxWidth: pairs <= 2 ? 380 : pairs <= 3 ? 520 : 620 } as React.CSSProperties}
        >
          {cards.map((card, i) => {
            const open = flipped.includes(i) || matched.includes(i);
            const isMatched = matched.includes(i);
            return (
              <button
                key={`${card.uid}-${seed}`}
                type="button"
                data-buddy={card.buddy}
                className={`memory-card${open ? " is-open" : ""}${isMatched ? " is-matched" : ""}`}
                onClick={() => handleCard(i)}
                aria-label={`${t.games.memory.round}: ${i + 1}`}
                aria-pressed={open}
              >
                <span className="memory-card-inner">
                  <span className="memory-face memory-face--back" aria-hidden="true">
                    <i>✦</i>
                  </span>
                  <span className="memory-face memory-face--front" aria-hidden="true">
                    <BuddyFace type={card.buddy} />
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
