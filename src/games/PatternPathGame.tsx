import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import ObjectIcon from "../components/art/ObjectIcon";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import { IconCheck } from "../components/Icons";
import { MISSIONS, PATTERN_ROUNDS } from "../data/content";
import type { GameProps } from "../App";
import { dragProps } from "../utils/drag";

const mission = MISSIONS.find((m) => m.id === "patternPath")!;

const PatternPathGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const [roundIndex, setRoundIndex] = useState(0);
  const round = PATTERN_ROUNDS[roundIndex];
  const [wrong, setWrong] = useState<string | null>(null);
  const [correct, setCorrect] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const startRound = (index: number) => {
    setRoundIndex(index);
    setWrong(null);
    setCorrect(null);
    setLocked(false);
    setPause(false);
  };

  const answer = (item: string) => {
    if (locked || pause) return;
    if (item !== round.answer) {
      sounds.play("soft");
      setWrong(item);
      setLocked(true);
      later(() => {
        setWrong(null);
        setLocked(false);
      }, 520);
      return;
    }
    setLocked(true);
    setCorrect(item);
    sounds.play("success");
    sounds.play("sparkle");
    const nextIndex = roundIndex + 1;
    if (nextIndex >= PATTERN_ROUNDS.length) {
      later(() => onComplete(3), 720);
      return;
    }
    if (nextIndex === 5) onComplete(1, { silent: true });
    if (nextIndex === 10) onComplete(2, { silent: true });
    if (nextIndex === 15) onComplete(2, { silent: true });
    if (nextIndex % 5 === 0) {
      later(() => setPause(true), 720);
    } else {
      later(() => startRound(nextIndex), 720);
    }
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={PATTERN_ROUNDS.length} onBack={onBack} introKey="game.patterns">
      <div className="pattern-stage">
        <div className="pattern-sequence" aria-label={round.seq.join(", ")}>
          {round.seq.map((item, i) => (
            <span key={`${roundIndex}-${i}-${item}`} className="pattern-cell" style={{ "--delay": `${i * 0.07}s` } as React.CSSProperties}>
              <ObjectIcon name={item as any} />
            </span>
          ))}
          <span className={`pattern-cell pattern-cell--blank${correct ? " is-filled" : ""}`} data-drop="pattern-next">
            {correct ? (
              <span className="pattern-answer-placed"><ObjectIcon name={correct as any} /><i><IconCheck size={18} /></i></span>
            ) : (
              <strong>?</strong>
            )}
          </span>
        </div>

        <div className="pattern-options">
          {round.options.map((item, i) => (
            <button
              key={`${roundIndex}-${item}`}
              type="button"
              className={[
                "pattern-option",
                correct === item ? "is-correct" : "",
                wrong === item ? "is-wrong" : "",
              ].join(" ")}
              style={{ "--delay": `${i * 0.07}s` } as React.CSSProperties}
              {...dragProps(item, {
                onTap: answer,
                onDrop: (value, dropId) => {
                  if (dropId === "pattern-next") answer(value);
                },
              })}
              aria-label={item}
            >
              <ObjectIcon name={item as any} />
              {correct === item && <span className="pattern-check"><IconCheck size={22} /></span>}
            </button>
          ))}
        </div>
      </div>
      {pause && <CozyPause onDone={() => startRound(roundIndex + 1)} />}
    </GameShell>
  );
};

export default PatternPathGame;
