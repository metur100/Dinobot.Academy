import React, { useEffect, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { Burst, Confetti } from "../components/Effects";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { useViewport } from "../utils/viewport";
import type { GameProps } from "../App";

// ---------------- data ----------------
type ColorKey = "red" | "blue" | "yellow" | "green" | "purple" | "orange" | "pink";
const COLORS: Record<ColorKey, { hex: string; de: string; bs: string; deAdj: string; bsAdj: string }> = {
  red: { hex: "#ef4444", de: "Rot", bs: "Crvena", deAdj: "roten", bsAdj: "crvene" },
  blue: { hex: "#3b82f6", de: "Blau", bs: "Plava", deAdj: "blauen", bsAdj: "plave" },
  yellow: { hex: "#facc15", de: "Gelb", bs: "Žuta", deAdj: "gelben", bsAdj: "žute" },
  green: { hex: "#22c55e", de: "Grün", bs: "Zelena", deAdj: "grünen", bsAdj: "zelene" },
  purple: { hex: "#a855f7", de: "Lila", bs: "Ljubičasta", deAdj: "lila", bsAdj: "ljubičaste" },
  orange: { hex: "#f97316", de: "Orange", bs: "Narandžasta", deAdj: "orangen", bsAdj: "narandžaste" },
  pink: { hex: "#ec4899", de: "Rosa", bs: "Roza", deAdj: "rosa", bsAdj: "roze" },
};
const COLOR_KEYS = Object.keys(COLORS) as ColorKey[];

const FRIENDS = ["🦖", "🦕", "🤖", "🐣", "🐶", "🐱", "🐸", "🦄", "🐙", "🐰", "🐻", "🐼", "🐵", "🐧", "🦊", "🐯"];
const FRIEND_NAMES: Record<string, { de: string; bs: string }> = {
  "🦖": { de: "Dinos", bs: "dinosaure" },
  "🐶": { de: "Hunde", bs: "pse" },
  "🤖": { de: "Roboter", bs: "robote" },
  "🐱": { de: "Katzen", bs: "mačke" },
};

type Sky = "day" | "sunset" | "night" | "rainbow" | "space";
type RoundDef =
  | { kind: "count"; goal: number; sky: Sky }
  | { kind: "color"; goal: number; sky: Sky; color: ColorKey }
  | { kind: "friend"; goal: number; sky: Sky; friend: string }
  | { kind: "giant"; goal: number; sky: Sky };

// ~100 balloons to pop => a long, calm session. Stars are saved after rounds 5, 10 and 15.
const ROUNDS: RoundDef[] = [
  { kind: "count", goal: 5, sky: "day" },
  { kind: "color", goal: 6, sky: "day", color: "red" },
  { kind: "count", goal: 8, sky: "day" },
  { kind: "giant", goal: 2, sky: "sunset" },
  { kind: "friend", goal: 6, sky: "sunset", friend: "🦖" },
  { kind: "color", goal: 8, sky: "sunset", color: "blue" },
  { kind: "count", goal: 10, sky: "night" },
  { kind: "color", goal: 8, sky: "night", color: "yellow" },
  { kind: "giant", goal: 3, sky: "night" },
  { kind: "friend", goal: 8, sky: "rainbow", friend: "🐶" },
  { kind: "count", goal: 10, sky: "rainbow" },
  { kind: "color", goal: 10, sky: "rainbow", color: "green" },
  { kind: "friend", goal: 8, sky: "space", friend: "🤖" },
  { kind: "color", goal: 10, sky: "space", color: "purple" },
  { kind: "giant", goal: 3, sky: "space" },
];
const MILESTONES: Record<number, number> = { 4: 1, 9: 2, 14: 3 }; // round index -> stars
const GIANT_TAPS = 5;

const SKIES: Record<Sky, { bg: string; deco: string[]; dark: boolean }> = {
  day: { bg: "linear-gradient(180deg, #38bdf8 0%, #7dd3fc 45%, #e0f2fe 100%)", deco: ["☁️", "☁️"], dark: false },
  sunset: { bg: "linear-gradient(180deg, #fb7185 0%, #fdba74 50%, #fde68a 100%)", deco: ["☁️", "🕊️"], dark: false },
  night: { bg: "linear-gradient(180deg, #0f172a 0%, #1e3a8a 70%, #312e81 100%)", deco: ["🌙", "☁️"], dark: true },
  rainbow: { bg: "linear-gradient(180deg, #a5f3fc 0%, #fbcfe8 55%, #fef9c3 100%)", deco: ["🌈", "☁️"], dark: false },
  space: { bg: "radial-gradient(circle at 70% 20%, #4c1d95 0%, #1e1b4b 55%, #020617 100%)", deco: ["🪐", "🚀"], dark: true },
};

const NUMBERS = {
  de: ["Eins", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun", "Zehn"],
  bs: ["Jedan", "Dva", "Tri", "Četiri", "Pet", "Šest", "Sedam", "Osam", "Devet", "Deset"],
};

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

type Balloon = {
  id: number;
  x: number;
  color: ColorKey;
  friend: string;
  dur: number;
  size: number;
  swayDur: number;
  golden?: boolean;
  giant?: boolean;
};
type Fx = { id: number; x: number; y: number; color: string; n?: number; emoji?: string; big?: boolean };

const BalloonGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();
  const { w: vw, h: vh } = useViewport();

  const stageW = Math.min(1000, vw - 28);
  const stageH = Math.max(260, Math.min(900, vh - 150));
  const balloonSize = Math.round(Math.max(72, Math.min(130, Math.min(stageW, stageH) * 0.2)));
  const grassH = stageH < 420 ? 76 : 96;

  const [roundIdx, setRoundIdx] = useState(0);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [fx, setFx] = useState<Fx[]>([]);
  const [parade, setParade] = useState<string[]>([]);
  const [phase, setPhase] = useState<"play" | "roundDone" | "finished">("play");
  const [bonus, setBonus] = useState(0);
  const [giantTaps, setGiantTaps] = useState(0);
  const [wobble, setWobble] = useState<number | null>(null);
  const [confetti, setConfetti] = useState(0);
  const [starPop, setStarPop] = useState(0);

  const round = ROUNDS[roundIdx];
  const sky = SKIES[round.sky];
  const nextId = useRef(1);
  const countRef = useRef(0); // sync counter => two fast taps can't get the same number
  const lastSpeak = useRef(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const isTarget = (b: Balloon) => {
    if (round.kind === "color") return b.color === round.color;
    if (round.kind === "friend") return b.friend === round.friend;
    return true;
  };

  // ---------------- spawning ----------------
  useEffect(() => {
    if (phase !== "play") return;
    const r = ROUNDS[roundIdx];

    const spawn = () => {
      setBalloons((prev) => {
        if (r.kind === "giant") {
          if (prev.some((b) => b.giant)) return prev;
          return [
            ...prev,
            {
              id: nextId.current++,
              x: 50,
              color: pick(COLOR_KEYS),
              friend: pick(FRIENDS),
              dur: 3.5,
              size: Math.min(stageW * 0.45, stageH * 0.38, 300),
              swayDur: 2.6,
              giant: true,
            },
          ];
        }
        if (prev.length >= 7) return prev;
        const maxX = Math.max(10, 97 - ((balloonSize * 1.1) / stageW) * 100);
        let x = 0;
        for (let tries = 0; tries < 6; tries++) {
          x = 2 + Math.random() * (maxX - 2);
          if (prev.slice(-2).every((b) => Math.abs(b.x - x) > 18)) break;
        }
        const wantTarget = Math.random() < 0.5;
        let color = pick(COLOR_KEYS);
        let friend = pick(FRIENDS);
        if (r.kind === "color") color = wantTarget ? r.color : pick(COLOR_KEYS.filter((c) => c !== r.color));
        if (r.kind === "friend") friend = wantTarget ? r.friend : pick(FRIENDS.filter((f) => f !== r.friend));
        const golden = Math.random() < 0.07;
        return [
          ...prev,
          {
            id: nextId.current++,
            x,
            color,
            friend,
            // slow & calm: 7.5 - 11 s from bottom to top
            dur: 7.5 + Math.random() * 3.5 - Math.min(roundIdx, 10) * 0.1,
            size: balloonSize * (golden ? 0.85 : 0.9 + Math.random() * 0.2),
            swayDur: 1.4 + Math.random() * 1.2,
            golden,
          },
        ];
      });
    };
    spawn();
    const id = window.setInterval(spawn, r.kind === "giant" ? 1200 : 1000);
    return () => window.clearInterval(id);
  }, [phase, roundIdx, balloonSize, stageW, stageH]);

  // ---------------- instructions ----------------
  const instruction = (r: RoundDef) => {
    if (r.kind === "count") return lang === "de" ? `Lass ${r.goal} Ballons platzen!` : `Pucaj ${r.goal} balona!`;
    if (r.kind === "color")
      return lang === "de" ? `Nur die ${COLORS[r.color].deAdj} Ballons!` : `Samo ${COLORS[r.color].bsAdj} balone!`;
    if (r.kind === "friend")
      return lang === "de" ? `Finde die ${FRIEND_NAMES[r.friend].de}!` : `Nađi ${FRIEND_NAMES[r.friend].bs}!`;
    return lang === "de" ? "Tippe ganz oft auf den Riesenballon!" : "Tapkaj puno puta po ogromnom balonu!";
  };

  useEffect(() => {
    if (phase === "play") sounds.speak(instruction(ROUNDS[roundIdx]), lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIdx, phase === "play"]);

  const addFx = (f: Omit<Fx, "id">, ms = 900) => {
    const id = nextId.current++;
    setFx((prev) => [...prev, { ...f, id }]);
    later(() => setFx((prev) => prev.filter((p) => p.id !== id)), ms);
  };

  const countOne = (friend: string) => {
    const count = ++countRef.current;
    setParade((p) => [...p, friend]);
    if (count >= round.goal) finishRound();
    return count;
  };

  const finishRound = () => {
    setPhase("roundDone");
    setBalloons([]);
    const idx = roundIdx;
    later(() => {
      sounds.play("fanfare");
      setConfetti(Date.now());
      sounds.speak(lang === "de" ? "Super gemacht!" : "Bravo!", lang);
    }, 600);

    const ms = MILESTONES[idx];
    if (ms && idx < ROUNDS.length - 1) {
      later(() => {
        sounds.play("star");
        setStarPop(ms);
        onCompleteRef.current(ms, `Round ${idx + 1}`, { silent: true });
      }, 1500);
    }

    if (idx >= ROUNDS.length - 1) {
      later(() => {
        setPhase("finished");
        onCompleteRef.current(3, `All ${ROUNDS.length} rounds`);
      }, 2600);
    } else {
      later(() => {
        setStarPop(0);
        setRoundIdx(idx + 1);
        countRef.current = 0;
        setGiantTaps(0);
        setParade([]);
        setPhase("play");
      }, ms ? 4200 : 3200);
    }
  };

  // ---------------- tapping ----------------
  const onBalloonDown = (e: React.PointerEvent, b: Balloon) => {
    if (phase !== "play") return;
    const stage = (e.currentTarget as HTMLElement).closest("[data-stage]") as HTMLElement | null;
    const r = stage?.getBoundingClientRect();
    const x = r ? e.clientX - r.left : 0;
    const y = r ? e.clientY - r.top : 0;
    if (navigator.vibrate) navigator.vibrate(25);

    // golden bonus balloon: always pops, doesn't count
    if (b.golden) {
      setBalloons((prev) => prev.filter((p) => p.id !== b.id));
      sounds.play("pop");
      sounds.play("sparkle");
      setBonus((n) => n + 1);
      addFx({ x, y, color: "#facc15", emoji: "⭐" });
      return;
    }

    if (b.giant) {
      const taps = giantTaps + 1;
      setGiantTaps(taps);
      if (taps < GIANT_TAPS) {
        sounds.play("inflate");
        sounds.note(taps - 1);
        sounds.speak(NUMBERS[lang][taps - 1], lang);
        setWobble(b.id);
        later(() => setWobble(null), 300);
        return;
      }
      setGiantTaps(0);
      setBalloons((prev) => prev.filter((p) => p.id !== b.id));
      sounds.play("bigPop");
      sounds.speak(lang === "de" ? "Bumm!" : "Bum!", lang);
      addFx({ x, y, color: COLORS[b.color].hex, big: true });
      addFx({ x, y, color: COLORS[b.color].hex, emoji: b.friend, big: true });
      setConfetti(Date.now());
      countOne(b.friend);
      return;
    }

    if (!isTarget(b)) {
      // wrong balloon: it wobbles + squeaks, and we name its color (learning, no punishment)
      sounds.play("squeak");
      setWobble(b.id);
      later(() => setWobble(null), 500);
      if (round.kind === "color" && Date.now() - lastSpeak.current > 1500) {
        lastSpeak.current = Date.now();
        sounds.speak(lang === "de" ? `Das ist ${COLORS[b.color].de}!` : `To je ${COLORS[b.color].bs.toLowerCase()}!`, lang);
      }
      return;
    }

    setBalloons((prev) => prev.filter((p) => p.id !== b.id));
    if (countRef.current >= round.goal) return;
    const count = countOne(b.friend);
    sounds.play("pop");
    sounds.note(count - 1);
    sounds.speak(NUMBERS[lang][Math.min(count, 10) - 1], lang);
    addFx({ x, y, color: COLORS[b.color].hex, n: count });
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setRoundIdx(0);
    countRef.current = 0;
    setGiantTaps(0);
    setParade([]);
    setBalloons([]);
    setFx([]);
    setBonus(0);
    setStarPop(0);
    setPhase("play");
  };

  const slotW = Math.min(80, (stageW - 20) / round.goal);
  const chipIcon =
    round.kind === "color" ? (
      <span
        style={{
          display: "inline-block",
          width: 26,
          height: 32,
          borderRadius: "50% 50% 48% 48% / 55% 55% 45% 45%",
          background: COLORS[round.color].hex,
          verticalAlign: "middle",
          border: "2px solid white",
        }}
      />
    ) : round.kind === "friend" ? (
      round.friend
    ) : round.kind === "giant" ? (
      "🎈💥"
    ) : (
      "🎈"
    );

  return (
    <GameShell current={roundIdx + 1} total={ROUNDS.length} score={0} onBack={onBack}>
      <Confetti seed={confetti} count={45} />
      <div
        data-stage
        style={{
          width: stageW,
          height: stageH,
          margin: "0 auto",
          borderRadius: 28,
          position: "relative",
          overflow: "hidden",
          background: sky.bg,
          transition: "background 1s",
          boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
          userSelect: "none",
          touchAction: "manipulation",
        }}
      >
        {/* sky decoration */}
        {sky.dark &&
          Array.from({ length: 18 }, (_, i) => (
            <span
              key={`s${i}`}
              className="twinkle"
              style={{
                position: "absolute",
                left: `${(i * 37) % 100}%`,
                top: `${(i * 53) % 60}%`,
                fontSize: 10 + (i % 3) * 5,
                animationDelay: `${(i % 6) * 0.3}s`,
                pointerEvents: "none",
                color: "white",
              }}
            >
              ✦
            </span>
          ))}
        {sky.deco.map((d, i) => (
          <div
            key={round.sky + i}
            style={{
              position: "absolute",
              top: 40 + i * 90,
              left: 0,
              width: "100%",
              fontSize: i ? "3rem" : "4rem",
              opacity: 0.9,
              animation: `drift ${40 + i * 14}s linear infinite`,
              animationDelay: `${-i * 12 - 6}s`,
              pointerEvents: "none",
            }}
          >
            {d}
          </div>
        ))}

        {/* goal chip */}
        <div
          key={roundIdx}
          className="zoomIn"
          style={{
            position: "absolute",
            top: 10,
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(255,255,255,0.9)",
            borderRadius: 99,
            padding: "6px 18px",
            fontFamily: "Fredoka One,cursive",
            fontSize: "1.6rem",
            color: "#0f172a",
            zIndex: 6,
            pointerEvents: "none",
            whiteSpace: "nowrap",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          {chipIcon} {parade.length} / {round.goal}
        </div>

        {/* bonus golden stars */}
        {bonus > 0 && (
          <div
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              zIndex: 6,
              background: "rgba(0,0,0,0.35)",
              color: "#ffe66d",
              borderRadius: 99,
              padding: "4px 10px",
              fontFamily: "Fredoka One,cursive",
              fontSize: "1.2rem",
              pointerEvents: "none",
            }}
          >
            ⭐ {bonus}
          </div>
        )}

        {/* balloons */}
        {balloons.map((b) => {
          const hex = COLORS[b.color].hex;
          const w = b.size;
          const h = b.size * 1.2;
          const giantScale = b.giant ? 1 + giantTaps * 0.1 : 1;
          return (
            <div
              key={b.id}
              onAnimationEnd={(e) => {
                if (e.animationName === "rise" && !b.giant) setBalloons((prev) => prev.filter((p) => p.id !== b.id));
              }}
              style={
                {
                  position: "absolute",
                  left: b.giant ? `calc(50% - ${w / 2}px)` : `${b.x}%`,
                  top: stageH,
                  width: w,
                  zIndex: b.giant ? 3 : 2,
                  // giant balloon rises to the middle and stays there
                  "--rise": b.giant ? `${-(stageH * 0.5 + h * 0.75)}px` : `${-(stageH + b.size * 2.2)}px`,
                  animation: `rise ${b.dur}s ${b.giant ? "ease-out" : "linear"} forwards`,
                  willChange: "transform",
                } as React.CSSProperties
              }
            >
              <div
                onPointerDown={(e) => onBalloonDown(e, b)}
                className={wobble === b.id ? "shake" : undefined}
                style={{
                  animation: wobble === b.id ? undefined : `sway ${b.swayDur}s ease-in-out infinite alternate`,
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  touchAction: "manipulation",
                }}
              >
                <div
                  style={{
                    width: w,
                    height: h,
                    transform: `scale(${giantScale})`,
                    transition: "transform 0.2s cubic-bezier(.3,1.6,.5,1)",
                    borderRadius: "50% 50% 48% 48% / 55% 55% 45% 45%",
                    background: b.golden
                      ? "radial-gradient(circle at 32% 28%, #fff 0 8%, transparent 22%), linear-gradient(135deg, #fde047, #f59e0b)"
                      : `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.75) 0 8%, transparent 22%), ${hex}`,
                    boxShadow: sky.dark
                      ? `0 0 26px ${b.golden ? "#fde047" : hex}, inset -10px -14px 0 rgba(0,0,0,0.12)`
                      : "inset -10px -14px 0 rgba(0,0,0,0.12), 0 10px 18px rgba(0,0,0,0.15)",
                    display: "grid",
                    placeItems: "center",
                    fontSize: b.size * 0.42,
                  }}
                  className={b.golden ? "glowPulse" : undefined}
                >
                  <span style={{ opacity: b.golden ? 1 : round.kind === "friend" ? 0.95 : 0.6 }}>{b.golden ? "⭐" : b.friend}</span>
                </div>
                <div
                  style={{
                    width: 0,
                    height: 0,
                    borderLeft: "8px solid transparent",
                    borderRight: "8px solid transparent",
                    borderBottom: `10px solid ${b.golden ? "#f59e0b" : hex}`,
                    marginTop: -3,
                  }}
                />
                <div style={{ width: 2, height: b.size * 0.55, background: sky.dark ? "rgba(255,255,255,0.5)" : "rgba(15,23,42,0.45)" }} />
              </div>
            </div>
          );
        })}

        {/* pop effects + big number */}
        {fx.map((f) => (
          <React.Fragment key={f.id}>
            <Burst x={f.x} y={f.y} color={f.color} emoji={f.emoji} count={f.big ? 16 : 10} radius={f.big ? 150 : 70} />
            {f.n !== undefined && (
              <span
                style={{
                  position: "absolute",
                  left: f.x - 40,
                  top: f.y - 50,
                  width: 80,
                  textAlign: "center",
                  fontFamily: "Fredoka One,cursive",
                  fontSize: "3.4rem",
                  color: "white",
                  WebkitTextStroke: "3px #0f172a",
                  animation: "floatUp 0.9s ease-out forwards",
                  pointerEvents: "none",
                  zIndex: 21,
                }}
              >
                {f.n}
              </span>
            )}
          </React.Fragment>
        ))}

        {/* parade of freed friends */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: grassH,
            background: round.sky === "space" ? "linear-gradient(180deg, #64748b, #334155)" : "linear-gradient(180deg, #4ade80, #16a34a)",
            borderTop: `4px solid ${round.sky === "space" ? "#94a3b8" : "#22c55e"}`,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
            gap: 2,
            paddingBottom: 6,
            zIndex: 4,
          }}
        >
          {Array.from({ length: round.goal }, (_, i) => (
            <div key={i} style={{ width: slotW, textAlign: "center" }}>
              <div
                className={phase !== "play" ? "dance" : parade[i] ? "pop" : undefined}
                style={{
                  fontSize: Math.min(slotW * 0.7, grassH * 0.5),
                  lineHeight: 1.1,
                  opacity: parade[i] ? 1 : 0.2,
                  animationDelay: `${i * 0.06}s`,
                }}
              >
                {parade[i] ?? "⚪"}
              </div>
              <div style={{ fontFamily: "Fredoka One,cursive", fontSize: "1.05rem", color: parade[i] ? "white" : "rgba(255,255,255,0.45)" }}>
                {i + 1}
              </div>
            </div>
          ))}
        </div>

        {phase === "play" && parade.length === 0 && (
          <div
            key={`hint${roundIdx}`}
            className="pulse"
            style={{
              position: "absolute",
              top: 66,
              width: "100%",
              textAlign: "center",
              fontFamily: "Fredoka One,cursive",
              fontSize: "clamp(1.1rem, 4vw, 1.6rem)",
              color: sky.dark ? "white" : "#0f172a",
              pointerEvents: "none",
              zIndex: 6,
              padding: "0 12px",
            }}
          >
            👆 {instruction(round)}
          </div>
        )}

        {phase === "roundDone" && (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", zIndex: 7, pointerEvents: "none" }}>
            <div className="zoomIn" style={{ textAlign: "center", marginBottom: grassH }}>
              {starPop > 0 ? (
                <>
                  <div className="glowPulse" style={{ fontSize: "clamp(5rem, 22vw, 9rem)" }}>
                    ⭐
                  </div>
                  <div style={{ transform: "scale(1.8)", marginTop: 8 }}>
                    <StarRating stars={starPop} />
                  </div>
                </>
              ) : (
                <div
                  style={{
                    fontFamily: "Fredoka One,cursive",
                    fontSize: "clamp(4rem, 18vw, 7rem)",
                    color: "#ffe66d",
                    WebkitTextStroke: "4px #0f172a",
                  }}
                >
                  {round.goal}!
                </div>
              )}
            </div>
          </div>
        )}

        {phase === "finished" && (
          <div
            className="pop"
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              background: "rgba(255,255,255,0.6)",
              zIndex: 8,
              paddingBottom: grassH,
            }}
          >
            <div style={{ fontSize: stageH < 420 ? "2.6rem" : "4rem" }}>🎉</div>
            <h2 style={{ color: "#0f172a", fontSize: "2.1rem", textAlign: "center" }}>{t.balloons.great}</h2>
            <div style={{ transform: "scale(1.6)", margin: "4px 0 10px" }}>
              <StarRating stars={3} />
            </div>
            <button className="btn btn-orange" style={{ fontSize: "1.4rem", padding: "16px 36px" }} onClick={restart}>
              🔄 {t.balloons.again}
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
};

export default BalloonGame;
