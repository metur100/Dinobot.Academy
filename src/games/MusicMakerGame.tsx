import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { missionById, starsFor, tx, useLater, type Tx } from "./kit";

const BARS = ["#E46F6F", "#F08A5D", "#E2A33E", "#8CB25A", "#4FA7B5", "#6EA5CF", "#9A88CB", "#C98BD0"];
const NAMES = ["C", "D", "E", "F", "G", "A", "H", "C"];
const noteName = (i: number, lang: string) => (i === 6 && lang === "en" ? "B" : NAMES[i]);

/** Traditional, public-domain tunes on the C-major xylophone (0 = C … 7 = high C). */
const SONGS: { title: Tx; notes: number[]; level: number }[] = [
  { title: tx("Brother John", "Bruder Jakob", "Bratec Martin"), notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4], level: 1 },
  { title: tx("Hot Cross Buns", "Heiße Brötchen", "Vruće kiflice"), notes: [2, 1, 0, 2, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 1, 0], level: 1 },
  { title: tx("Mary's Little Lamb", "Marys Lämmchen", "Marijino janje"), notes: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, 0], level: 2 },
  { title: tx("Twinkle, Twinkle", "Funkel, funkel, kleiner Stern", "Sjaj, sjaj, zvjezdice"), notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0], level: 3 },
  { title: tx("Ode to Joy", "Ode an die Freude", "Oda radosti"), notes: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1, 2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 1, 0, 0], level: 2 },
];
const PER_PLAY = 3;
const TIP = tx("Tap the glowing bar", "Tippe auf den leuchtenden Stab", "Dodirni pločicu koja svijetli");
const FREE = tx("Free play", "Frei spielen", "Slobodno sviranje");
const FREE_TIP = tx("Play anything you like", "Spiel, was dir gefällt", "Sviraj šta god želiš");
const LISTEN = tx("Listen to your song!", "Hör dir dein Lied an!", "Poslušaj svoju pjesmu!");

/** Music maker: a rainbow xylophone. Follow the glowing bar to play a tune, then hear it back. */
const MusicMakerGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("musicMaker");
  const later = useLater();
  const songs = useMemo(() => {
    const fit = SONGS.filter((s) => s.level <= level + 1);
    return [...fit].sort(() => Math.random() - 0.5).slice(0, PER_PLAY).sort((a, b) => a.notes.length - b.notes.length);
  }, [level]);
  const [song, setSong] = useState(0);
  const [pos, setPos] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [playback, setPlayback] = useState(false);
  const [free, setFree] = useState(false);
  const mistakes = useRef(0);
  const cur = songs[song];
  const want = cur.notes[pos];

  useEffect(() => { setPos(0); }, [song]);

  const flash = (i: number) => {
    setLit(i);
    later(() => setLit((l) => (l === i ? null : l)), 220);
  };

  const hit = (i: number) => {
    if (playback) return;
    sounds.note(i);
    flash(i);
    if (free) return;
    if (i !== want) { mistakes.current += 1; return; }
    const n = pos + 1;
    setPos(n);
    if (n < cur.notes.length) return;
    // Song done: play the whole tune back with the bars lighting up.
    setPlayback(true);
    later(() => {
      cur.notes.forEach((note, k) => later(() => { sounds.note(note); flash(note); }, k * 330));
      later(() => {
        setPlayback(false);
        sounds.play("success");
        const s = song + 1;
        if (s >= songs.length) later(() => onComplete(starsFor(mistakes.current, 4, 10)), 700);
        else { onComplete(s, { silent: true }); setSong(s); }
      }, cur.notes.length * 330 + 500);
    }, 600);
  };

  return (
    <GameShell mission={mission} current={song + 1} total={songs.length} onBack={onBack} introKey="ins.music">
      <div className="kit-music">
        <div className="kit-music-head">
          <span className="kit-music-title"><Picto id="guitar" /> {free ? FREE[lang] : cur.title[lang]}</span>
          <button type="button" className={`kit-chip${free ? " is-on" : ""}`} onClick={() => { sounds.play("tap"); setFree((f) => !f); }}>{FREE[lang]}</button>
        </div>
        {!free && (
          <div className="kit-music-notes" aria-hidden="true">
            {cur.notes.map((n, k) => (
              <i key={k} className={k < pos ? "is-done" : k === pos ? "is-now" : ""} style={{ background: k <= pos ? BARS[n] : undefined }} />
            ))}
          </div>
        )}
        <p className="bb-maze-tip">{playback ? LISTEN[lang] : free ? FREE_TIP[lang] : TIP[lang]}</p>
        <div className="kit-xylo">
          {BARS.map((c, i) => (
            <button
              key={i}
              type="button"
              className={`kit-xylo-bar${lit === i ? " is-lit" : ""}${!free && !playback && want === i ? " is-next" : ""}`}
              style={{ "--bar": c, "--w": `${100 - i * 6}%` } as React.CSSProperties}
              onPointerDown={() => hit(i)}
              aria-label={noteName(i, lang)}
            >
              <span>{noteName(i, lang)}</span>
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default MusicMakerGame;
