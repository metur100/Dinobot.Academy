import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import { IconSparkle } from "../components/Icons";
import { BALLOON_COLORS, BALLOON_COUNTS, MISSIONS } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "balloons")!;

const SPOTS: Record<number, { x: number; y: number; rot: number }[]> = {
  3: [{ x: 13, y: 20, rot: -6 }, { x: 43, y: 7, rot: 4 }, { x: 68, y: 23, rot: 7 }],
  4: [{ x: 6, y: 14, rot: -5 }, { x: 28, y: 30, rot: 4 }, { x: 51, y: 7, rot: -3 }, { x: 72, y: 25, rot: 6 }],
  5: [{ x: 4, y: 19, rot: -5 }, { x: 23, y: 5, rot: 4 }, { x: 42, y: 26, rot: -4 }, { x: 61, y: 7, rot: 6 }, { x: 77, y: 26, rot: 4 }],
  6: [
    { x: 6, y: 10, rot: -5 }, { x: 34, y: 21, rot: 4 }, { x: 62, y: 6, rot: 6 },
    { x: 11, y: 51, rot: 5 }, { x: 39, y: 58, rot: -4 }, { x: 66, y: 46, rot: 4 },
  ],
};

function BalloonSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 120 168" aria-hidden="true" focusable="false">
      <path d="M60 131 Q66 143 57 152 Q68 157 62 166" fill="none" stroke="#7A6A5A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M60 10 C33 10 16 35 20 61 C24 86 45 111 60 120 C75 111 96 86 100 61 C104 35 87 10 60 10Z" fill={color} stroke="#594A3C" strokeWidth="6" />
      <path d="M49 122 L60 114 L71 122 L60 130Z" fill={color} stroke="#594A3C" strokeWidth="4" strokeLinejoin="round" />
      <ellipse cx="42" cy="42" rx="9" ry="19" fill="#FFFFFF" opacity=".46" transform="rotate(24 42 42)" />
      <path d="M82 94 Q88 85 86 75" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity=".33" />
    </svg>
  );
}

const BalloonGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang } = useLang();
  const [roundIndex, setRoundIndex] = useState(0);
  const [popped, setPopped] = useState<number[]>([]);
  const [phase, setPhase] = useState<"pop" | "ask" | "happy">("pop");
  const [wrong, setWrong] = useState<number | null>(null);
  const [pause, setPause] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const popLock = useRef(false);
  const timers = useRef<number[]>([]);

  const count = BALLOON_COUNTS[roundIndex];
  const spots = SPOTS[count];
  const colors = useMemo(
    () => Array.from({ length: count }, (_, i) => BALLOON_COLORS[(i + roundIndex * 2) % BALLOON_COLORS.length]),
    [count, roundIndex]
  );
  const choices = useMemo(() => {
    const set = new Set<number>([count]);
    if (count > 1) set.add(count - 1);
    if (count < 7) set.add(count + 1);
    if (set.size < 3) set.add(count + 2);
    return [...set].sort((a, b) => a - b);
  }, [count]);
  const allPopped = popped.length === count;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  // Read the stage prompt once when it appears (or when the language changes).
  useEffect(() => {
    if (pause) return;
    const key = phase === "ask" ? "balloon.all" : phase === "happy" ? "praise.wonderful" : roundIndex === 0 ? "balloon.welcome" : "balloon.round";
    const id = window.setTimeout(() => sounds.say(key, lang), 480);
    return () => window.clearTimeout(id);
  }, [roundIndex, phase, lang, pause]);

  const startRound = (index: number) => {
    setRoundIndex(index);
    setPopped([]);
    setPhase("pop");
    setWrong(null);
    setPendingNext(null);
    setPause(false);
    popLock.current = false;
  };

  const pop = (i: number) => {
    if (phase !== "pop" || popped.includes(i) || popLock.current) return;
    popLock.current = true;
    const next = [...popped, i];
    setPopped(next);
    sounds.play("pop");
    // Slight pacing between pops makes the counting easy to follow.
    sounds.say(`number.${next.length}`, lang);
    later(() => {
      popLock.current = false;
    }, 470);

    if (next.length === count) {
      later(() => {
        popLock.current = false;
        setPhase("ask");
      }, 620);
    }
  };

  const choose = (value: number) => {
    if (phase !== "ask") return;
    if (value === count) {
      setPhase("happy");
      setWrong(null);
      sounds.play("success");
      sounds.play("sparkle");
      const nextIndex = roundIndex + 1;
      if (nextIndex >= BALLOON_COUNTS.length) {
        later(() => onComplete(3), 1250);
        return;
      }
      if (nextIndex === 2) onComplete(1, { silent: true });
      if (nextIndex === 4) onComplete(2, { silent: true });
      if (nextIndex === 2 || nextIndex === 4) {
        later(() => {
          setPendingNext(nextIndex);
          setPause(true);
        }, 1250);
      } else {
        later(() => startRound(nextIndex), 1250);
      }
    } else {
      setWrong(value);
      sounds.play("soft");
      const countKeys = [
        "balloon.almost",
        ...Array.from({ length: count }, (_, i) => `number.${i + 1}`),
        "balloon.all",
      ];
      later(() => sounds.sayKeys(countKeys, lang, 300), 180);
      later(() => setWrong(null), 900);
    }
  };

  const promptKey = phase === "ask" ? "balloon.all" : phase === "happy" ? "praise.wonderful" : roundIndex === 0 ? "balloon.welcome" : "balloon.round";

  const repeatPrompt = () => {
    sounds.play("tap");
    if (phase === "ask") {
      sounds.sayKeys(
        [...Array.from({ length: count }, (_, i) => `number.${i + 1}`), "balloon.all"],
        lang,
        300
      );
    }
    else sounds.say(promptKey, lang);
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={BALLOON_COUNTS.length} onBack={onBack} wide>
      <div className="activity balloon-activity">
        <PromptBubble text={vt(promptKey)} onRepeat={repeatPrompt} mascot="tala" tone={phase === "happy" ? "good" : "plain"} />

        <div className="balloon-meter">
          <div className="dots-progress" aria-hidden="true">
            {Array.from({ length: count }, (_, i) => (
              <i key={i} className={i < popped.length ? "is-done" : ""} />
            ))}
          </div>
          <span>{allPopped ? t.games.balloon.allPopped : `${count - popped.length} ${t.games.balloon.left}`}</span>
        </div>

        <div className="balloon-field">
          <div className="balloon-sky-cloud balloon-sky-cloud--a" aria-hidden="true" />
          <div className="balloon-sky-cloud balloon-sky-cloud--b" aria-hidden="true" />
          {spots.map((spot, i) => {
            const isPopped = popped.includes(i);
            return (
              <button
                key={`${roundIndex}-${i}`}
                type="button"
                className={`balloon${isPopped ? " is-popped" : ""}`}
                style={
                  {
                    left: `${spot.x}%`,
                    top: `${spot.y}%`,
                    "--rot": `${spot.rot}deg`,
                    "--color": colors[i],
                    "--delay": `${i * 0.35}s`,
                  } as React.CSSProperties
                }
                onClick={() => pop(i)}
                disabled={isPopped || phase !== "pop"}
                aria-label={`${t.games.balloon.pop} ${i + 1}`}
              >
                {!isPopped && <span className="balloon-bob"><BalloonSvg color={colors[i]} /></span>}
                {isPopped && <span className="balloon-ghost" aria-hidden="true" />}
              </button>
            );
          })}

          {phase === "happy" && (
            <div className="balloon-cheer" aria-live="polite">
              <IconSparkle size={30} />
              <strong>{count}</strong>
              <span>{vt("praise.wonderful")}</span>
            </div>
          )}
        </div>

        {phase !== "pop" && (
          <div className="balloon-answer-area">
            <div className="balloon-ghosts" aria-hidden="true">
              {Array.from({ length: count }, (_, i) => (
                <span key={i}><i /></span>
              ))}
            </div>
            <h2>{t.games.balloon.howMany}</h2>
            <div className="balloon-choices">
              {choices.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={[
                    "number-bubble",
                    wrong === value ? "is-wrong" : "",
                    phase === "happy" && value === count ? "is-correct" : "",
                  ].join(" ")}
                  onClick={() => choose(value)}
                  disabled={phase === "happy"}
                  aria-label={`${value}`}
                >
                  <b>{value}</b>
                  <i aria-hidden="true" />
                </button>
              ))}
            </div>
            <span className="balloon-choose-hint">{t.games.balloon.pickNumber}</span>
          </div>
        )}
      </div>

      {pause && pendingNext !== null && <CozyPause onDone={() => startRound(pendingNext)} />}
    </GameShell>
  );
};

export default BalloonGame;
