import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import BuddyFace from "../components/art/BuddyFace";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PlayIcon from "../components/PlayIcon";
import { ECHO_PADS, ECHO_ROUNDS, MISSIONS } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "echo")!;
const PAD_COLORS = ["#F4BE58", "#79C7B4", "#F29A8D", "#B19AE0"];

/** Deterministic friendly sequence: repeatable for a round, varied across levels. */
const makeSequence = (roundIndex: number, length: number): number[] => {
  let seed = (roundIndex + 1) * 7919 + 13;
  const next = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const out: number[] = [];
  for (let i = 0; i < length; i++) {
    let pad = Math.floor(next() * ECHO_PADS.length) % ECHO_PADS.length;
    if (i >= 2 && out[i - 1] === pad && out[i - 2] === pad) pad = (pad + 1) % ECHO_PADS.length;
    out.push(pad);
  }
  return out;
};

const EchoPalsGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t } = useLang();
  const [roundIndex, setRoundIndex] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [phase, setPhase] = useState<"watch" | "play">("watch");
  const [activePad, setActivePad] = useState<number | null>(null);
  const [wrongPad, setWrongPad] = useState<number | null>(null);
  const [inputCount, setInputCount] = useState(0);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);
  const locked = useRef(false);

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  useEffect(() => () => clearTimers(), []);

  const playSequence = (seq: number[]) => {
    clearTimers();
    locked.current = true;
    setInputCount(0);
    setWrongPad(null);
    setPhase("watch");
    setActivePad(null);
    seq.forEach((pad, i) => {
      timers.current.push(window.setTimeout(() => {
        setActivePad(pad);
        sounds.instrument(pad, 0);
      }, 520 + i * 470));
      timers.current.push(window.setTimeout(() => {
        setActivePad((cur) => (cur === pad ? null : cur));
      }, 520 + i * 470 + 330));
    });
    timers.current.push(window.setTimeout(() => {
      setActivePad(null);
      setPhase("play");
      locked.current = false;
    }, 560 + seq.length * 470));
  };

  const startRound = (index: number) => {
    const seq = makeSequence(index, ECHO_ROUNDS[index]);
    setRoundIndex(index);
    setSequence(seq);
    setPause(false);
    playSequence(seq);
  };

  useEffect(() => {
    startRound(0);
    return clearTimers;
    // Only once on mount; round changes call startRound directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finishRound = () => {
    const nextIndex = roundIndex + 1;
    if (nextIndex >= ECHO_ROUNDS.length) {
      timers.current.push(window.setTimeout(() => onComplete(3), 720));
      return;
    }
    if (nextIndex === 3) onComplete(1, { silent: true });
    if (nextIndex === 6) onComplete(2, { silent: true });
    if (nextIndex === 3 || nextIndex === 6) {
      timers.current.push(window.setTimeout(() => setPause(true), 720));
    } else {
      timers.current.push(window.setTimeout(() => startRound(nextIndex), 720));
    }
  };

  const tapPad = (pad: number) => {
    if (phase !== "play" || locked.current || pause) return;
    sounds.instrument(pad, 0);
    if (pad !== sequence[inputCount]) {
      locked.current = true;
      setWrongPad(pad);
      setInputCount(0);
      sounds.play("soft");
      timers.current.push(window.setTimeout(() => {
        setWrongPad(null);
        playSequence(sequence);
      }, 820));
      return;
    }
    const nextCount = inputCount + 1;
    setInputCount(nextCount);
    if (nextCount >= sequence.length) {
      locked.current = true;
      sounds.play("success");
      sounds.play("sparkle");
      finishRound();
    }
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={ECHO_ROUNDS.length} onBack={onBack} introKey="game.echo">
      <div className="echo-stage">
        <div className={`echo-phase echo-phase--${phase}`} aria-live="polite">
          <span className="echo-phase-dots" aria-hidden="true">
            {sequence.map((_, i) => <i key={i} className={i < inputCount ? "is-done" : ""} />)}
          </span>
          <strong>{phase === "watch" ? t.games.echo.watch : t.games.echo.yourTurn}</strong>
        </div>
        <div className="echo-pads" style={{ "--pads": 2 } as React.CSSProperties}>
          {ECHO_PADS.map((face, i) => (
            <button
              key={face}
              type="button"
              className={[
                "echo-pad",
                activePad === i ? "is-playing" : "",
                wrongPad === i ? "is-wrong" : "",
                phase === "play" ? "is-ready" : "",
              ].join(" ")}
              style={{ "--card-color": PAD_COLORS[i], "--delay": `${i * 0.08}s` } as React.CSSProperties}
              onClick={() => tapPad(i)}
              aria-label={`${i + 1}`}
            >
              <span className="echo-pad-face"><BuddyFace type={face} /></span>
              <span className="echo-pad-beat" aria-hidden="true"><i /><i /><i /></span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-soft echo-replay"
          onClick={() => {
            if (!pause) playSequence(sequence);
          }}
        >
          <PlayIcon name="speaker-high-volume" /> {t.games.echo.again}
        </button>
      </div>
      {pause && (
        <CozyPause
          onDone={() => {
            setPause(false);
            startRound(roundIndex + 1);
          }}
        />
      )}
    </GameShell>
  );
};

export default EchoPalsGame;
