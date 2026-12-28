import React, { useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { missionById, starsFor, tx, useLater } from "./kit";

/** Outline points (0..100) for each picture, in drawing order. */
const SHAPES: { id: string; color: string; pts: [number, number][] }[] = [
  { id: "house", color: "#E58A68", pts: [[20, 90], [20, 45], [50, 14], [80, 45], [80, 90]] },
  { id: "boat", color: "#6EA5CF", pts: [[10, 58], [90, 58], [76, 86], [24, 86]] },
  { id: "kite", color: "#4FA7B5", pts: [[50, 8], [84, 40], [50, 94], [16, 40]] },
  { id: "fish", color: "#E2A33E", pts: [[12, 50], [34, 28], [62, 30], [80, 46], [94, 28], [94, 72], [80, 56], [62, 70], [34, 72]] },
  { id: "star", color: "#F0B63C", pts: [[50, 8], [61, 38], [93, 38], [67, 57], [77, 90], [50, 70], [23, 90], [33, 57], [7, 38], [39, 38]] },
  { id: "heart", color: "#E46F6F", pts: [[50, 92], [16, 58], [8, 36], [18, 16], [36, 12], [50, 28], [64, 12], [82, 16], [92, 36], [84, 58]] },
  { id: "rocket", color: "#9A88CB", pts: [[50, 6], [66, 30], [66, 66], [80, 88], [58, 78], [42, 78], [20, 88], [34, 66], [34, 30]] },
  { id: "crown", color: "#E2A33E", pts: [[10, 28], [30, 56], [50, 18], [70, 56], [90, 28], [84, 86], [16, 86]] },
];
const TIP = tx("Tap the dots in order: 1, 2, 3 …", "Tippe die Punkte der Reihe nach: 1, 2, 3 …", "Dodirni tačke redom: 1, 2, 3 …");
const ROUNDS = 4;

/** Dot to dot: tap numbered dots in order; the picture appears when the outline closes. */
const ConnectDotsGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("connectDots");
  const later = useLater();
  const rounds = useMemo(() => {
    const easy = SHAPES.filter((s) => s.pts.length <= 5);
    const mid = SHAPES.filter((s) => s.pts.length > 5 && s.pts.length <= 9);
    const hard = SHAPES.filter((s) => s.pts.length > 9);
    const pool = level <= 1 ? [...easy, ...mid.slice(0, 2)] : level <= 3 ? [...easy.slice(0, 1), ...mid, ...hard.slice(0, 1)] : [...mid, ...hard];
    return [...pool].sort(() => Math.random() - 0.5).slice(0, ROUNDS).sort((a, b) => a.pts.length - b.pts.length);
  }, [level]);
  const [round, setRound] = useState(0);
  const [next, setNext] = useState(0);
  const [wrong, setWrong] = useState(-1);
  const [mistakes, setMistakes] = useState(0);
  const shape = rounds[round];
  const closed = next > shape.pts.length;

  const tap = (i: number) => {
    if (closed) return;
    // After the last dot, tapping dot 1 again closes the picture.
    const want = next === shape.pts.length ? 0 : next;
    if (i !== want) {
      sounds.play("soft");
      setWrong(i);
      setMistakes((m) => m + 1);
      later(() => setWrong(-1), 400);
      return;
    }
    sounds.play("tap");
    if (next < shape.pts.length) sounds.say(`number.${i + 1}`, lang);
    const n = next + 1;
    setNext(n);
    if (n > shape.pts.length) {
      sounds.play("success");
      later(() => sounds.say(`word.${shape.id}`, lang), 500);
      const r = round + 1;
      if (r >= rounds.length) later(() => onComplete(starsFor(mistakes, 2, 5)), 2000);
      else {
        onComplete(r, { silent: true });
        later(() => { setRound(r); setNext(0); }, 2100);
      }
    }
  };

  const drawn = shape.pts.slice(0, Math.min(next, shape.pts.length));
  const path = drawn.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join("") + (closed ? "Z" : "");

  return (
    <GameShell mission={mission} current={round + 1} total={rounds.length} onBack={onBack} introKey="ins.dots">
      <div className="kit-dots">
        <p className="bb-maze-tip">{TIP[lang]}</p>
        <div className="kit-square">
          <div className={`kit-dots-board${closed ? " is-done" : ""}`} style={{ "--accent": shape.color } as React.CSSProperties}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {closed && <path d={path} fill={shape.color} opacity="0.35" />}
            <path d={path} fill="none" stroke={shape.color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {shape.pts.map(([x, y], i) => (
            <button
              key={`${round}-${i}`}
              type="button"
              className={`kit-dot${i < next ? " is-done" : ""}${(next === shape.pts.length ? 0 : next) === i && !closed ? " is-next" : ""}${wrong === i ? " is-wrong" : ""}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              onPointerDown={() => tap(i)}
              aria-label={String(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          {closed && <span className="kit-dots-reveal"><Picto id={shape.id} /></span>}
        </div>
        </div>
      </div>
    </GameShell>
  );
};

export default ConnectDotsGame;
