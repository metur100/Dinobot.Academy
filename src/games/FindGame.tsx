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

interface Config { targets: string[]; pool: string[]; rounds?: number; field?: number; }

const FindGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { t, lang, word } = useLang();
  const config = mission.config as Config;
  const roundsCount = Math.min(config.rounds ?? 8, config.targets.length);
  const rounds = useMemo(() => {
    const targets = shuffle([...config.targets]);
    const fieldSize = config.field ?? 12;
    return Array.from({ length: roundsCount }, (_, r) => {
      const target = targets[r % targets.length];
      const others = shuffle(config.pool.filter((id) => id !== target)).slice(0, fieldSize - 1);
      return { target, items: shuffle([target, ...others]) };
    });
  }, [config, roundsCount]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [found, setFound] = useState(false);
  const [wrong, setWrong] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const timers = useRef<number[]>([]);
  const round = rounds[roundIndex];
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  useEffect(() => { setFound(false); setWrong(null); setLocked(false); }, [roundIndex, lang]);
  useEffect(() => {
    if (!round) return;
    const id = window.setTimeout(() => sounds.say(`word.${round.target}`, lang), 460);
    return () => window.clearTimeout(id);
  }, [roundIndex, lang, round]);

  if (!round) return null;
  const tap = (item: string) => {
    if (found || locked) return;
    if (item !== round.target) {
      sounds.play("soft");
      setWrong(item);
      setLocked(true);
      later(() => { setWrong(null); setLocked(false); }, 420);
      return;
    }
    setFound(true);
    setLocked(true);
    setWrong(null);
    sounds.play("success");
    sounds.play("sparkle");
    const next = roundIndex + 1;
    if (next >= roundsCount) { later(() => onComplete(3), 760); return; }
    const third = Math.ceil(roundsCount / 3);
    const twoThird = Math.ceil((2 * roundsCount) / 3);
    if (next === third) onComplete(1, { silent: true });
    if (next === twoThird) onComplete(2, { silent: true });
    later(() => { setRoundIndex(next); setFound(false); setWrong(null); setLocked(false); }, 740);
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={roundsCount} onBack={onBack}>
      <div className="find-stage">
        <button type="button" className="find-prompt" onClick={() => { sounds.play("tap"); sounds.say(`word.${round.target}`, lang); }} aria-label={t.generic.listen}>
          <span className="find-prompt-icon"><PlayIcon name="speaker-high-volume" size={26} /></span>
          <span>{t.generic.find}</span>
          <strong>{word(round.target)}</strong>
        </button>
        <div className="find-field">
          {round.items.map((item, i) => (
            <button
              key={`${roundIndex}-${item}-${i}`}
              type="button"
              className={["find-item", found && item === round.target ? "is-found" : "", wrong === item ? "is-wrong" : ""].join(" ")}
              style={{ "--delay": `${(i % 4) * 0.05 + Math.floor(i / 4) * 0.04}s` } as React.CSSProperties}
              onClick={() => tap(item)}
              aria-label={word(item)}
            >
              <Picto id={item} />
              {found && item === round.target && <span className="find-check"><IconCheck size={22} /></span>}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default FindGame;
