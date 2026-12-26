import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import PlayIcon from "../components/PlayIcon";
import { ListenBuddy } from "../components/GameBits";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang, vocabulary } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { SYLLABLES } from "../data/speech";
import { shuffle } from "../utils/shuffle";

/** Syllable drum: hear the word, drum once per syllable, then check. */
const SyllableDrumGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const rounds = useMemo(() => {
    // Mix short and long words so every round is a fresh count.
    const all = shuffle([...SYLLABLES[lang]]);
    return all.slice(0, 8);
  }, [lang]);
  const [index, setIndex] = useState(0);
  const [taps, setTaps] = useState(0);
  const [state, setState] = useState<"play" | "right" | "wrong">("play");
  const [lit, setLit] = useState(-1);
  const [hit, setHit] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const round = rounds[index];

  useEffect(() => {
    if (!round) return;
    setTaps(0); setState("play"); setLit(-1);
    const t = window.setTimeout(() => sounds.say(`word.${round.id}`, lang), 420);
    return () => clearTimeout(t);
  }, [round, lang]);

  if (!round) return null;
  const word = vocabulary[round.id]?.[lang] ?? round.id;

  const drum = () => {
    if (state !== "play") return;
    sounds.play("bump");
    setHit((h) => h + 1);
    setTaps((t) => Math.min(6, t + 1));
  };

  // Show the syllables one by one with a drum beat each.
  const playChunks = (then: () => void) => {
    round.parts.forEach((_, i) => later(() => { setLit(i); sounds.play("bump"); }, 250 + i * 520));
    later(() => { sounds.say(`word.${round.id}`, lang); }, 300 + round.parts.length * 520);
    later(then, 1400 + round.parts.length * 520);
  };

  const check = () => {
    if (state !== "play" || taps === 0) return;
    if (taps === round.parts.length) {
      setState("right");
      sounds.play("success");
      sounds.play("sparkle");
      playChunks(() => {
        const n = index + 1;
        if (n >= rounds.length) onComplete(mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1);
        else setIndex(n);
      });
    } else {
      setState("wrong");
      setMistakes((m) => m + 1);
      sounds.play("soft");
      playChunks(() => { setTaps(0); setLit(-1); setState("play"); });
    }
  };

  return (
    <GameShell mission={mission} current={index + 1} total={rounds.length} onBack={onBack} introKey="ins.drum">
      <div className={`bb-drum bb-drum--${state}`}>
        <div className="bb-drum-top">
          <span className="bb-drum-picture" key={round.id}><Picto id={round.id} alt={word} /></span>
          <ListenBuddy onClick={() => { sounds.play("tap"); sounds.say(`word.${round.id}`, lang); }} label={a.game.listenAgain} small />
        </div>
        <div className="bb-syllables" aria-label={`${round.parts.length} ${a.game.syllables}`}>
          {state === "play"
            ? Array.from({ length: Math.max(taps, 1) }, (_, i) => <span key={i} className={`bb-syl-dot${i < taps ? " is-on" : ""}`} />)
            : round.parts.map((p, i) => <span key={i} className={`bb-syl${i <= lit ? " is-lit" : ""}`}>{p}</span>)}
        </div>
        <div className="bb-drum-row">
          <button type="button" className="bb-round-btn bb-round-btn--soft" onClick={() => { sounds.play("tap"); setTaps(0); }} disabled={state !== "play" || taps === 0} aria-label={a.game.tryAgain}>
            <PlayIcon name="counterclockwise-arrows-button" />
          </button>
          <button type="button" className="bb-drum-pad" onClick={drum} disabled={state !== "play"} aria-label="drum" key={hit}>
            <Picto id="drum" />
          </button>
          <button type="button" className="bb-round-btn bb-round-btn--go" onClick={check} disabled={state !== "play" || taps === 0} aria-label={a.game.check}>
            <PlayIcon name="check-mark-button" />
          </button>
        </div>
      </div>
    </GameShell>
  );
};

export default SyllableDrumGame;
