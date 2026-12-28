import React, { useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { alphabet, type SpeechSound } from "../data/speech";
import { shuffle } from "../utils/shuffle";
import { StartOverlay, missionById, pickOne, rand, starsFor, tx, useFrame, useLater } from "./kit";

const PER_LETTER = 4;
const LETTERS = 3;
const HUES = ["#F08A5D", "#6EA5CF", "#5FAE8C", "#C98BD0", "#E2A33E", "#E46F6F", "#4FA7B5"];
const TIP = tx("Pop only the balloons with this letter", "Lass nur die Ballons mit diesem Buchstaben platzen", "Pucaj samo balone s ovim slovom");

interface Balloon { key: number; x: number; y: number; speed: number; label: string; hit: boolean; hue: string; state: "fly" | "pop" | "wrong" }

/** Letter balloons float up; pop the ones that show the letter you hear. */
const LetterPopGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("letterPop");
  const later = useLater();
  const letters = useMemo(() => shuffle(alphabet(lang)).slice(0, LETTERS), [lang]);
  const all = useMemo(() => alphabet(lang), [lang]);
  const show = (s: SpeechSound) => (s.label.length > 1 ? s.label : s.label.toUpperCase());

  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [got, setGot] = useState(0);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const list = useRef<Balloon[]>([]);
  const spawnIn = useRef(0.3);
  const nextKey = useRef(1);
  const mistakes = useRef(0);
  const gotRef = useRef(0);
  const busy = useRef(false);
  const target = letters[index];
  const speedUp = 1 + (level - 1) * 0.15;

  useFrame(started && !busy.current, (dt) => {
    spawnIn.current -= dt;
    let next = list.current
      .map((b) => (b.state === "fly" ? { ...b, y: b.y + b.speed * dt } : b))
      .filter((b) => b.y < 118);
    if (spawnIn.current <= 0 && next.filter((b) => b.state === "fly").length < 5) {
      const hit = Math.random() < 0.45;
      const other = pickOne(all.filter((s) => s.id !== target.id));
      // Keep balloons apart so fingers never hit two at once.
      const used = next.filter((b) => b.y < 30).map((b) => b.x);
      let x = rand(12, 88);
      for (let i = 0; i < 6 && used.some((u) => Math.abs(u - x) < 18); i++) x = rand(12, 88);
      next = [...next, { key: nextKey.current++, x, y: -12, speed: rand(13, 18) * speedUp, label: show(hit ? target : other), hit, hue: pickOne(HUES), state: "fly" }];
      spawnIn.current = rand(0.8, 1.3) / speedUp;
    }
    list.current = next;
    setBalloons(next);
  });

  const tap = (b: Balloon) => {
    if (b.state !== "fly" || busy.current) return;
    if (!b.hit) {
      mistakes.current += 1;
      sounds.play("soft");
      list.current = list.current.map((x) => (x.key === b.key ? { ...x, state: "wrong" } : x));
      setBalloons(list.current);
      later(() => { list.current = list.current.map((x) => (x.key === b.key ? { ...x, state: "fly" } : x)); }, 450);
      return;
    }
    sounds.play("pop");
    list.current = list.current.map((x) => (x.key === b.key ? { ...x, state: "pop", y: 200 } : x));
    setBalloons(list.current);
    gotRef.current += 1;
    setGot(gotRef.current);
    if (gotRef.current >= PER_LETTER) {
      busy.current = true;
      sounds.play("success");
      const n = index + 1;
      if (n >= LETTERS) later(() => onComplete(starsFor(mistakes.current, 2, 6)), 900);
      else {
        onComplete(n, { silent: true });
        later(() => {
          list.current = [];
          setBalloons([]);
          gotRef.current = 0;
          setGot(0);
          setIndex(n);
          sounds.say(`snd.${lang}.${letters[n].id}`, lang);
          busy.current = false;
        }, 1100);
      }
    }
  };

  return (
    <GameShell mission={mission} current={index + 1} total={LETTERS} onBack={onBack} introKey="ins.letterpop">
      <div className="kit-lpop">
        <button type="button" className="bb-hunt-head kit-lpop-head" onClick={() => { sounds.play("tap"); sounds.say(`snd.${lang}.${target.id}`, lang); }}>
          <span className="bb-say-sound">{show(target)}</span>
          <span className="bb-hunt-cue"><Picto id={target.words[0]} /></span>
          <span className="bb-hunt-copy">
            <b>{TIP[lang]}</b>
            <span className="bb-catch-meter"><i style={{ width: `${(got / PER_LETTER) * 100}%` }} /></span>
          </span>
        </button>
        <div className="kit-lpop-sky">
          {balloons.map((b) => (
            <button
              key={b.key}
              type="button"
              className={`kit-balloon is-${b.state}`}
              style={{ left: `${b.x}%`, bottom: `${b.y}%`, "--hue": b.hue } as React.CSSProperties}
              onPointerDown={() => tap(b)}
            >
              <span>{b.label}</span>
            </button>
          ))}
          {!started && <StartOverlay lang={lang} tip={TIP[lang]} onStart={() => { setStarted(true); sounds.say(`snd.${lang}.${target.id}`, lang); }} />}
        </div>
      </div>
    </GameShell>
  );
};

export default LetterPopGame;
