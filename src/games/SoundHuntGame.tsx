import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { IconCheck } from "../components/Icons";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang, vocabulary } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { CUE_PICTURE, SPEECH_SOUNDS, findSound, hasSound } from "../data/speech";
import { shuffle } from "../utils/shuffle";

const ROUNDS = 5;
const TARGETS = 3;
const FIELD = 6;

/** Sound hunt: tap every picture whose word has the sound. Each tap says the word. */
const SoundHuntGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const cfg = mission.config as { sound: string; field?: number };
  const fieldSize = cfg.field ?? FIELD;
  const targetCount = fieldSize > FIELD ? TARGETS + 1 : TARGETS;
  const sound = findSound(lang, cfg.sound);
  const rounds = useMemo(() => {
    if (!sound) return [];
    const pool = Array.from(new Set(SPEECH_SOUNDS[lang].flatMap((s) => s.words)));
    // Vowels are in almost every word, so for them the hunt is about the first sound.
    const startRe = new RegExp(`^(?:${sound.match})`);
    const starts = (w: string) => startRe.test((vocabulary[w]?.[lang] ?? w).toLowerCase());
    const byStart = !!sound.vowel && sound.words.filter(starts).length >= 4;
    const hits = byStart ? sound.words.filter(starts) : sound.words;
    const others = pool.filter((w) => (byStart ? !starts(w) : !hasSound(lang, sound, w)));
    let targets = shuffle([...hits]);
    return Array.from({ length: ROUNDS }, (_, r) => {
      if (targets.length < targetCount) targets = shuffle([...hits]);
      const picked = targets.splice(0, targetCount);
      const misses = shuffle(others).slice(0, fieldSize - targetCount);
      void r;
      return shuffle([...picked.map((id) => ({ id, hit: true })), ...misses.map((id) => ({ id, hit: false }))]);
    });
  }, [sound, lang, fieldSize, targetCount]);
  const [index, setIndex] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { setFound([]); }, [index]);

  if (!sound || !rounds[index]) return null;
  const field = rounds[index];
  const left = field.filter((f) => f.hit && !found.includes(f.id)).length;

  const tap = (item: { id: string; hit: boolean }) => {
    if (found.includes(item.id)) return;
    sounds.say(`word.${item.id}`, lang);
    if (!item.hit) {
      sounds.play("soft");
      setWrong(item.id);
      setMistakes((m) => m + 1);
      later(() => setWrong(null), 520);
      return;
    }
    sounds.play("success");
    const nextFound = [...found, item.id];
    setFound(nextFound);
    if (field.filter((f) => f.hit).every((f) => nextFound.includes(f.id))) {
      sounds.play("sparkle");
      const n = index + 1;
      later(() => {
        if (n >= rounds.length) onComplete(mistakes <= 2 ? 3 : mistakes <= 6 ? 2 : 1);
        else setIndex(n);
      }, 1100);
    }
  };

  return (
    <GameShell mission={mission} current={index + 1} total={rounds.length} onBack={onBack} introKey="ins.hunt">
      <div className="bb-hunt" style={{ "--accent": sound.color } as React.CSSProperties}>
        <button type="button" className="bb-hunt-head" onClick={() => { sounds.play("tap"); sounds.say(`snd.${lang}.${sound.id}`, lang); }}>
          <span className="bb-say-sound">{sound.label}</span>
          <span className="bb-hunt-cue"><Picto token={CUE_PICTURE[sound.cue] ?? sound.cue} /></span>
          <span className="bb-hunt-copy">
            <b>{a.game.findAll} {sound.label}</b>
            <span className="bb-hunt-left">{Array.from({ length: targetCount }, (_, i) => <i key={i} className={i < targetCount - left ? "is-on" : ""} />)}</span>
          </span>
        </button>
        <div className="bb-hunt-grid" key={index}>
          {field.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`bb-hunt-item${found.includes(item.id) ? " is-found" : ""}${wrong === item.id ? " is-wrong" : ""}`}
              style={{ "--i": i } as React.CSSProperties}
              onClick={() => tap(item)}
              aria-label={vocabulary[item.id]?.[lang] ?? item.id}
            >
              <Picto id={item.id} />
              {found.includes(item.id) && <span className="quiz-check"><IconCheck size={22} /></span>}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default SoundHuntGame;
