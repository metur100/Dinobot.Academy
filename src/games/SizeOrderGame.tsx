import React, { useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";
import { missionById, starsFor, tx, useLater } from "./kit";

const ITEMS = ["bear", "apple", "fish", "duck", "car", "tree", "house", "rocket", "flower", "elephant", "cat", "ball"];
const ROUNDS = 6;
const TIP_UP = tx("From the smallest to the biggest", "Vom kleinsten zum größten", "Od najmanjeg do najvećeg");
const TIP_DOWN = tx("From the biggest to the smallest", "Vom größten zum kleinsten", "Od najvećeg do najmanjeg");

/** Size order: tap the pictures from smallest to biggest (later rounds: the other way round). */
const SizeOrderGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("sizeOrder");
  const later = useLater();
  const rounds = useMemo(() => shuffle(ITEMS).slice(0, ROUNDS).map((id, r) => {
    const count = Math.min(5, 3 + Math.floor((level - 1) / 2) + (r >= 3 ? 1 : 0));
    const sizes = Array.from({ length: count }, (_, i) => 0.42 + (i / (count - 1)) * 0.58);
    return { id, down: level >= 3 && r % 2 === 1, items: shuffle(sizes.map((s, i) => ({ rank: i, size: s }))) };
  }), [level]);
  const [round, setRound] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState(-1);
  const [mistakes, setMistakes] = useState(0);
  const r = rounds[round];
  const order = r.down ? [...r.items].sort((a, b) => b.rank - a.rank) : [...r.items].sort((a, b) => a.rank - b.rank);

  const tap = (rank: number) => {
    if (placed.includes(rank) || placed.length === order.length) return;
    if (order[placed.length].rank !== rank) {
      sounds.play("soft");
      setWrong(rank);
      setMistakes((m) => m + 1);
      later(() => setWrong(-1), 420);
      return;
    }
    sounds.play("pop");
    const next = [...placed, rank];
    setPlaced(next);
    if (next.length === order.length) {
      sounds.play("success");
      const n = round + 1;
      if (n >= rounds.length) later(() => onComplete(starsFor(mistakes, 1, 4)), 1200);
      else {
        if (n === 2 || n === 4) onComplete(n / 2, { silent: true });
        later(() => { setRound(n); setPlaced([]); }, 1300);
      }
    }
  };

  return (
    <GameShell mission={mission} current={round + 1} total={rounds.length} onBack={onBack} introKey="ins.size">
      <div className="kit-size">
        <p className="bb-maze-tip kit-size-tip">
          <span className={`kit-size-arrow${r.down ? " is-down" : ""}`} aria-hidden="true"><i /><i /><i /></span>
          {(r.down ? TIP_DOWN : TIP_UP)[lang]}
        </p>
        <div className="kit-size-pile">
          {r.items.map((it) => (
            <button
              key={`${round}-${it.rank}`}
              type="button"
              className={`kit-size-item${placed.includes(it.rank) ? " is-placed" : ""}${wrong === it.rank ? " is-wrong" : ""}`}
              style={{ "--s": it.size } as React.CSSProperties}
              onPointerDown={() => tap(it.rank)}
            >
              <Picto id={r.id} />
            </button>
          ))}
        </div>
        <div className="kit-size-shelf" aria-hidden="true">
          {order.map((it, i) => (
            <span key={i} className="kit-size-slot" style={{ "--s": it.size } as React.CSSProperties}>
              {placed[i] != null && <Picto id={r.id} />}
            </span>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default SizeOrderGame;
