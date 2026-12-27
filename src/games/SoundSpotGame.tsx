import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { ListenBuddy, WordLabel } from "../components/GameBits";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang, vocabulary } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { findSound, soundPosition, type Position } from "../data/speech";
import { shuffle } from "../utils/shuffle";

const CARS: Position[] = ["start", "middle", "end"];

/** Where is the sound? Beginning, middle or end of the word: a three-car train. */
const SoundSpotGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const cfg = mission.config as { sound: string; rounds?: number };
  const sound = findSound(lang, cfg.sound);
  const rounds = useMemo(() => {
    if (!sound) return [];
    const usable = sound.words.map((w) => ({ id: w, pos: soundPosition(lang, sound, w) })).filter((x): x is { id: string; pos: Position } => !!x.pos);
    return shuffle(usable).slice(0, cfg.rounds ?? 8);
  }, [sound, lang, cfg.rounds]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Position | null>(null);
  const [wrong, setWrong] = useState<Position | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const round = rounds[index];

  useEffect(() => {
    if (!round) return;
    const t = window.setTimeout(() => sounds.say(`word.${round.id}`, lang), 420);
    return () => clearTimeout(t);
  }, [round, lang]);

  if (!sound || !round) return null;
  const word = vocabulary[round.id]?.[lang] ?? round.id;
  const label = { start: a.game.start, middle: a.game.middle, end: a.game.end };

  const choose = (pos: Position) => {
    if (picked) return;
    if (pos !== round.pos) {
      sounds.play("soft");
      setWrong(pos);
      setMistakes((m) => m + 1);
      later(() => setWrong(null), 520);
      later(() => sounds.say(`word.${round.id}`, lang), 600);
      return;
    }
    setPicked(pos);
    sounds.play("success");
    sounds.play("sparkle");
    later(() => sounds.say(`word.${round.id}`, lang), 380);
    const n = index + 1;
    later(() => {
      if (n >= rounds.length) {
        onComplete(mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1);
        return;
      }
      setIndex(n);
      setPicked(null);
    }, 1700);
  };

  return (
    <GameShell mission={mission} current={index + 1} total={rounds.length} onBack={onBack} introKey="ins.spot">
      <div className="bb-spot" style={{ "--accent": sound.color } as React.CSSProperties}>
        <div className="bb-spot-top">
          <span className="bb-say-sound">{sound.label}</span>
          <span className="bb-spot-picture" key={round.id}><Picto id={round.id} alt={word} /></span>
          <ListenBuddy onClick={() => { sounds.play("tap"); sounds.say(`word.${round.id}`, lang); }} label={a.game.listenAgain} small />
        </div>
        <div className="bb-spot-word">
          {picked ? <WordLabel lang={lang} sound={sound} id={round.id} word={word} /> : <span className="bb-word">{word}</span>}
        </div>
        <div className="bb-train" role="group" aria-label={a.game.start}>
          <span className="bb-train-engine" aria-hidden="true"><Picto token="train" /></span>
          {CARS.map((pos) => (
            <button
              key={pos}
              type="button"
              className={`bb-car bb-car--${pos}${picked === pos ? " is-correct" : ""}${wrong === pos ? " is-wrong" : ""}`}
              onClick={() => choose(pos)}
              aria-label={label[pos]}
            >
              <span className="bb-car-dots" aria-hidden="true">
                {CARS.map((d) => <i key={d} className={d === pos ? "is-on" : ""} />)}
              </span>
              <span className="bb-car-label">{label[pos]}</span>
              {picked === pos && <span className="bb-car-sound">{sound.label}</span>}
              <span className="bb-car-wheels" aria-hidden="true"><i /><i /></span>
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default SoundSpotGame;
