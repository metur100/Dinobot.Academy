import React, { useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { IconStar } from "../components/Icons";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { Hearts, OverOverlay, StartOverlay, missionById, pickOne, rand, tx, useFrame, useLater } from "./kit";

const OBSTACLES = ["cactus", "snail", "hedgehog", "bucket"];
const RUN_LENGTH = 14;
const GRAVITY = 260;
const JUMP = 118;
const HERO_X = 18;
const TIP = tx("Tap to jump over the obstacles. Catch the stars!", "Tippe zum Springen über Hindernisse. Fang die Sterne!", "Dodirni da preskočiš prepreke. Hvataj zvijezde!");
const LOST = tx("Oops! Dino needs a rest. Try again?", "Hoppla! Dino braucht Pause. Nochmal?", "Ups! Dino se umorio. Hoćeš opet?");

interface Thing { key: number; x: number; kind: "block" | "star"; id: string; y: number; taken?: boolean; passed?: boolean }

/** Jump & run: a little dino runs to the flag. Tap to jump obstacles and grab stars. Three hearts. */
const RunnerGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("runner");
  const later = useLater();
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const [, setFrame] = useState(0);
  const fresh = () => ({ y: 0, vy: 0, things: [] as Thing[], key: 1, spawn: 1, made: 0, passed: 0, stars: 0, hearts: 3, safe: 0, scroll: 0, flag: -1 });
  const st = useRef(fresh());

  const reset = () => { st.current = fresh(); setOver(false); setWon(false); setStarted(true); };

  useFrame(started && !over && !won, (dt) => {
    const s = st.current;
    const speed = (34 + (level - 1) * 4 + s.passed * 0.8);
    s.scroll += speed * dt;
    s.safe = Math.max(0, s.safe - dt);
    // Hero physics (y is height above the ground in % of the field).
    s.vy -= GRAVITY * dt;
    s.y = Math.max(0, s.y + s.vy * dt);
    if (s.y === 0 && s.vy < 0) s.vy = 0;

    s.spawn -= dt;
    if (s.spawn <= 0 && s.made < RUN_LENGTH) {
      s.things.push({ key: s.key++, x: 110, kind: "block", id: pickOne(OBSTACLES), y: 0 });
      s.made += 1;
      if (Math.random() < 0.7) s.things.push({ key: s.key++, x: 110 + rand(-2, 2), kind: "star", id: "star", y: rand(24, 36) });
      s.spawn = rand(1.25, 1.9) * (34 / speed) * 1.4;
    }
    if (s.made >= RUN_LENGTH && s.flag < 0 && !s.things.some((t) => t.kind === "block")) s.flag = 112;
    if (s.flag >= 0) {
      s.flag -= speed * dt;
      if (s.flag <= HERO_X + 4) {
        setWon(true);
        sounds.play("finish");
        later(() => onComplete(s.hearts >= 3 ? 3 : s.hearts === 2 ? 2 : 1), 1300);
      }
    }

    for (const t of s.things) {
      t.x -= speed * dt;
      const near = Math.abs(t.x - HERO_X) < 6;
      if (t.kind === "block" && near && s.y < 14 && s.safe <= 0 && !t.passed) {
        t.passed = true;
        s.hearts -= 1;
        s.safe = 1.3;
        sounds.play("bump");
        if (s.hearts <= 0) { setOver(true); sounds.play("soft"); }
      }
      if (t.kind === "block" && t.x < HERO_X - 6 && !t.passed) { t.passed = true; s.passed += 1; }
      if (t.kind === "star" && !t.taken && near && Math.abs(s.y + 8 - t.y) < 12) {
        t.taken = true;
        s.stars += 1;
        sounds.play("star");
      }
    }
    s.things = s.things.filter((t) => t.x > -12 && !(t.kind === "star" && t.taken));
    setFrame((f) => f + 1);
  });

  const jump = () => {
    const s = st.current;
    if (!started || over || won) return;
    if (s.y < 2) { s.vy = JUMP; sounds.play("lift"); }
  };

  const s = st.current;
  const progress = Math.min(1, s.passed / RUN_LENGTH);
  return (
    <GameShell mission={mission} current={Math.min(RUN_LENGTH, s.passed + 1)} total={RUN_LENGTH} onBack={onBack} introKey="ins.runner">
      <div className="kit-run">
        <div className="kit-hud">
          <Hearts left={s.hearts} />
          <span className="kit-run-track"><i style={{ width: `${progress * 100}%` }} /><b><Picto token="i:trophy" /></b></span>
          <span className="kit-score"><IconStar size={22} /> {s.stars}</span>
        </div>
        <div className="kit-run-field" onPointerDown={jump}>
          <span className="kit-run-hills" style={{ backgroundPositionX: `${-s.scroll * 2}px` }} aria-hidden="true" />
          <span className="kit-run-ground" style={{ backgroundPositionX: `${-s.scroll * 6}px` }} aria-hidden="true" />
          {s.things.map((t) => (
            <span key={t.key} className={`kit-run-thing is-${t.kind}`} style={{ left: `${t.x}%`, bottom: `calc(18% + ${t.y}%)` }}>
              {t.kind === "star" ? <IconStar size={40} /> : <Picto id={t.id} />}
            </span>
          ))}
          {s.flag >= 0 && <span className="kit-run-flag" style={{ left: `${s.flag}%` }}><Picto token="i:trophy" /></span>}
          <span className={`kit-run-hero${s.safe > 0 ? " is-hurt" : ""}${s.y > 1 ? " is-air" : ""}`} style={{ left: `${HERO_X}%`, bottom: `calc(18% + ${s.y}%)` }}>
            <Picto id="dinosaur" />
          </span>
          {!started && (
            <StartOverlay
              lang={lang}
              tip={TIP[lang]}
              legend={<><span className="kit-legend-good"><IconStar size={40} /></span><span className="kit-legend-bad"><Picto id="cactus" /></span></>}
              onStart={reset}
            />
          )}
          {over && <OverOverlay lang={lang} text={LOST[lang]} score={s.stars} onRetry={reset} />}
        </div>
      </div>
    </GameShell>
  );
};

export default RunnerGame;
