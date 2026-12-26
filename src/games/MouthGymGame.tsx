import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import PlayIcon from "../components/PlayIcon";
import MouthCoach from "../components/art/MouthCoach";
import { useVoiceTry } from "../components/GameBits";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { MOUTH_BEATS, MOUTH_PICTURE, type MouthMove } from "../data/speech";

type Phase = "show" | "count" | "done";
const NOISY: MouthMove[] = ["snake", "bee", "lion", "cow"];

/**
 * Mouth gym: the coach shows a lip or tongue move, says what to do, then
 * counts while the child copies. A big "Done!" lets the child finish each move.
 */
const MouthGymGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { lang, vt } = useLang();
  const a = APP_TEXT[lang];
  const moves = ((mission.config as { moves: MouthMove[] }).moves) ?? ["smile"];
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("show");
  const [beat, setBeat] = useState(0);
  const [count, setCount] = useState(0);
  const voice = useVoiceTry();
  const timers = useRef<number[]>([]);
  const clearAll = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => clearAll, []);

  const move = moves[index];
  const beats = MOUTH_BEATS[move];

  // Coach animation clock: one pose change per beat.
  useEffect(() => {
    const id = window.setInterval(() => setBeat((b) => b + 1), move === "lick" || move === "side" ? 650 : 900);
    return () => clearInterval(id);
  }, [move]);

  // Each move: say the instruction, then count out loud with ticks.
  useEffect(() => {
    clearAll();
    setPhase("show");
    setCount(0);
    later(() => sounds.say(`mouth.${move}`, lang), 350);
    later(() => {
      setPhase("count");
      if (NOISY.includes(move) && voice.hasMic) void voice.listen({ maxMs: beats * 1000 + 400, record: false, minVoicedMs: 99999 });
      for (let i = 1; i <= beats; i++) {
        later(() => { setCount(i); sounds.play(i === beats ? "star" : "tap"); }, i * 1000);
      }
      later(() => { voice.cancel(); setPhase("done"); sounds.play("success"); }, beats * 1000 + 450);
    }, 2400);
    return clearAll;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, lang]);

  const next = () => {
    sounds.play("sparkle");
    const n = index + 1;
    if (n >= moves.length) { onComplete(3, { practice: { moves: moves.length } }); return; }
    if (n === Math.ceil(moves.length / 2)) onComplete(2, { silent: true });
    setIndex(n);
  };

  const replay = () => { sounds.play("tap"); sounds.say(`mouth.${move}`, lang); };
  const picture = MOUTH_PICTURE[move];

  return (
    <GameShell mission={mission} current={index + 1} total={moves.length} onBack={onBack} introKey="ins.mouth">
      <div className={`bb-mouth bb-mouth--${phase}`}>
        <button type="button" className="bb-mouth-title" onClick={replay}>
          <PlayIcon name="speaker-high-volume" />
          <span>{vt(`mouth.${move}`)}</span>
        </button>
        <div className="bb-mouth-stage" style={{ "--lvl": voice.level } as React.CSSProperties}>
          <span className="bb-mouth-glow" aria-hidden="true" />
          <MouthCoach move={move} beat={beat} active={phase !== "done"} />
          {picture && <span className="bb-mouth-pic" key={move}><Picto id={picture} /></span>}
          {phase === "count" && <span className="bb-mouth-count" key={count}>{count || ""}</span>}
          {phase === "count" && NOISY.includes(move) && <span className="bb-mouth-noise" aria-hidden="true">{move === "snake" ? "sss" : move === "bee" ? "zzz" : move === "lion" ? "rrr" : "mooo"}</span>}
        </div>
        <div className="bb-mouth-steps" aria-hidden="true">
          {moves.map((m, i) => <i key={`${m}-${i}`} className={i < index ? "is-done" : i === index ? "is-now" : ""} />)}
        </div>
        <div className="bb-mouth-foot">
          {phase === "done" ? (
            <button type="button" className="bb-round-btn bb-round-btn--go bb-round-btn--wide" onClick={next} autoFocus>
              <PlayIcon name="check-mark-button" className="play-icon--keep" /><span>{a.game.done}</span>
            </button>
          ) : (
            <span className="bb-mouth-copy">{phase === "count" ? a.game.copyMe : "…"}</span>
          )}
        </div>
      </div>
    </GameShell>
  );
};

export default MouthGymGame;
