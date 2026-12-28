import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { shuffle } from "../utils/shuffle";

interface Config { items: string[]; boards: number; pairs: number; }
interface Card { uid: string; id: string; }

const MemThemeGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const config = mission.config as Config;
  const boards = config.boards ?? 2;
  const pairs = config.pairs ?? 4;
  const allBoards = useMemo(() => {
    let pool = shuffle([...config.items]);
    const result: { id: string }[][] = [];
    for (let b = 0; b < boards; b++) {
      if (pool.length < pairs) pool = shuffle([...config.items]);
      result.push(pool.splice(0, pairs).map((id) => ({ id })));
    }
    return result;
  }, [config.items, boards, pairs]);
  const [boardIndex, setBoardIndex] = useState(0);
  const [cards, setCards] = useState<Card[]>(() => shuffle([...allBoards[0], ...allBoards[0]]).map((c, i) => ({ ...c, uid: `0-${i}` })));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const cols = pairs <= 4 ? 4 : pairs === 5 ? 5 : 4;
  const rows = Math.ceil((pairs * 2) / cols);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const startBoard = (index: number) => {
    const pool = allBoards[index];
    setBoardIndex(index);
    setCards(shuffle([...pool, ...pool]).map((c, i) => ({ ...c, uid: `${index}-${i}` })));
    setFlipped([]);
    setMatched([]);
    setLocked(false);
  };

  const flip = (index: number) => {
    if (locked || flipped.includes(index) || matched.includes(index)) return;
    sounds.play("flip");
    const next = [...flipped, index];
    setFlipped(next);
    if (next.length < 2) return;
    setLocked(true);
    const [a, b] = next;
    if (cards[a].id === cards[b].id) {
      later(() => {
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        setLocked(false);
        sounds.play("success");
        sounds.play("sparkle");
        if (nextMatched.length === cards.length) {
          const nextBoard = boardIndex + 1;
          if (nextBoard >= boards) {
            later(() => onComplete(3), 700);
          } else {
            onComplete(nextBoard === 1 ? 1 : 2, { silent: true });
            later(() => startBoard(nextBoard), 760);
          }
        }
      }, 380);
    } else {
      later(() => { setFlipped([]); setLocked(false); sounds.play("soft"); }, 760);
    }
  };

  return (
    <GameShell mission={mission} current={boardIndex + 1} total={boards} onBack={onBack}>
      <div className="memory-stage memory-stage--theme">
        <div className="memory-board" style={{ "--cols": cols, "--rows": rows } as React.CSSProperties}>
          {cards.map((card, i) => {
            const open = flipped.includes(i) || matched.includes(i);
            const isMatched = matched.includes(i);
            return (
              <button key={card.uid} type="button" className={`memory-card${open ? " is-open" : ""}${isMatched ? " is-matched" : ""}`} onClick={() => flip(i)} aria-label={`${boardIndex + 1}.${i + 1}`} aria-pressed={open}>
                <span className="memory-card-inner">
                  <span className="memory-face memory-face--back" aria-hidden="true"><i>✦</i></span>
                  <span className="memory-face memory-face--front" aria-hidden="true">
                    <Picto id={card.id} />
                    {isMatched && <b className="memory-check">✓</b>}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
};

export default MemThemeGame;
