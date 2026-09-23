import React, { useEffect, useMemo, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { Burst, Confetti } from "../components/Effects";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { shuffle } from "../utils/shuffle";
import { useViewport } from "../utils/viewport";
import type { GameProps } from "../App";

type Op = "+" | "-" | "mix";
const PLANETS: { icon: string; de: string; bs: string; op: Op; max: number; item: string; bg: string }[] = [
  { icon: "🌙", de: "Mond", bs: "Mjesec", op: "+", max: 5, item: "⭐", bg: "radial-gradient(circle at 30% 20%, #1e3a8a, #0f172a 70%)" },
  { icon: "🔴", de: "Mars", bs: "Mars", op: "+", max: 10, item: "🪨", bg: "radial-gradient(circle at 70% 20%, #7c2d12, #1c1917 70%)" },
  { icon: "🪐", de: "Saturn", bs: "Saturn", op: "-", max: 6, item: "🍪", bg: "radial-gradient(circle at 30% 30%, #6d28d9, #1e1b4b 70%)" },
  { icon: "✨", de: "Sternenland", bs: "Zemlja zvijezda", op: "mix", max: 10, item: "💎", bg: "radial-gradient(circle at 50% 10%, #be185d, #1e1b4b 70%)" },
];
const PER_PLANET = 6;
const MILESTONES: Record<number, number> = { 1: 1, 2: 2, 3: 3 }; // planet index -> stars

type Task = { a: number; b: number; op: "+" | "-"; answer: number; choices: number[] };
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

const makeTasks = (p: number): Task[] => {
  const pl = PLANETS[p];
  const out: Task[] = [];
  const seen = new Set<string>();
  while (out.length < PER_PLANET) {
    const op: "+" | "-" = pl.op === "mix" ? (Math.random() < 0.5 ? "+" : "-") : pl.op;
    let a: number, b: number;
    if (op === "+") {
      a = rand(1, pl.max - 1);
      b = rand(1, pl.max - a);
    } else {
      a = rand(2, pl.op === "mix" ? 8 : pl.max);
      b = rand(1, a - 1);
    }
    const key = `${a}${op}${b}`;
    if (seen.has(key) && seen.size < 12) continue;
    seen.add(key);
    const answer = op === "+" ? a + b : a - b;
    const wrong = shuffle([answer - 2, answer - 1, answer + 1, answer + 2].filter((n) => n >= 0 && n <= 10 && n !== answer)).slice(0, 2);
    out.push({ a, b, op, answer, choices: shuffle([answer, ...wrong]) });
  }
  return out;
};

const NUM_WORDS = {
  de: ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn"],
  bs: ["nula", "jedan", "dva", "tri", "četiri", "pet", "šest", "sedam", "osam", "devet", "deset"],
};

const MathRocketGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();
  const vp = useViewport();

  const [planet, setPlanet] = useState(0);
  const tasks = useMemo(() => makeTasks(planet), [planet]);
  const [ti, setTi] = useState(0);
  const [fuel, setFuel] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongN, setWrongN] = useState<number | null>(null);
  const [helpIdx, setHelpIdx] = useState(-1); // counting helper: highlights objects one by one
  const [phase, setPhase] = useState<"play" | "countdown" | "launch" | "arrive" | "finished">("play");
  const [count, setCount] = useState(3);
  const [confetti, setConfetti] = useState(0);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [earned, setEarned] = useState(0);

  const pl = PLANETS[planet];
  const task = tasks[ti];
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const opWord = (op: "+" | "-") => (op === "+" ? "plus" : "minus");
  const ask = () => {
    if (!task) return;
    sounds.speak(lang === "de" ? `Wie viel ist ${task.a} ${opWord(task.op)} ${task.b}?` : `Koliko je ${task.a} ${opWord(task.op)} ${task.b}?`, lang);
  };

  useEffect(() => {
    if (phase === "play") later(ask, ti === 0 ? 900 : 400);
    if (phase === "play" && ti === 0)
      sounds.speak(lang === "de" ? `Flug zum ${pl.de}! Hilf mir rechnen, dann bekommt die Rakete Treibstoff.` : `Let na ${pl.bs}! Pomozi mi računati da raketa dobije gorivo.`, lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ti, planet, phase]);

  // counting helper after a wrong answer: count the result objects aloud
  const startHelp = () => {
    const total = task.op === "+" ? task.a + task.b : task.a;
    const countTo = task.op === "+" ? total : task.a - task.b;
    sounds.speak(lang === "de" ? "Zähl mal mit!" : "Brojimo zajedno!", lang);
    for (let i = 0; i < countTo; i++) {
      later(() => {
        setHelpIdx(i);
        sounds.note(i);
        sounds.speak(NUM_WORDS[lang][i + 1], lang);
      }, 1200 + i * 800);
    }
    later(() => setHelpIdx(-1), 1200 + countTo * 800 + 1200);
  };

  const pick = (n: number, el: HTMLElement) => {
    if (solved || phase !== "play" || helpIdx >= 0) return;
    if (n !== task.answer) {
      setWrongN(n);
      sounds.play("error");
      later(() => setWrongN(null), 500);
      startHelp();
      return;
    }
    setSolved(true);
    const r = el.getBoundingClientRect();
    const id = nextId.current++;
    setBursts((b) => [...b, { id, x: r.left + r.width / 2, y: r.top + r.height / 2 }]);
    later(() => setBursts((b) => b.filter((x) => x.id !== id)), 800);
    sounds.play("success");
    later(() => sounds.play("fuel"), 300);
    setFuel((f) => f + 1);
    sounds.speak(lang === "de" ? `${task.a} ${opWord(task.op)} ${task.b} ist ${task.answer}!` : `${task.a} ${opWord(task.op)} ${task.b} je ${task.answer}!`, lang);
    later(() => {
      setSolved(false);
      if (ti + 1 < tasks.length) setTi(ti + 1);
      else launch();
    }, 2300);
  };

  // ---------------- 3-2-1 launch ----------------
  const launch = () => {
    setPhase("countdown");
    [3, 2, 1].forEach((n, i) =>
      later(() => {
        setCount(n);
        sounds.play("countdown");
        sounds.speak(NUM_WORDS[lang][n], lang);
      }, 400 + i * 1000)
    );
    later(() => {
      setPhase("launch");
      sounds.play("liftoff");
      sounds.speak(lang === "de" ? "Start!" : "Polijetanje!", lang);
    }, 3400);
    later(() => {
      setPhase(planet >= PLANETS.length - 1 ? "finished" : "arrive");
      sounds.play("tada");
      setConfetti(Date.now());
      const ms = MILESTONES[planet];
      if (ms) {
        setEarned(ms);
        onComplete(ms, `Planet ${planet + 1}`, { silent: ms < 3 });
      }
      const target = PLANETS[Math.min(planet + 1, PLANETS.length - 1)];
      if (planet < PLANETS.length - 1) sounds.speak(lang === "de" ? `Juhu! Nächster Halt: ${target.de}!` : `Juhu! Sljedeća stanica: ${target.bs}!`, lang);
      else sounds.speak(lang === "de" ? "Du bist ein Super-Astronaut!" : "Ti si super astronaut!", lang);
    }, 6000);
  };

  const nextPlanet = () => {
    sounds.play("whoosh");
    setPlanet(planet + 1);
    setTi(0);
    setFuel(0);
    setPhase("play");
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setPlanet(0);
    setTi(0);
    setFuel(0);
    setEarned(0);
    setPhase("play");
  };

  // ---------------- layout ----------------
  const landscape = vp.isLandscape && vp.h < 640;
  const sceneH = landscape ? vp.h - 110 : Math.max(170, Math.min(300, (vp.h - 160) * 0.34));
  const sceneW = landscape ? Math.min(260, vp.w * 0.3) : Math.min(vp.w - 32, 1000);
  const itemsTotal = task ? (task.op === "+" ? task.a + task.b : task.a) : 0;
  const eqW = landscape ? vp.w - sceneW - 70 : Math.min(vp.w - 32, 900);
  const item = Math.floor(Math.max(26, Math.min(56, (eqW - 120) / Math.max(itemsTotal, 4) - 4)));
  const btn = Math.floor(Math.max(64, Math.min(130, (Math.min(eqW, 600) - 40) / 3, landscape ? vp.h - 270 : 999)));

  // objects of the equation (with counting highlight)
  const renderItems = () => {
    if (!task) return null;
    const cells: React.ReactNode[] = [];
    const resultCount = task.op === "+" ? task.a + task.b : task.a - task.b;
    let resultIdx = 0;
    const cell = (key: string, content: string, eaten: boolean, highlight: boolean, delay: number) => (
      <span
        key={key}
        className="zoomIn"
        style={{
          position: "relative",
          display: "inline-grid",
          placeItems: "center",
          width: item,
          height: item,
          fontSize: item * 0.8,
          borderRadius: 12,
          background: highlight ? "rgba(254,240,138,0.8)" : "transparent",
          transform: highlight ? "scale(1.25)" : "scale(1)",
          transition: "transform 0.2s, background 0.2s",
          animationDelay: `${delay}s`,
        }}
      >
        <span style={{ opacity: eaten ? 0.25 : 1 }}>{content}</span>
        {eaten && <span style={{ position: "absolute", fontSize: item * 0.7 }}>👾</span>}
      </span>
    );
    const group = (children: React.ReactNode[], key: string) => (
      <span key={key} style={{ display: "inline-flex", flexWrap: "wrap", maxWidth: item * 5 + 8, justifyContent: "center", gap: 2 }}>
        {children}
      </span>
    );
    if (task.op === "+") {
      const g1 = Array.from({ length: task.a }, (_, i) => cell(`a${i}`, pl.item, false, helpIdx >= 0 && helpIdx >= resultIdx++, i * 0.04));
      const g2 = Array.from({ length: task.b }, (_, i) => cell(`b${i}`, pl.item, false, helpIdx >= 0 && helpIdx >= resultIdx++, (task.a + i) * 0.04));
      cells.push(group(g1, "g1"), <span key="op" style={{ fontSize: item, color: "#fef08a", fontWeight: 900 }}>+</span>, group(g2, "g2"));
    } else {
      // minus: the last b objects get eaten by aliens 👾
      const g = Array.from({ length: task.a }, (_, i) => {
        const eaten = i >= task.a - task.b;
        const hl = !eaten && helpIdx >= 0 && helpIdx >= resultIdx++;
        return cell(`m${i}`, pl.item, eaten, hl, i * 0.04);
      });
      cells.push(group(g, "g"));
    }
    void resultCount;
    return cells;
  };

  const rocketStyle: React.CSSProperties = {
    fontSize: Math.min(sceneH * 0.45, 110),
    lineHeight: 1,
    transform: phase === "launch" ? `translateY(-${sceneH + 200}px) rotate(-45deg)` : "rotate(-45deg)",
    transition: phase === "launch" ? "transform 2.4s cubic-bezier(.6,0,.9,.4)" : "none",
    display: "inline-block",
    position: "relative",
  };

  return (
    <GameShell current={phase === "play" ? planet * PER_PLANET + Math.min(ti + (solved ? 1 : 0), PER_PLANET) : (planet + 1) * PER_PLANET} total={PLANETS.length * PER_PLANET} score={0} onBack={onBack}>
      <Confetti seed={confetti} emojis={["🚀", "⭐", "🪐"]} />
      <div
        style={{
          display: "flex",
          flexDirection: landscape ? "row" : "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          width: "100%",
          maxWidth: 1100,
          userSelect: "none",
        }}
      >
        {/* ---------- space scene: rocket + fuel ---------- */}
        <div
          style={{
            width: sceneW,
            height: sceneH,
            borderRadius: 24,
            background: pl.bg,
            position: "relative",
            overflow: "hidden",
            boxShadow: "0 16px 34px rgba(0,0,0,0.45)",
            flexShrink: 0,
          }}
        >
          {Array.from({ length: 16 }, (_, i) => (
            <span
              key={i}
              className="twinkle"
              style={{ position: "absolute", left: `${(i * 37) % 100}%`, top: `${(i * 59) % 100}%`, color: "white", fontSize: 8 + (i % 3) * 4, animationDelay: `${(i % 5) * 0.3}s` }}
            >
              ✦
            </span>
          ))}
          {/* target planet */}
          <span className="bob" style={{ position: "absolute", top: 10, right: 14, fontSize: Math.min(sceneH * 0.28, 70) }}>
            {phase === "arrive" || phase === "finished" ? PLANETS[Math.min(planet + 1, PLANETS.length - 1)].icon : pl.icon}
          </span>
          <span style={{ position: "absolute", top: 12, left: 14, color: "white", fontFamily: "Fredoka One,cursive", fontSize: "1.1rem", opacity: 0.9 }}>
            ➜ {(() => {
              const p = phase === "arrive" || phase === "finished" ? PLANETS[Math.min(planet + 1, PLANETS.length - 1)] : pl;
              return lang === "de" ? p.de : p.bs;
            })()}
          </span>

          {/* rocket */}
          <div style={{ position: "absolute", left: "50%", bottom: 16, transform: "translateX(-50%)", textAlign: "center" }}>
            <span className={phase === "countdown" ? "shake" : phase === "play" && solved ? "wiggle" : undefined} style={{ display: "inline-block" }}>
              <span style={rocketStyle}>🚀</span>
            </span>
            {(phase === "launch" || phase === "countdown") && (
              <div style={{ fontSize: 34, marginTop: -6 }} className="pulse">
                🔥
              </div>
            )}
          </div>

          {/* fuel gauge */}
          <div
            style={{
              position: "absolute",
              left: 12,
              bottom: 14,
              width: 22,
              height: sceneH * 0.6,
              borderRadius: 12,
              border: "3px solid rgba(255,255,255,0.6)",
              background: "rgba(0,0,0,0.35)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column-reverse",
            }}
          >
            <div
              style={{
                height: `${(fuel / PER_PLANET) * 100}%`,
                background: "linear-gradient(0deg, #f97316, #facc15)",
                transition: "height 0.5s cubic-bezier(.3,1.6,.5,1)",
              }}
            />
          </div>
          <span style={{ position: "absolute", left: 8, bottom: sceneH * 0.6 + 18, fontSize: 20 }}>⛽</span>

          {phase === "countdown" && (
            <div
              key={count}
              className="zoomIn"
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                fontFamily: "Fredoka One,cursive",
                fontSize: Math.min(sceneH * 0.6, 150),
                color: "#fef08a",
                WebkitTextStroke: "4px #0f172a",
              }}
            >
              {count}
            </div>
          )}
        </div>

        {/* ---------- equation + answers ---------- */}
        {phase === "play" && task && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: eqW }}>
            <div
              key={`${planet}-${ti}`}
              style={{
                width: "100%",
                padding: "14px 10px",
                borderRadius: 24,
                background: "rgba(255,255,255,0.07)",
                border: "2px solid rgba(255,255,255,0.12)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
                position: "relative",
              }}
            >
              <button onClick={ask} aria-label="repeat" style={{ position: "absolute", top: 8, right: 8, width: 46, height: 46, borderRadius: 99, fontSize: "1.3rem", background: "rgba(255,255,255,0.15)" }}>
                🔊
              </button>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, flexWrap: "wrap", minHeight: item + 10 }}>{renderItems()}</div>
              <div style={{ fontFamily: "Fredoka One,cursive", fontSize: "clamp(2.2rem, 9vw, 3.4rem)", color: "white", letterSpacing: 4 }}>
                {task.a} {task.op === "+" ? "+" : "−"} {task.b} ={" "}
                <span
                  style={{
                    display: "inline-block",
                    minWidth: "1.3em",
                    textAlign: "center",
                    borderRadius: 12,
                    background: solved ? "#22c55e" : "rgba(255,255,255,0.12)",
                    color: solved ? "white" : "#fef08a",
                  }}
                >
                  {solved ? task.answer : "?"}
                </span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: `repeat(3, ${btn}px)`, gap: 14 }}>
              {task.choices.map((n, i) => (
                <button
                  key={`${planet}-${ti}-${n}`}
                  onClick={(e) => pick(n, e.currentTarget)}
                  className={wrongN === n ? "shake" : solved && n === task.answer ? "dance" : "zoomIn"}
                  style={{
                    width: btn,
                    height: btn,
                    borderRadius: 26,
                    fontFamily: "Fredoka One,cursive",
                    fontSize: btn * 0.5,
                    color: "white",
                    background: ["linear-gradient(180deg,#3b82f6,#1d4ed8)", "linear-gradient(180deg,#a855f7,#7e22ce)", "linear-gradient(180deg,#f97316,#c2410c)"][i],
                    border: solved && n === task.answer ? "5px solid #fef08a" : "3px solid rgba(255,255,255,0.35)",
                    boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.2), 0 10px 18px rgba(0,0,0,0.35)",
                    opacity: (solved && n !== task.answer) || helpIdx >= 0 ? 0.4 : 1,
                    animationDelay: `${i * 0.08}s`,
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {(phase === "arrive" || phase === "finished") && (
          <div className="pop" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: eqW }}>
            <h2 style={{ color: "#ffe66d", fontSize: "2rem", textAlign: "center" }}>
              {phase === "arrive" ? `${PLANETS[planet + 1].icon} ${lang === "de" ? PLANETS[planet + 1].de : PLANETS[planet + 1].bs}!` : t.mathRocket.great}
            </h2>
            {earned > 0 && (
              <div style={{ transform: "scale(1.6)", margin: "6px 0" }}>
                <StarRating stars={earned} />
              </div>
            )}
            {phase === "arrive" ? (
              <button className="btn btn-green bounce" style={{ fontSize: "1.5rem", padding: "14px 36px" }} onClick={nextPlanet}>
                🚀 ➡️
              </button>
            ) : (
              <button className="btn btn-orange" style={{ fontSize: "1.4rem", padding: "14px 36px" }} onClick={restart}>
                🔄 {t.mathRocket.again}
              </button>
            )}
          </div>
        )}
      </div>

      {bursts.map((b) => (
        <div key={b.id} style={{ position: "fixed", left: 0, top: 0, pointerEvents: "none", zIndex: 50 }}>
          <Burst x={b.x} y={b.y} emoji="✨" count={8} radius={90} />
        </div>
      ))}
    </GameShell>
  );
};

export default MathRocketGame;
