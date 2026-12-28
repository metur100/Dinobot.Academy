import React, { useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { Hearts, OverOverlay, StartOverlay, missionById, pickOne, rand, tx, useFrame, useLater } from "./kit";

const FRUIT = ["apple", "banana", "pear", "strawberry", "cherries", "peach", "grapes", "tangerine", "watermelon", "lemon"];
const BAD = "cactus";
const GOAL = 15;
const TIP = tx("Move the basket. Catch fruit, dodge the cactus!", "Bewege den Korb. Fang Obst, weich dem Kaktus aus!", "Pomjeraj korpu. Hvataj voće, izbjegni kaktus!");
const LOST = tx("Ouch, the cactus! Try again?", "Autsch, der Kaktus! Nochmal?", "Joj, kaktus! Hoćeš opet?");

interface Drop { key: number; x: number; y: number; v: number; id: string; bad: boolean; spin: number }

/** Fruit catch: drag the basket left and right, catch falling fruit, avoid the prickly cactus. */
const FruitCatchGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("fruitCatch");
  const later = useLater();
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [drops, setDrops] = useState<Drop[]>([]);
  const [basket, setBasket] = useState(50);
  const [hurt, setHurt] = useState(0);
  const [catchFx, setCatchFx] = useState(0);
  const st = useRef({ basket: 50, drops: [] as Drop[], spawn: 0.4, score: 0, hearts: 3, key: 1, safe: 0 });
  const field = useRef<HTMLDivElement>(null);

  const reset = () => {
    st.current = { basket: 50, drops: [], spawn: 0.4, score: 0, hearts: 3, key: 1, safe: 0 };
    setDrops([]); setScore(0); setHearts(3); setBasket(50); setOver(false); setWon(false); setStarted(true);
  };

  useFrame(started && !over && !won, (dt) => {
    const s = st.current;
    const pace = 1 + (level - 1) * 0.12 + s.score * 0.025;
    s.spawn -= dt;
    s.safe = Math.max(0, s.safe - dt);
    if (s.spawn <= 0) {
      const bad = s.score > 1 && Math.random() < 0.24 + level * 0.03;
      s.drops.push({ key: s.key++, x: rand(8, 92), y: -8, v: rand(24, 32) * pace, id: bad ? BAD : pickOne(FRUIT), bad, spin: rand(-40, 40) });
      s.spawn = rand(0.75, 1.15) / pace;
    }
    const keep: Drop[] = [];
    for (const d of s.drops) {
      d.y += d.v * dt;
      // The basket mouth sits at about 84% height and is ~18% wide.
      if (d.y > 80 && d.y < 90 && Math.abs(d.x - s.basket) < 11) {
        if (d.bad) {
          if (s.safe <= 0) {
            s.hearts -= 1;
            s.safe = 1.2;
            setHearts(s.hearts);
            setHurt((h) => h + 1);
            sounds.play("bump");
            if (s.hearts <= 0) { setOver(true); sounds.play("soft"); }
          }
        } else {
          s.score += 1;
          setScore(s.score);
          setCatchFx((k) => k + 1);
          sounds.play("pop");
          if (s.score === 5) onComplete(1, { silent: true });
          if (s.score === 10) onComplete(2, { silent: true });
          if (s.score >= GOAL) {
            setWon(true);
            sounds.play("success");
            later(() => onComplete(s.hearts >= 3 ? 3 : s.hearts === 2 ? 2 : 1), 1100);
          }
        }
        continue;
      }
      if (d.y < 108) keep.push(d);
    }
    s.drops = keep;
    setDrops([...keep]);
  });

  const move = (clientX: number) => {
    const r = field.current!.getBoundingClientRect();
    const x = Math.max(9, Math.min(91, ((clientX - r.left) / r.width) * 100));
    st.current.basket = x;
    setBasket(x);
  };

  return (
    <GameShell mission={mission} current={Math.min(GOAL, score + 1)} total={GOAL} onBack={onBack} introKey="ins.fruit">
      <div className="kit-fruit">
        <div className="kit-hud">
          <Hearts left={hearts} />
          <span className="kit-score"><Picto id="basket" /> {score} / {GOAL}</span>
        </div>
        <div
          ref={field}
          className="kit-fruit-field"
          onPointerDown={(e) => {
            // Buttons on the overlays keep their own clicks.
            if ((e.target as HTMLElement).closest(".kit-start, .hop-over")) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            move(e.clientX);
          }}
          onPointerMove={(e) => { if (e.buttons || e.pointerType === "touch") move(e.clientX); }}
        >
          {drops.map((d) => (
            <span key={d.key} className={`kit-drop${d.bad ? " is-bad" : ""}`} style={{ left: `${d.x}%`, top: `${d.y}%`, transform: `translate(-50%, -50%) rotate(${d.spin}deg)` }}>
              <Picto id={d.id} />
            </span>
          ))}
          <span key={hurt} className={`kit-basket${hurt ? " is-hurt" : ""}`} style={{ left: `${basket}%` }}>
            <span key={catchFx} className={catchFx ? "kit-basket-bounce" : ""}><Picto id="basket" /></span>
          </span>
          {!started && (
            <StartOverlay
              lang={lang}
              tip={TIP[lang]}
              legend={<><span className="kit-legend-good"><Picto id="apple" /></span><span className="kit-legend-bad"><Picto id={BAD} /></span></>}
              onStart={reset}
            />
          )}
          {over && <OverOverlay lang={lang} text={LOST[lang]} score={score} onRetry={reset} />}
        </div>
      </div>
    </GameShell>
  );
};

export default FruitCatchGame;
