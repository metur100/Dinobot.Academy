import React, { useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { StartOverlay, missionById, pickOne, rand, starsFor, tx, useFrame, useLater } from "./kit";

const GOOD = ["fish", "fish", "octopus", "crab", "turtle", "dolphin"];
const JUNK = ["shoe", "jellyfish"];
const GOAL = 8;
const LANES = [34, 48, 62, 76, 88];
const TIP = tx("Move the boat, tap the water to drop the hook", "Bewege das Boot, tippe aufs Wasser für die Angel", "Pomjeri čamac, dodirni vodu da spustiš udicu");

interface Swimmer { key: number; x: number; lane: number; v: number; id: string; junk: boolean }

/** Fishing: steer the boat, drop the hook, reel in sea friends. Old boots and jellyfish don't count. */
const FishingGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("fishing");
  const later = useLater();
  const [started, setStarted] = useState(false);
  const [, setFrame] = useState(0);
  const [caught, setCaught] = useState(0);
  const [bucket, setBucket] = useState<string[]>([]);
  const st = useRef({
    boat: 50, hookY: 25, state: "idle" as "idle" | "down" | "up", carry: null as Swimmer | null,
    swimmers: [] as Swimmer[], key: 1, spawn: 0, caught: 0, mistakes: 0, done: false,
  });
  const field = useRef<HTMLDivElement>(null);

  useFrame(started, (dt) => {
    const s = st.current;
    const pace = 1 + (level - 1) * 0.12;
    s.spawn -= dt;
    if (s.spawn <= 0 && s.swimmers.length < 6) {
      const junk = Math.random() < 0.22 + level * 0.02;
      const lane = Math.floor(Math.random() * LANES.length);
      const dir = Math.random() < 0.5 ? 1 : -1;
      s.swimmers.push({ key: s.key++, x: dir > 0 ? -10 : 110, lane, v: dir * rand(9, 15) * pace, id: junk ? pickOne(JUNK) : pickOne(GOOD), junk });
      s.spawn = rand(0.9, 1.6);
    }
    s.swimmers = s.swimmers.filter((f) => {
      f.x += f.v * dt;
      return f.x > -14 && f.x < 114;
    });

    if (s.state === "down") {
      s.hookY += 70 * dt;
      const hit = s.swimmers.find((f) => Math.abs(f.x - s.boat) < 7 && Math.abs(LANES[f.lane] - s.hookY) < 5);
      if (hit) {
        s.carry = hit;
        s.swimmers = s.swimmers.filter((f) => f !== hit);
        s.state = "up";
        sounds.play(hit.junk ? "bump" : "snap");
      } else if (s.hookY >= 94) s.state = "up";
    } else if (s.state === "up") {
      s.hookY -= 95 * dt;
      if (s.hookY <= 25) {
        s.hookY = 25;
        s.state = "idle";
        const got = s.carry;
        s.carry = null;
        if (got && !got.junk) {
          s.caught += 1;
          setCaught(s.caught);
          setBucket((b) => [...b, got.id]);
          sounds.play("success");
          sounds.say(`word.${got.id}`, lang);
          if (s.caught === 3) onComplete(1, { silent: true });
          if (s.caught === 6) onComplete(2, { silent: true });
          if (s.caught >= GOAL && !s.done) {
            s.done = true;
            later(() => onComplete(starsFor(s.mistakes, 1, 3)), 1200);
          }
        } else if (got) {
          s.mistakes += 1;
          sounds.play("soft");
        }
      }
    }
    setFrame((f) => f + 1);
  });

  const steer = (clientX: number) => {
    const r = field.current!.getBoundingClientRect();
    st.current.boat = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
  };
  const drop = () => {
    const s = st.current;
    if (s.state !== "idle" || s.done) return;
    s.state = "down";
    sounds.play("whoosh");
  };

  const s = st.current;
  return (
    <GameShell mission={mission} current={Math.min(GOAL, caught + 1)} total={GOAL} onBack={onBack} introKey="ins.fishing">
      <div className="kit-fish">
        <div className="kit-hud">
          <span className="kit-score"><Picto id="bucket" /> {caught} / {GOAL}</span>
          <span className="kit-fish-bucket">{bucket.slice(-6).map((id, i) => <Picto key={i} id={id} />)}</span>
        </div>
        <div
          ref={field}
          className="kit-fish-sea"
          onPointerDown={(e) => {
            if (!started || (e.target as HTMLElement).closest(".kit-start")) return;
            const r = e.currentTarget.getBoundingClientRect();
            const y = ((e.clientY - r.top) / r.height) * 100;
            // Touching the sky moves the boat; touching the water drops the hook there.
            steer(e.clientX);
            if (y > 24) drop();
          }}
          onPointerMove={(e) => { if (e.buttons && st.current.state === "idle") steer(e.clientX); }}
        >
          <span className="kit-fish-waves" aria-hidden="true" />
          <span className="kit-fish-boat" style={{ left: `${s.boat}%` }}><Picto id="boat" /></span>
          <span className="kit-fish-line" style={{ left: `${s.boat}%`, height: `${s.hookY - 20}%` }} />
          <span className="kit-fish-hook" style={{ left: `${s.boat}%`, top: `${s.hookY}%` }}>
            {s.carry ? <span className="kit-fish-carry"><Picto id={s.carry.id} /></span> : <i />}
          </span>
          {s.swimmers.map((f) => (
            <span key={f.key} className={`kit-swimmer${f.v > 0 ? " is-right" : ""}`} style={{ left: `${f.x}%`, top: `${LANES[f.lane]}%` }}>
              <Picto id={f.id} />
            </span>
          ))}
          {!started && (
            <StartOverlay
              lang={lang}
              tip={TIP[lang]}
              legend={<><span className="kit-legend-good"><Picto id="fish" /></span><span className="kit-legend-bad"><Picto id="shoe" /></span></>}
              onStart={() => setStarted(true)}
            />
          )}
        </div>
      </div>
    </GameShell>
  );
};

export default FishingGame;
