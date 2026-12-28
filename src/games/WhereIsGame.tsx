import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { IconCheck } from "../components/Icons";
import { ListenBuddy } from "../components/GameBits";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { PREPS, PREP_OBJECTS, type Prep } from "../data/speech";
import { shuffle } from "../utils/shuffle";

/** A small scene: a table or a box, with the object placed in/on/under/next to it. */
const Scene: React.FC<{ obj: string; prep: Prep }> = ({ obj, prep }) => (
  <span className={`bb-scene bb-scene--${prep}`}>
    {prep === "in" ? (
      <span className="bb-scene-box"><span className="bb-scene-obj"><Picto id={obj} /></span><i className="bb-scene-box-front" /></span>
    ) : (
      <>
        <span className="bb-scene-table"><i className="bb-scene-top" /><i className="bb-scene-leg bb-scene-leg--l" /><i className="bb-scene-leg bb-scene-leg--r" /></span>
        <span className="bb-scene-obj"><Picto id={obj} /></span>
      </>
    )}
    <i className="bb-scene-floor" />
  </span>
);

/** Where is it? Understand a short sentence and choose the matching picture. */
const WhereIsGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { lang, vt } = useLang();
  const a = APP_TEXT[lang];
  const total = (mission.config as { rounds?: number }).rounds ?? 10;
  const rounds = useMemo(() => {
    let last = "";
    return Array.from({ length: total }, (_, i) => {
      const obj = PREP_OBJECTS[i % PREP_OBJECTS.length];
      let prep = PREPS[Math.floor(Math.random() * PREPS.length)];
      if (`${obj}${prep}` === last) prep = PREPS[(PREPS.indexOf(prep) + 1) % PREPS.length];
      last = `${obj}${prep}`;
      const options = shuffle([prep, ...shuffle(PREPS.filter((p) => p !== prep)).slice(0, 2)]);
      return { obj, prep, options };
    }).sort(() => Math.random() - 0.5);
  }, [total]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Prep | null>(null);
  const [wrong, setWrong] = useState<Prep | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const round = rounds[index];
  const key = `prep.${round.obj}.${round.prep}`;

  useEffect(() => {
    setPicked(null);
    const t = window.setTimeout(() => sounds.cue(key, lang), 450);
    return () => clearTimeout(t);
  }, [key, lang]);

  const choose = (p: Prep) => {
    if (picked) return;
    if (p !== round.prep) {
      sounds.play("soft");
      setWrong(p);
      setMistakes((m) => m + 1);
      later(() => setWrong(null), 520);
      return;
    }
    setPicked(p);
    sounds.play("success");
    sounds.play("sparkle");
    const n = index + 1;
    later(() => {
      if (n >= rounds.length) onComplete(mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1);
      else setIndex(n);
    }, 1100);
  };

  return (
    <GameShell mission={mission} current={index + 1} total={rounds.length} onBack={onBack} introKey="ins.where">
      <div className="bb-where">
        <div className="bb-where-prompt">
          <ListenBuddy onClick={() => { sounds.play("tap"); sounds.say(key, lang); }} label={a.game.listenAgain} small />
          <p className="bb-where-sentence">{vt(key)}</p>
        </div>
        <div className="bb-where-options" key={index}>
          {round.options.map((p, i) => (
            <button
              key={p}
              type="button"
              className={`bb-where-option${picked === p ? " is-correct" : ""}${wrong === p ? " is-wrong" : ""}`}
              style={{ "--i": i } as React.CSSProperties}
              onClick={() => choose(p)}
              aria-label={p}
            >
              <Scene obj={round.obj} prep={p} />
              {picked === p && <span className="quiz-check"><IconCheck size={24} /></span>}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default WhereIsGame;
