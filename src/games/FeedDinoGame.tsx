import React, { useCallback, useEffect, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { Burst, Confetti } from "../components/Effects";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { shuffle } from "../utils/shuffle";
import { useViewport } from "../utils/viewport";
import type { GameProps } from "../App";

// ---------------- foods ----------------
type ColorKey = "red" | "yellow" | "green" | "purple" | "orange" | "brown" | "blue" | "white";
const COLOR_INFO: Record<ColorKey, { hex: string; de: string; bs: string }> = {
  red: { hex: "#ef4444", de: "etwas Rotes", bs: "nešto crveno" },
  yellow: { hex: "#facc15", de: "etwas Gelbes", bs: "nešto žuto" },
  green: { hex: "#22c55e", de: "etwas Grünes", bs: "nešto zeleno" },
  purple: { hex: "#a855f7", de: "etwas Lila", bs: "nešto ljubičasto" },
  orange: { hex: "#f97316", de: "etwas Oranges", bs: "nešto narandžasto" },
  brown: { hex: "#a16207", de: "etwas Braunes", bs: "nešto smeđe" },
  blue: { hex: "#3b82f6", de: "etwas Blaues", bs: "nešto plavo" },
  white: { hex: "#f8fafc", de: "etwas Weißes", bs: "nešto bijelo" },
};

type Food = {
  key: string;
  emoji: string;
  color?: ColorKey; // foods without a clear color are only used for "find the same"
  de: string; // accusative: "Gib mir ___"
  bs: string; // accusative: "Daj mi ___"
  // plural for counting rounds (2-4): de plural, bs paucal form + gender for "dva/dvije"
  plural?: { de: string; bs: string; g: "f" | "m" };
};

const FOODS: Food[] = [
  { key: "apple", emoji: "🍎", color: "red", de: "den Apfel", bs: "jabuku", plural: { de: "Äpfel", bs: "jabuke", g: "f" } },
  { key: "strawberry", emoji: "🍓", color: "red", de: "die Erdbeere", bs: "jagodu", plural: { de: "Erdbeeren", bs: "jagode", g: "f" } },
  { key: "cherry", emoji: "🍒", color: "red", de: "die Kirschen", bs: "trešnje" },
  { key: "tomato", emoji: "🍅", color: "red", de: "die Tomate", bs: "paradajz", plural: { de: "Tomaten", bs: "paradajza", g: "m" } },
  { key: "banana", emoji: "🍌", color: "yellow", de: "die Banane", bs: "bananu", plural: { de: "Bananen", bs: "banane", g: "f" } },
  { key: "cheese", emoji: "🧀", color: "yellow", de: "den Käse", bs: "sir" },
  { key: "corn", emoji: "🌽", color: "yellow", de: "den Mais", bs: "kukuruz" },
  { key: "lemon", emoji: "🍋", color: "yellow", de: "die Zitrone", bs: "limun", plural: { de: "Zitronen", bs: "limuna", g: "m" } },
  { key: "broccoli", emoji: "🥦", color: "green", de: "den Brokkoli", bs: "brokulu" },
  { key: "cucumber", emoji: "🥒", color: "green", de: "die Gurke", bs: "krastavac", plural: { de: "Gurken", bs: "krastavca", g: "m" } },
  { key: "kiwi", emoji: "🥝", color: "green", de: "die Kiwi", bs: "kivi" },
  { key: "pear", emoji: "🍐", color: "green", de: "die Birne", bs: "krušku", plural: { de: "Birnen", bs: "kruške", g: "f" } },
  { key: "grapes", emoji: "🍇", color: "purple", de: "die Trauben", bs: "grožđe" },
  { key: "eggplant", emoji: "🍆", color: "purple", de: "die Aubergine", bs: "patlidžan" },
  { key: "carrot", emoji: "🥕", color: "orange", de: "die Karotte", bs: "mrkvu", plural: { de: "Karotten", bs: "mrkve", g: "f" } },
  { key: "orange", emoji: "🍊", color: "orange", de: "die Orange", bs: "narandžu", plural: { de: "Orangen", bs: "narandže", g: "f" } },
  { key: "cookie", emoji: "🍪", color: "brown", de: "den Keks", bs: "keks", plural: { de: "Kekse", bs: "keksa", g: "m" } },
  { key: "potato", emoji: "🥔", color: "brown", de: "die Kartoffel", bs: "krompir" },
  { key: "bread", emoji: "🍞", color: "brown", de: "das Brot", bs: "hljeb" },
  { key: "blueberry", emoji: "🫐", color: "blue", de: "die Blaubeeren", bs: "borovnice" },
  { key: "egg", emoji: "🥚", color: "white", de: "das Ei", bs: "jaje", plural: { de: "Eier", bs: "jajeta", g: "m" } },
  { key: "milk", emoji: "🥛", color: "white", de: "die Milch", bs: "mlijeko" },
  { key: "melon", emoji: "🍉", de: "die Melone", bs: "lubenicu" },
  { key: "pizza", emoji: "🍕", de: "die Pizza", bs: "picu" },
  { key: "burger", emoji: "🍔", de: "den Burger", bs: "burger" },
  { key: "icecream", emoji: "🍦", de: "das Eis", bs: "sladoled" },
  { key: "cake", emoji: "🍰", de: "den Kuchen", bs: "kolač" },
  { key: "pretzel", emoji: "🥨", de: "die Brezel", bs: "perecu" },
];
const COUNTABLE = FOODS.filter((f) => f.plural);
const COLORED = FOODS.filter((f) => f.color);

// ---------------- meals (3 dinos x 12 rounds = 36 rounds) ----------------
type Mode = "food" | "color" | "count";
type MealDef = {
  eater: string;
  name: string;
  bg: string;
  deco: string;
  plan: { mode: Mode; choices: number }[];
};
const rep = (n: number, x: { mode: Mode; choices: number }) => Array.from({ length: n }, () => x);
const MEALS: MealDef[] = [
  {
    eater: "🦖",
    name: "Rexi",
    bg: "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 55%, #86efac 55%, #4ade80 100%)",
    deco: "☀️",
    plan: [...rep(6, { mode: "food", choices: 2 }), ...rep(6, { mode: "food", choices: 3 })],
  },
  {
    eater: "🦕",
    name: "Longi",
    bg: "linear-gradient(180deg, #fde68a 0%, #fef3c7 55%, #a3e635 55%, #65a30d 100%)",
    deco: "🌤️",
    plan: [...rep(6, { mode: "color", choices: 3 }), ...rep(6, { mode: "count", choices: 3 })],
  },
  {
    eater: "🐉",
    name: "Drako",
    bg: "linear-gradient(180deg, #6d28d9 0%, #f472b6 55%, #34d399 55%, #059669 100%)",
    deco: "🌙",
    plan: [...rep(4, { mode: "color", choices: 4 }), ...rep(4, { mode: "count", choices: 3 }), ...rep(4, { mode: "food", choices: 4 })],
  },
];
const ROUNDS_PER_MEAL = 12;
const TOTAL_ROUNDS = MEALS.length * ROUNDS_PER_MEAL;

type Round = { target: Food; choices: Food[]; mode: Mode; need: number };

const buildRound = (mealIdx: number, r: number, prevKey?: string): Round => {
  const def = MEALS[mealIdx].plan[r];
  if (def.mode === "color") {
    // one food per color => exactly one right answer
    const target = shuffle(COLORED.filter((f) => f.key !== prevKey))[0];
    const usedColors = new Set([target.color]);
    const others: Food[] = [];
    for (const f of shuffle(COLORED)) {
      if (others.length >= def.choices - 1) break;
      if (!usedColors.has(f.color)) {
        usedColors.add(f.color);
        others.push(f);
      }
    }
    return { target, choices: shuffle([target, ...others]), mode: "color", need: 1 };
  }
  const pool = def.mode === "count" ? COUNTABLE : FOODS;
  const target = shuffle(pool.filter((f) => f.key !== prevKey))[0];
  const others = shuffle(FOODS.filter((f) => f.key !== target.key)).slice(0, def.choices - 1);
  const need = def.mode === "count" ? 2 + Math.floor(Math.random() * (mealIdx === 1 ? 2 : 3)) : 1; // 2-3, later 2-4
  return { target, choices: shuffle([target, ...others]), mode: def.mode, need };
};

const NUM_DE = ["", "eins", "zwei", "drei", "vier"];
const NUM_BS_F = ["", "jedna", "dvije", "tri", "četiri"];
const NUM_BS_M = ["", "jedan", "dva", "tri", "četiri"];
const COUNT_WORDS = { de: ["Eins", "Zwei", "Drei", "Vier"], bs: ["Jedan", "Dva", "Tri", "Četiri"] };

type Drag = { idx: number; startX: number; startY: number; x: number; y: number; moved: boolean };
type Fly = { id: number; emoji: string; fx: number; fy: number; tx: number; ty: number };
type Crumb = { id: number; x: number; y: number; color: string };

const FeedDinoGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();
  const vp = useViewport();
  // phone in landscape => dino left, food right (everything visible without scrolling)
  const wide = vp.isLandscape && vp.h < 620;
  const big = vp.isTablet && !wide;

  const [mealIdx, setMealIdx] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0); // inside the meal
  const [round, setRound] = useState<Round>(() => buildRound(0, 0));
  const [fed, setFed] = useState(0); // items fed in this round (counting rounds)
  const fedRef = useRef(0); // sync copy => fast double taps are both counted
  const [eaten, setEaten] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [phase, setPhase] = useState<"play" | "mealDone" | "finished">("play");
  const [starsNow, setStarsNow] = useState(0);

  const [dinoAnim, setDinoAnim] = useState<"" | "chomp" | "nono">("");
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [hearts, setHearts] = useState<number[]>([]);
  const [flies, setFlies] = useState<Fly[]>([]);
  const [crumbs, setCrumbs] = useState<Crumb[]>([]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [confetti, setConfetti] = useState(0);

  const meal = MEALS[mealIdx];
  const dinoRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const say = useCallback(
    (r: Round) => {
      const f = r.target;
      if (r.mode === "count" && f.plural) {
        if (lang === "de") sounds.speak(`Gib mir ${NUM_DE[r.need]} ${f.plural.de}!`, lang);
        else sounds.speak(`Daj mi ${(f.plural.g === "f" ? NUM_BS_F : NUM_BS_M)[r.need]} ${f.plural.bs}!`, lang);
      } else if (r.mode === "color" && f.color) {
        sounds.speak(lang === "de" ? `Ich möchte ${COLOR_INFO[f.color].de}!` : `Želim ${COLOR_INFO[f.color].bs}!`, lang);
      } else {
        sounds.speak(lang === "de" ? `Gib mir ${f.de}!` : `Daj mi ${f.bs}!`, lang);
      }
    },
    [lang]
  );

  // first round of a meal is announced by the hello effect below
  useEffect(() => {
    if (phase === "play" && roundIdx > 0) say(round);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, phase, say]);

  useEffect(() => {
    if (phase !== "play" || roundIdx !== 0) return;
    // "I'm hungry" only once per dino, afterwards just "Gib mir ..."
    const hello = lang === "de" ? `Hallo, ich bin ${meal.name}! Ich habe Hunger!` : `Zdravo, ja sam ${meal.name}! Gladan sam!`;
    sounds.speak(hello, lang);
    later(() => say(round), 1600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mealIdx, phase]);

  const dinoCenter = () => {
    const r = dinoRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width * 0.45, y: r.top + r.height * 0.3 } : { x: window.innerWidth / 2, y: 200 };
  };

  const isOverDino = (x: number, y: number) => {
    const r = dinoRef.current?.getBoundingClientRect();
    if (!r) return false;
    const pad = 50; // generous drop zone
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  };

  const nextRound = (lastKey: string) => {
    const next = roundIdx + 1;
    if (next < ROUNDS_PER_MEAL) {
      setRoundIdx(next);
      setRound(buildRound(mealIdx, next, lastKey));
      fedRef.current = 0;
      setFed(0);
      setLocked(false);
      return;
    }
    // meal finished: burp, dance, confetti, star
    const stars = mealIdx + 1;
    setPhase(stars >= MEALS.length ? "finished" : "mealDone");
    setStarsNow(stars);
    sounds.play("burp");
    later(() => {
      sounds.play("fanfare");
      setConfetti(Date.now());
      sounds.speak(lang === "de" ? "Mmm, lecker! Ich bin satt! Danke!" : "Njam, njam! Sit sam! Hvala!", lang);
    }, 700);
    later(() => onCompleteRef.current(stars, `Meals: ${stars}`, { silent: stars < MEALS.length }), 1800);
    setLocked(false);
  };

  const attempt = (idx: number, from: { x: number; y: number }) => {
    if (locked || phase !== "play") return;
    const food = round.choices[idx];

    if (food.key !== round.target.key) {
      setWrongIdx(idx);
      setDinoAnim("nono");
      sounds.play("error");
      later(() => {
        setWrongIdx(null);
        setDinoAnim("");
      }, 550);
      return;
    }

    const count = ++fedRef.current;
    const doneRound = count >= round.need;
    setFed(count);
    if (doneRound) setLocked(true);

    const to = dinoCenter();
    const flyId = nextId.current++;
    setFlies((f) => [...f, { id: flyId, emoji: food.emoji, fx: from.x, fy: from.y, tx: to.x, ty: to.y }]);

    later(() => {
      setFlies((f) => f.filter((x) => x.id !== flyId));
      setDinoAnim("chomp");
      sounds.play("chomp");
      if (round.mode === "count") sounds.speak(COUNT_WORDS[lang][count - 1], lang);
      setHearts((h) => [...h.slice(-5), Date.now()]);
      const st = stageRef.current?.getBoundingClientRect();
      if (st) {
        const cid = nextId.current++;
        const color = food.color ? COLOR_INFO[food.color].hex : "#fbbf24";
        setCrumbs((c) => [...c, { id: cid, x: to.x - st.left, y: to.y - st.top, color }]);
        later(() => setCrumbs((c) => c.filter((x) => x.id !== cid)), 800);
      }
    }, 420);

    if (doneRound) {
      later(() => {
        setEaten((e) => [...e, food.emoji]);
        sounds.play("yum");
      }, 700);
      later(() => {
        setDinoAnim("");
        nextRound(food.key);
      }, 1300);
    } else {
      later(() => setDinoAnim(""), 800);
    }
  };

  const nextMeal = () => {
    const m = mealIdx + 1;
    setMealIdx(m);
    setRoundIdx(0);
    setRound(buildRound(m, 0));
    fedRef.current = 0;
    setFed(0);
    setEaten([]);
    setHearts([]);
    setPhase("play");
    sounds.play("whoosh");
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setMealIdx(0);
    setRoundIdx(0);
    setRound(buildRound(0, 0));
    fedRef.current = 0;
    setFed(0);
    setEaten([]);
    setLocked(false);
    setPhase("play");
    setStarsNow(0);
    setHearts([]);
    setFlies([]);
    setDrag(null);
    setDinoAnim("");
  };

  // ---- pointer: tap OR drag the food to the dino
  const onPointerDown = (e: React.PointerEvent, idx: number) => {
    if (locked || phase !== "play") return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ idx, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, moved: false });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const moved = drag.moved || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 12;
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag) return;
    const d = drag;
    setDrag(null);
    if (!d.moved) {
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      attempt(d.idx, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    } else if (isOverDino(e.clientX, e.clientY)) {
      attempt(d.idx, { x: e.clientX, y: e.clientY });
    }
  };

  const dinoScale = 1 + Math.min(eaten.length, ROUNDS_PER_MEAL) * 0.025;
  const n = round.choices.length;
  const baseChoice = n <= 2 ? 130 : n === 3 ? 112 : 96;
  const choiceSize = wide
    ? Math.min(baseChoice, (vp.h - 110) / (n > 2 ? 2 : 1) - 14)
    : big
      ? Math.min(baseChoice * 1.35, (Math.min(vp.w, 860) - 80 - 16 * (n - 1)) / n)
      : Math.min(baseChoice, (vp.w - 60 - 14 * (n - 1)) / n);
  const dinoFont = wide ? Math.min(9, (vp.h - 170) / 26) : big ? 12.5 : Math.min(9, vp.h / 95);
  const globalRound = mealIdx * ROUNDS_PER_MEAL + roundIdx + (phase !== "play" ? 1 : 0);

  // thought bubble content
  const bubble =
    round.mode === "color" && round.target.color ? (
      <span
        style={{
          width: 66,
          height: 66,
          borderRadius: "46% 54% 40% 60% / 55% 42% 58% 45%",
          background: COLOR_INFO[round.target.color].hex,
          boxShadow: `0 0 0 5px ${COLOR_INFO[round.target.color].hex}44, inset 0 0 0 2px rgba(0,0,0,0.08)`,
        }}
      />
    ) : round.mode === "count" ? (
      <div style={{ textAlign: "center", lineHeight: 1 }}>
        <div style={{ fontSize: round.need > 3 ? "1.5rem" : "1.9rem" }}>
          {Array.from({ length: round.need }, (_, i) => (
            <span key={i} style={{ opacity: i < fed ? 0.25 : 1 }}>
              {round.target.emoji}
            </span>
          ))}
        </div>
        <div style={{ fontFamily: "Fredoka One,cursive", fontSize: "1.9rem", color: "#0f172a" }}>{round.need}</div>
      </div>
    ) : (
      <span style={{ fontSize: "3.6rem" }}>{round.target.emoji}</span>
    );

  return (
    <GameShell current={Math.min(globalRound, TOTAL_ROUNDS)} total={TOTAL_ROUNDS} score={0} onBack={onBack}>
      <Confetti seed={confetti} emojis={[meal.eater, "💚", "⭐"]} />
      <div
        ref={stageRef}
        style={{
          width: "100%",
          maxWidth: wide ? 1000 : big ? 860 : 640,
          margin: "0 auto",
          borderRadius: 28,
          padding: wide ? "10px 14px" : "18px 14px 22px",
          background: meal.bg,
          transition: "background 0.8s",
          boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
          position: "relative",
          overflow: "hidden",
          userSelect: "none",
          touchAction: "none",
          display: wide ? "flex" : "block",
          alignItems: "center",
          gap: 16,
        }}
      >
        {/* sky deco */}
        <div style={{ position: "absolute", top: 12, left: 16, fontSize: "2.6rem" }} className={meal.deco === "☀️" ? "spinSlow" : "bob"}>
          {meal.deco}
        </div>

        {/* meal progress: 3 plates */}
        <div style={{ position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6, zIndex: 2 }}>
          {MEALS.map((m, i) => (
            <span
              key={i}
              style={{
                fontSize: "1.5rem",
                background: i === mealIdx ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.4)",
                borderRadius: 99,
                padding: "2px 6px",
                filter: i < mealIdx || (i === mealIdx && phase !== "play") ? "none" : i === mealIdx ? "none" : "grayscale(1)",
              }}
            >
              {i < mealIdx || (i === mealIdx && phase !== "play") ? "⭐" : m.eater}
            </span>
          ))}
        </div>

        {/* repeat prompt */}
        <button
          onClick={() => say(round)}
          aria-label="repeat"
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            width: 56,
            height: 56,
            borderRadius: 99,
            background: "rgba(255,255,255,0.85)",
            fontSize: "1.7rem",
            boxShadow: "0 6px 14px rgba(0,0,0,0.2)",
            zIndex: 3,
          }}
        >
          🔊
        </button>

        <div style={{ flex: wide ? "1 1 55%" : undefined, minWidth: 0 }}>
          {/* Dino + thought bubble */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-end",
              gap: 6,
              minHeight: wide ? undefined : big ? 330 : 240,
              marginTop: wide ? 50 : 56,
            }}
          >
            <div ref={dinoRef} style={{ position: "relative", transform: `scale(${dinoScale})`, transition: "transform 0.4s" }}>
              <div
                key={dinoAnim + eaten.length + fed + mealIdx}
                className={phase !== "play" ? "dance" : dinoAnim || "bob"}
                style={{ fontSize: `${dinoFont}rem`, lineHeight: 1, filter: "drop-shadow(0 10px 10px rgba(0,0,0,0.25))" }}
              >
                {meal.eater}
              </div>
              {hearts.map((id, i) => (
                <span
                  key={id}
                  style={{
                    position: "absolute",
                    left: `${20 + (i % 4) * 16}%`,
                    top: 0,
                    fontSize: "2rem",
                    animation: "floatUp 1s ease-out forwards",
                    pointerEvents: "none",
                  }}
                >
                  💚
                </span>
              ))}
            </div>

            {phase === "play" && (
              <div
                key={`${mealIdx}-${roundIdx}`}
                className="pop"
                style={{
                  alignSelf: "flex-start",
                  position: "relative",
                  minWidth: 118,
                  height: 108,
                  padding: "0 10px",
                  borderRadius: 60,
                  background: "white",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: "0 8px 18px rgba(0,0,0,0.18)",
                }}
              >
                {bubble}
                <span style={{ position: "absolute", left: -8, bottom: -4, width: 22, height: 22, borderRadius: 99, background: "white" }} />
                <span style={{ position: "absolute", left: -22, bottom: -20, width: 12, height: 12, borderRadius: 99, background: "white" }} />
              </div>
            )}
          </div>

          {/* Tummy: what the dino already ate in this meal */}
          <div
            style={{
              margin: "10px auto 18px",
              maxWidth: 480,
              minHeight: 44,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 4,
              padding: "6px 10px",
              borderRadius: 99,
              background: "rgba(255,255,255,0.45)",
            }}
          >
            {Array.from({ length: ROUNDS_PER_MEAL }, (_, i) => (
              <span key={i} style={{ fontSize: "1.45rem", width: 30, textAlign: "center", opacity: eaten[i] ? 1 : 0.25 }}>
                {eaten[i] ?? "⚪"}
              </span>
            ))}
          </div>
        </div>

        {/* Food choices */}
        {phase === "play" && (
          <div
            style={{
              display: wide ? "grid" : "flex",
              gridTemplateColumns: n > 2 ? "1fr 1fr" : "1fr",
              justifyItems: "center",
              justifyContent: "center",
              gap: 14,
              flexWrap: "wrap",
              flex: wide ? "1 1 45%" : undefined,
            }}
          >
            {round.choices.map((f, idx) => {
              const dragged = drag?.idx === idx && drag.moved;
              return (
                <button
                  key={`${mealIdx}-${roundIdx}-${f.key}`}
                  className={wrongIdx === idx ? "shake" : "pop"}
                  onPointerDown={(e) => onPointerDown(e, idx)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={() => setDrag(null)}
                  style={{
                    width: choiceSize,
                    height: choiceSize,
                    borderRadius: 28,
                    background: "rgba(255,255,255,0.92)",
                    border: `5px solid ${f.color ? COLOR_INFO[f.color].hex : "#94a3b8"}`,
                    fontSize: choiceSize * 0.55,
                    display: "grid",
                    placeItems: "center",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
                    touchAction: "none",
                  }}
                >
                  {/* opacity on the inner span: the "pop" animation (fill: forwards) would override it on the button */}
                  <span style={{ opacity: dragged ? 0.2 : 1, pointerEvents: "none" }}>{f.emoji}</span>
                </button>
              );
            })}
          </div>
        )}

        {phase !== "play" && (
          <div
            className="pop"
            style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, flex: wide ? "1 1 45%" : undefined }}
          >
            <h2 style={{ color: "#14532d", fontSize: "2rem", textShadow: "0 2px 0 rgba(255,255,255,0.6)" }}>{t.feedDino.great}</h2>
            <div style={{ transform: "scale(1.6)", margin: "6px 0 10px" }}>
              <StarRating stars={starsNow} />
            </div>
            {phase === "mealDone" ? (
              <button className="btn btn-green bounce" style={{ fontSize: "1.5rem", padding: "16px 36px" }} onClick={nextMeal}>
                {MEALS[mealIdx + 1].eater} ➡️
              </button>
            ) : (
              <button className="btn btn-orange" style={{ fontSize: "1.4rem", padding: "16px 36px" }} onClick={restart}>
                🔄 {t.feedDino.again}
              </button>
            )}
          </div>
        )}

        {crumbs.map((c) => (
          <Burst key={c.id} x={c.x} y={c.y} color={c.color} count={8} radius={50} />
        ))}
      </div>

      {/* dragged food follows the finger */}
      {drag?.moved && (
        <div
          style={{
            position: "fixed",
            left: drag.x,
            top: drag.y,
            transform: "translate(-50%, -50%) scale(1.15)",
            fontSize: "4.5rem",
            pointerEvents: "none",
            zIndex: 1000,
            filter: "drop-shadow(0 10px 10px rgba(0,0,0,0.35))",
          }}
        >
          {round.choices[drag.idx]?.emoji}
        </div>
      )}

      {/* food flying into the mouth */}
      {flies.map((fly) => (
        <div
          key={fly.id}
          style={
            {
              position: "fixed",
              left: 0,
              top: 0,
              marginLeft: "-2.2rem",
              marginTop: "-2.2rem",
              fontSize: "4.4rem",
              lineHeight: 1,
              pointerEvents: "none",
              zIndex: 1000,
              "--fx": `${fly.fx}px`,
              "--fy": `${fly.fy}px`,
              "--tx": `${fly.tx}px`,
              "--ty": `${fly.ty}px`,
              animation: "flyTo 0.42s ease-in forwards",
            } as React.CSSProperties
          }
        >
          {fly.emoji}
        </div>
      ))}
    </GameShell>
  );
};

export default FeedDinoGame;
