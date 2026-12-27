import React, { useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";
import { missionById, rand, tx, useLater } from "./kit";

const PETS = ["dog", "pig", "cat", "horse", "rabbit", "bear"];
const ROUNDS = 3;
const STEP_TIP = {
  soap: tx("Scrub the mud away with the soap", "Schrubb den Schlamm mit der Seife weg", "Sapunom ostruži blato"),
  shower: tx("Now rinse off the bubbles", "Jetzt die Seifenblasen abspülen", "Sad isperi pjenu"),
};

const CLEAN = tx("Sparkling clean!", "Blitzsauber!", "Čisto kao suza!");

interface Spot { key: number; x: number; y: number; dirt: number; size: number }
interface Foam { key: number; x: number; y: number; s: number }

/** Bath time: scrub the muddy pet with soap, then rinse the foam with the shower. */
const BathTimeGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang } = useLang();
  const mission = missionById("bathTime");
  const later = useLater();
  const pets = useMemo(() => shuffle(PETS).slice(0, ROUNDS), []);
  const makeSpots = () => Array.from({ length: 6 }, (_, k) => ({ key: k, x: rand(32, 68), y: rand(34, 66), dirt: 1, size: rand(12, 17) }));
  const [round, setRound] = useState(0);
  const [step, setStep] = useState<"soap" | "shower" | "clean">("soap");
  const [spots, setSpots] = useState<Spot[]>(makeSpots);
  const [foam, setFoam] = useState<Foam[]>([]);
  const [tool, setTool] = useState<{ x: number; y: number } | null>(null);
  const foamKey = useRef(1);
  const lastFx = useRef(0);
  const tub = useRef<HTMLDivElement>(null);

  const work = (clientX: number, clientY: number) => {
    const r = tub.current!.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 100;
    const y = ((clientY - r.top) / r.height) * 100;
    setTool({ x, y });
    const now = performance.now();
    if (step === "soap") {
      let changed = false;
      const next = spots.map((s) => {
        if (s.dirt > 0 && Math.hypot(s.x - x, s.y - y) < s.size) { changed = true; return { ...s, dirt: Math.max(0, s.dirt - 0.08) }; }
        return s;
      });
      if (changed) {
        setSpots(next);
        if (foam.length < 60) setFoam((f) => [...f, { key: foamKey.current++, x: x + rand(-6, 6), y: y + rand(-6, 6), s: rand(0.6, 1.3) }]);
        if (now - lastFx.current > 180) { sounds.play("paint"); lastFx.current = now; }
        if (next.every((s) => s.dirt <= 0)) { setStep("shower"); sounds.play("sparkle"); }
      }
    } else if (step === "shower") {
      const left = foam.filter((f) => Math.hypot(f.x - x, f.y - y) > 12);
      if (left.length !== foam.length) {
        setFoam(left);
        if (now - lastFx.current > 160) { sounds.play("whoosh"); lastFx.current = now; }
        if (left.length === 0) finish();
      }
    }
  };

  const finish = () => {
    setStep("clean");
    setTool(null);
    sounds.play("success");
    later(() => sounds.say(`word.${pets[round]}`, lang), 400);
    const n = round + 1;
    if (n >= pets.length) later(() => onComplete(3), 1800);
    else {
      onComplete(n, { silent: true });
      later(() => { setRound(n); setSpots(makeSpots()); setFoam([]); setStep("soap"); }, 2000);
    }
  };

  return (
    <GameShell mission={mission} current={round + 1} total={pets.length} onBack={onBack} introKey="ins.bath">
      <div className="kit-bath">
        <p className="bb-maze-tip">{(step === "clean" ? CLEAN : STEP_TIP[step])[lang]}</p>
        <div
          ref={tub}
          className={`kit-bath-tub is-${step}`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); work(e.clientX, e.clientY); }}
          onPointerMove={(e) => { if (e.buttons || e.pointerType === "touch") work(e.clientX, e.clientY); }}
          onPointerUp={() => setTool(null)}
        >
          <span className={`kit-bath-pet${step === "clean" ? " is-clean" : ""}`}><Picto id={pets[round]} /></span>
          {spots.map((s) => s.dirt > 0 && (
            <i key={`${round}-${s.key}`} className="kit-bath-mud" style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.size * 1.3}%`, opacity: s.dirt }} />
          ))}
          {foam.map((f) => <i key={f.key} className="kit-bath-foam" style={{ left: `${f.x}%`, top: `${f.y}%`, transform: `translate(-50%, -50%) scale(${f.s})` }} />)}
          {step === "clean" && <span className="kit-bath-shine" aria-hidden="true" />}
          {tool && step !== "clean" && (
            <span className="kit-bath-tool" style={{ left: `${tool.x}%`, top: `${tool.y}%` }}>
              <Picto id={step === "soap" ? "soap" : "shower"} />
              {step === "shower" && <i className="kit-bath-water" />}
            </span>
          )}
          <span className="kit-bath-water-line" aria-hidden="true" />
        </div>
        <div className="kit-bath-steps">
          <span className={`kit-bath-step${step === "soap" ? " is-now" : " is-done"}`}><Picto id="soap" /></span>
          <span className={`kit-bath-step${step === "shower" ? " is-now" : step === "clean" ? " is-done" : ""}`}><Picto id="shower" /></span>
          <span className={`kit-bath-step${step === "clean" ? " is-now" : ""}`}><Picto id="sparkles" /></span>
        </div>
      </div>
    </GameShell>
  );
};

export default BathTimeGame;
