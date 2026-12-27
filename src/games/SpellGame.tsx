import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { IconSparkle } from "../components/Icons";
import PlayIcon from "../components/PlayIcon";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { dragProps } from "../utils/drag";
import { shuffle } from "../utils/shuffle";

interface Config { words: string[]; rounds?: number; }
interface Tile { uid: number; ch: string; }

const SpellGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { t, lang, word } = useLang();
  const config = mission.config as Config;
  const words = useMemo(() => shuffle([...config.words]).slice(0, Math.min(config.rounds ?? 8, config.words.length)), [config]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const timers = useRef<number[]>([]);
  const target = words[roundIndex];
  const text = word(target ?? "");
  const letters = useMemo(() => Array.from(text.toUpperCase()).filter((ch) => /[\p{L}\p{N}]/u.test(ch)), [text]);
  const tiles = useMemo<Tile[]>(() => shuffle(letters.map((ch, i) => ({ uid: i, ch }))), [letters]);
  const next = placed.length;
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  useEffect(() => { setRoundIndex(0); setPlaced([]); setWrong(null); setLocked(false); }, [lang]);
  useEffect(() => {
    if (!target) return;
    const id = window.setTimeout(() => sounds.cue(`word.${target}`, lang), 520);
    return () => window.clearTimeout(id);
  }, [roundIndex, target, lang]);

  if (!target) return null;

  const replay = () => { sounds.play("tap"); sounds.say(`word.${target}`, lang); };

  const tryTile = (uid: number) => {
    if (locked || placed.includes(uid) || next >= letters.length) return;
    const tile = tiles.find((it) => it.uid === uid);
    if (!tile) return;
    if (tile.ch !== letters[next]) {
      sounds.play("soft");
      setWrong(uid);
      setLocked(true);
      later(() => { setWrong(null); setLocked(false); }, 430);
      return;
    }
    sounds.play("tap");
    const nextPlaced = [...placed, uid];
    setPlaced(nextPlaced);
    if (nextPlaced.length === letters.length) {
      setLocked(true);
      sounds.play("success");
      sounds.play("sparkle");
      const nextIndex = roundIndex + 1;
      if (nextIndex >= words.length) { later(() => onComplete(3), 850); return; }
      const third = Math.ceil(words.length / 3);
      const twoThird = Math.ceil((2 * words.length) / 3);
      if (nextIndex === third) onComplete(1, { silent: true });
      if (nextIndex === twoThird) onComplete(2, { silent: true });
      later(() => { setRoundIndex(nextIndex); setPlaced([]); setWrong(null); setLocked(false); }, 800);
    }
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={words.length} onBack={onBack}>
      <div className="spell-stage">
        <div className="spell-prompt">
          <span className="spell-picture"><Picto id={target} /></span>
          <button type="button" className="spell-listen" onClick={replay} aria-label={t.generic.listen}><PlayIcon name="speaker-high-volume" size={25} /></button>
        </div>
        <div className="spell-slots" aria-label={text}>
          {letters.map((ch, i) => {
            const uid = placed[i];
            const placedCh = uid !== undefined ? tiles.find((tile) => tile.uid === uid)?.ch : "";
            return (
              <span
                key={i}
                className={`spell-slot${i < placed.length ? " is-filled" : ""}${i === placed.length ? " is-next" : ""}`}
                data-drop={i === placed.length ? "spell-slot" : undefined}
              >
                {placedCh && <span className="spell-placed-letter">{placedCh}</span>}
                {i === placed.length && !placedCh && <small>{t.generic.find}</small>}
              </span>
            );
          })}
        </div>
        <div className="spell-tray">
          {tiles.filter((tile) => !placed.includes(tile.uid)).map((tile, i) => (
            <button
              key={tile.uid}
              type="button"
              className={`spell-tile${wrong === tile.uid ? " is-wrong" : ""}`}
              style={{ "--delay": `${i * 0.035}s` } as React.CSSProperties}
              {...dragProps(tile.uid, { onTap: tryTile, onDrop: (uid, dropId) => { if (dropId === "spell-slot") tryTile(uid); } })}
              aria-label={tile.ch}
            >
              {tile.ch}
            </button>
          ))}
        </div>
        {placed.length === letters.length && <span className="spell-done"><IconSparkle size={24} /></span>}
      </div>
    </GameShell>
  );
};

export default SpellGame;
