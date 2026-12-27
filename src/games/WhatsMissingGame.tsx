import React, { useEffect, useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { BeeMascot } from "../components/art/Bee";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";
import { missionById, starsFor, tx, useLater } from "./kit";

const POOL = ["apple", "ball", "teddy", "car", "duck", "book", "cup", "hat", "key", "bell", "kite", "drum", "banana", "fish", "star", "shoe", "rocket", "flower", "cookie", "crown"];
const ROUNDS = 6;
const LOOK = tx("Look carefully…", "Schau genau hin…", "Pogledaj dobro…");
const ASK = tx("What is missing?", "Was fehlt?", "Šta nedostaje?");

type Phase = "look" | "hide" | "ask" | "done";

/** What's missing: remember the things on the table; after a peek one disappears. */
const WhatsMissingGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("whatsMissing");
  const later = useLater();
  const rounds = useMemo(() => Array.from({ length: ROUNDS }, (_, r) => {
    const count = Math.min(7, 3 + Math.floor(r / 2) + Math.floor((level - 1) / 2));
    const items = shuffle(POOL).slice(0, count);
    const gone = Math.floor(Math.random() * count);
    const extra = shuffle(POOL.filter((id) => !items.includes(id))).slice(0, 1);
    const options = shuffle([items[gone], ...shuffle(items.filter((_, i) => i !== gone)).slice(0, 1), ...extra]);
    return { items, gone, options };
  }), [level]);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("look");
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const r = rounds[round];
  const lookMs = 2600 + r.items.length * 450;

  useEffect(() => {
    setPhase("look");
    sounds.cue("ins.look", lang);
    later(() => { setPhase("hide"); sounds.play("whoosh"); }, lookMs);
    later(() => { setPhase("ask"); sounds.cue("ins.missing", lang); }, lookMs + 1300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const pick = (id: string) => {
    if (phase !== "ask") return;
    sounds.say(`word.${id}`, lang);
    if (id !== r.items[r.gone]) {
      sounds.play("soft");
      setWrong(id);
      setMistakes((m) => m + 1);
      later(() => setWrong(null), 450);
      return;
    }
    sounds.play("success");
    setPhase("done");
    const n = round + 1;
    if (n >= rounds.length) later(() => onComplete(starsFor(mistakes, 1, 3)), 1400);
    else {
      if (n === 2 || n === 4) onComplete(n / 2, { silent: true });
      later(() => setRound(n), 1600);
    }
  };

  return (
    <GameShell mission={mission} current={round + 1} total={rounds.length} onBack={onBack}>
      <div className="kit-miss">
        <p className="bb-maze-tip">{phase === "look" ? LOOK[lang] : ASK[lang]}</p>
        <div className={`kit-miss-table is-${phase}`}>
          {phase === "look" && <span key={`bar-${round}`} className="kit-miss-timer" style={{ animationDuration: `${lookMs}ms` }} />}
          <div className="kit-miss-items" style={{ gridTemplateColumns: `repeat(${Math.min(4, Math.ceil(r.items.length / 2) + (r.items.length <= 3 ? 1 : 0))}, 1fr)` }}>
            {r.items.map((id, i) => (
              <span key={`${round}-${id}`} className={`kit-miss-item${i === r.gone && phase !== "look" ? " is-gone" : ""}${i === r.gone && phase === "done" ? " is-back" : ""}`} style={{ "--i": i } as React.CSSProperties}>
                <Picto id={id} />
              </span>
            ))}
          </div>
          {phase === "hide" && (
            <div className="kit-miss-cloth">
              <BeeMascot mood="shush" />
            </div>
          )}
        </div>
        <div className={`kit-miss-options${phase === "ask" || phase === "done" ? " is-on" : ""}`}>
          {r.options.map((id) => (
            <button key={`${round}-${id}`} type="button" className={`quiz-option${wrong === id ? " is-wrong" : ""}`} onClick={() => pick(id)} disabled={phase !== "ask"}>
              <Picto id={id} />
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default WhatsMissingGame;
