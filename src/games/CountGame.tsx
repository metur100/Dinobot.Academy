import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { IconCheck } from "../components/Icons";
import PlayIcon from "../components/PlayIcon";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";

type Cfg =
  | { kind: "count"; items: string[]; rounds?: number }
  | { kind: "more" | "less"; itemA: string; itemB: string; rounds?: number };
interface CountRound { kind: "count"; item: string; count: number; choices: number[]; }
interface CompareRound { kind: "more" | "less"; a: string; b: string; countA: number; countB: number; correct: "left" | "right"; }
type Round = CountRound | CompareRound;

function choicesFor(answer: number, salt: number) {
  const set = new Set<number>([answer]);
  let d = 1;
  while (set.size < 3) {
    if (answer - d >= 1) set.add(answer - d);
    if (set.size < 3 && answer + d <= 10) set.add(answer + d);
    d++;
  }
  return shuffle([...set]);
}

function makeRounds(config: Cfg, salt: number): Round[] {
  const rounds = config.rounds ?? 8;
  if (config.kind === "count") {
    return Array.from({ length: rounds }, (_, r) => {
      const count = 1 + Math.floor(Math.random() * 10);
      const item = config.items[(r + salt) % config.items.length];
      return { kind: "count", item, count, choices: choicesFor(count, r) } as CountRound;
    });
  }
  return Array.from({ length: rounds }, () => {
    let a = 1 + Math.floor(Math.random() * 7);
    let b = 1 + Math.floor(Math.random() * 7);
    while (a === b) b = 1 + Math.floor(Math.random() * 7);
    const more = a > b;
    const correct = config.kind === "more" ? (more ? "left" : "right") : (more ? "right" : "left");
    return { kind: config.kind, a: config.itemA, b: config.itemB, countA: a, countB: b, correct } as CompareRound;
  });
}

const CountGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { t, lang } = useLang();
  const config = mission.config as Cfg;
  const rounds = useMemo(() => makeRounds(config, 0), [config]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [correct, setCorrect] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const timers = useRef<number[]>([]);
  const round = rounds[roundIndex];
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const answer = (value: string) => {
    if (locked || !round) return;
    const target = round.kind === "count" ? String(round.count) : round.correct;
    if (value !== target) {
      sounds.play("soft");
      setWrong(value);
      setLocked(true);
      later(() => { setWrong(null); setLocked(false); }, 520);
      return;
    }
    setLocked(true);
    setCorrect(value);
    sounds.play("success");
    sounds.play("sparkle");
    const next = roundIndex + 1;
    if (next >= rounds.length) { later(() => onComplete(3), 760); return; }
    const third = Math.ceil(rounds.length / 3);
    const twoThird = Math.ceil((2 * rounds.length) / 3);
    if (next === third) onComplete(1, { silent: true });
    if (next === twoThird) onComplete(2, { silent: true });
    later(() => { setRoundIndex(next); setCorrect(null); setWrong(null); setLocked(false); }, 720);
  };

  if (!round) return null;
  if (round.kind === "count") {
    return (
      <GameShell mission={mission} current={roundIndex + 1} total={rounds.length} onBack={onBack}>
        <div className="count-stage">
          <button type="button" className="count-prompt" onClick={() => sounds.say("math.howMany", lang)} aria-label={t.generic.listen}>
            <span><PlayIcon name="speaker-high-volume" /></span> {t.generic.howMany}
          </button>
          <div className="count-items">
            {Array.from({ length: round.count }, (_, i) => (
              <span key={i} className="count-item" style={{ "--i": i } as React.CSSProperties}><Picto id={round.item} /></span>
            ))}
          </div>
          <div className="count-choices">
            {round.choices.map((n, i) => (
              <button key={n} type="button" className={["count-choice", correct === String(n) ? "is-correct" : "", wrong === String(n) ? "is-wrong" : ""].join(" ")} style={{ "--delay": `${i * 0.07}s` } as React.CSSProperties} onClick={() => answer(String(n))} aria-label={String(n)}>
                <b>{n}</b>{correct === String(n) && <IconCheck size={20} />}
              </button>
            ))}
          </div>
        </div>
      </GameShell>
    );
  }
  return (
    <GameShell mission={mission} current={roundIndex + 1} total={rounds.length} onBack={onBack}>
      <div className="count-stage count-stage--compare">
        <div className="count-prompt count-prompt--static"><span>{round.kind === "more" ? t.generic.whichMore : t.generic.whichLess}</span></div>
        <div className="compare-groups">
          {(["left", "right"] as const).map((side) => {
            const count = side === "left" ? round.countA : round.countB;
            const item = side === "left" ? round.a : round.b;
            const stateClass = correct === side ? "is-correct" : wrong === side ? "is-wrong" : "";
            return (
              <button key={side} type="button" className={`compare-card ${stateClass}`} onClick={() => answer(side)} aria-label={`${side} ${count}`}>
                <span className="compare-items">
                  {Array.from({ length: count }, (_, i) => <span key={i} className="compare-item" style={{ "--i": i } as React.CSSProperties}><Picto id={item} /></span>)}
                </span>
                {correct === side && <span className="compare-check"><IconCheck size={21} /></span>}
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
};

export default CountGame;
