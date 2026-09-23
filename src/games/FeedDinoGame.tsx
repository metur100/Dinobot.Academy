import React, { useCallback, useEffect, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { shuffle } from "../utils/shuffle";
import { useViewport } from "../utils/viewport";

type Props = { onComplete: (stars: number, detail: string) => void; onBack: () => void };

type Food = {
  key: string;
  emoji: string;
  color: string;
  de: { name: string; color: string };
  bs: { name: string; color: string };
};

// Every food has its own color => "something red" always has exactly one answer
const FOODS: Food[] = [
  { key: "apple", emoji: "🍎", color: "#ef4444", de: { name: "den Apfel", color: "etwas Rotes" }, bs: { name: "jabuku", color: "nešto crveno" } },
  { key: "banana", emoji: "🍌", color: "#facc15", de: { name: "die Banane", color: "etwas Gelbes" }, bs: { name: "bananu", color: "nešto žuto" } },
  { key: "broccoli", emoji: "🥦", color: "#22c55e", de: { name: "den Brokkoli", color: "etwas Grünes" }, bs: { name: "brokulu", color: "nešto zeleno" } },
  { key: "grapes", emoji: "🍇", color: "#a855f7", de: { name: "die Trauben", color: "etwas Lila" }, bs: { name: "grožđe", color: "nešto ljubičasto" } },
  { key: "carrot", emoji: "🥕", color: "#f97316", de: { name: "die Karotte", color: "etwas Oranges" }, bs: { name: "mrkvu", color: "nešto narandžasto" } },
  { key: "cookie", emoji: "🍪", color: "#a16207", de: { name: "den Keks", color: "etwas Braunes" }, bs: { name: "keks", color: "nešto smeđe" } },
];

const TOTAL_ROUNDS = 12;

// Rounds 1-4: find the same food (2 choices). 5-8: find the color (3). 9-12: find the color (4).
const roundDef = (r: number) =>
  r < 4 ? { mode: "food" as const, choices: 2 } : r < 8 ? { mode: "color" as const, choices: 3 } : { mode: "color" as const, choices: 4 };

type Round = { target: Food; choices: Food[]; mode: "food" | "color" };

const buildRound = (r: number, prevKey?: string): Round => {
  const def = roundDef(r);
  const pool = FOODS.filter((f) => f.key !== prevKey);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const others = shuffle(FOODS.filter((f) => f.key !== target.key)).slice(0, def.choices - 1);
  return { target, choices: shuffle([target, ...others]), mode: def.mode };
};

type Drag = { idx: number; startX: number; startY: number; x: number; y: number; moved: boolean };
type Fly = { emoji: string; fx: number; fy: number; tx: number; ty: number };

const FeedDinoGame: React.FC<Props> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();
  const vp = useViewport();
  // phone in landscape => dino left, food right (everything visible without scrolling)
  const wide = vp.isLandscape && vp.h < 620;
  const big = vp.isTablet && !wide;

  const [roundIdx, setRoundIdx] = useState(0);
  const [round, setRound] = useState<Round>(() => buildRound(0));
  const [eaten, setEaten] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [stars, setStars] = useState(0);

  const [dinoAnim, setDinoAnim] = useState<"" | "chomp" | "nono">("");
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [hearts, setHearts] = useState<number[]>([]);
  const [fly, setFly] = useState<Fly | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);

  const dinoRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const say = useCallback(
    (r: Round) => {
      const f = r.target[lang];
      if (lang === "de") sounds.speak(r.mode === "food" ? `Ich habe Hunger! Gib mir ${f.name}!` : `Ich möchte ${f.color}!`, lang);
      else sounds.speak(r.mode === "food" ? `Gladan sam! Daj mi ${f.name}!` : `Želim ${f.color}!`, lang);
    },
    [lang]
  );

  useEffect(() => {
    if (!finished) say(round);
  }, [round, finished, say]);

  const dinoCenter = () => {
    const r = dinoRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height * 0.45 } : { x: window.innerWidth / 2, y: 200 };
  };

  const isOverDino = (x: number, y: number) => {
    const r = dinoRef.current?.getBoundingClientRect();
    if (!r) return false;
    const pad = 40; // generous drop zone
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  };

  const attempt = (idx: number, from: { x: number; y: number }) => {
    if (locked || finished) return;
    const food = round.choices[idx];

    if (food.key !== round.target.key) {
      setMistakes((m) => m + 1);
      setWrongIdx(idx);
      setDinoAnim("nono");
      sounds.play("error");
      later(() => {
        setWrongIdx(null);
        setDinoAnim("");
      }, 550);
      return;
    }

    setLocked(true);
    const to = dinoCenter();
    setFly({ emoji: food.emoji, fx: from.x, fy: from.y, tx: to.x, ty: to.y });

    later(() => {
      setFly(null);
      setDinoAnim("chomp");
      sounds.play("chomp");
      setHearts((h) => [...h, Date.now()]);
      setEaten((e) => [...e, food.emoji]);
    }, 420);

    later(() => {
      setDinoAnim("");
      const next = roundIdx + 1;
      if (next >= TOTAL_ROUNDS) {
        const s = mistakes <= 2 ? 3 : mistakes <= 5 ? 2 : 1;
        setStars(s);
        setFinished(true);
        sounds.speak(lang === "de" ? "Mmm, lecker! Ich bin satt! Danke!" : "Njam, njam! Sit sam! Hvala!", lang);
        later(() => onComplete(s, `Mistakes: ${mistakes}`), 1200);
      } else {
        setRoundIdx(next);
        setRound(buildRound(next, food.key));
      }
      setLocked(false);
    }, 1100);
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setRoundIdx(0);
    setRound(buildRound(0));
    setEaten([]);
    setMistakes(0);
    setLocked(false);
    setFinished(false);
    setStars(0);
    setHearts([]);
    setFly(null);
    setDrag(null);
    setDinoAnim("");
  };

  // ---- pointer: tap OR drag the food to the dino
  const onPointerDown = (e: React.PointerEvent, idx: number) => {
    if (locked || finished) return;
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

  const dinoScale = 1 + Math.min(eaten.length, TOTAL_ROUNDS) * 0.025;
  const baseChoice = round.choices.length <= 2 ? 130 : round.choices.length === 3 ? 110 : 92;
  const choiceSize = wide
    ? Math.min(baseChoice, (vp.h - 110) / (round.choices.length > 2 ? 2 : 1) - 14)
    : big
      ? baseChoice * 1.35
      : Math.min(baseChoice, (vp.w - 60 - 14 * (round.choices.length - 1)) / round.choices.length);
  const dinoFont = wide ? Math.min(9.5, (vp.h - 170) / 26) : big ? 13 : 9.5;

  return (
    <GameShell current={Math.min(roundIdx + (finished ? 1 : 0), TOTAL_ROUNDS)} total={TOTAL_ROUNDS} score={0} onBack={onBack}>
      <div
        style={{
          width: "100%",
          maxWidth: wide ? 1000 : big ? 860 : 640,
          margin: "0 auto",
          borderRadius: 28,
          padding: wide ? "10px 14px" : "18px 14px 22px",
          display: wide ? "flex" : "block",
          alignItems: "center",
          gap: 16,
          background: "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 55%, #86efac 55%, #4ade80 100%)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
          position: "relative",
          overflow: "hidden",
          userSelect: "none",
          touchAction: "none",
        }}
      >
        {/* sun */}
        <div style={{ position: "absolute", top: 14, left: 18, fontSize: "2.6rem" }} className="spin">
          ☀️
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
            minHeight: wide ? undefined : big ? 330 : 250,
            marginTop: wide ? 6 : 20,
          }}
        >
          <div ref={dinoRef} style={{ position: "relative", transform: `scale(${dinoScale})`, transition: "transform 0.4s" }}>
            <div
              key={dinoAnim + eaten.length}
              className={finished ? "dance" : dinoAnim}
              style={{ fontSize: `${dinoFont}rem`, lineHeight: 1, filter: "drop-shadow(0 10px 10px rgba(0,0,0,0.25))" }}
            >
              🦖
            </div>
            {hearts.slice(-4).map((id, i) => (
              <span
                key={id}
                style={{
                  position: "absolute",
                  left: `${30 + i * 12}%`,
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

          {!finished && (
            <div
              key={roundIdx}
              className="pop"
              style={{
                alignSelf: "flex-start",
                position: "relative",
                width: 118,
                height: 104,
                borderRadius: "50%",
                background: "white",
                display: "grid",
                placeItems: "center",
                boxShadow: "0 8px 18px rgba(0,0,0,0.18)",
              }}
            >
              {round.mode === "food" ? (
                <span style={{ fontSize: "3.6rem" }}>{round.target.emoji}</span>
              ) : (
                <span
                  style={{
                    width: 66,
                    height: 66,
                    borderRadius: "46% 54% 40% 60% / 55% 42% 58% 45%",
                    background: round.target.color,
                    boxShadow: `0 0 0 5px ${round.target.color}44`,
                  }}
                />
              )}
              <span style={{ position: "absolute", left: -8, bottom: -4, width: 22, height: 22, borderRadius: 99, background: "white" }} />
              <span style={{ position: "absolute", left: -22, bottom: -20, width: 12, height: 12, borderRadius: 99, background: "white" }} />
            </div>
          )}
        </div>

        {/* Tummy: what the dino already ate */}
        <div
          style={{
            margin: "10px auto 18px",
            maxWidth: 460,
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
          {Array.from({ length: TOTAL_ROUNDS }, (_, i) => (
            <span key={i} style={{ fontSize: "1.5rem", width: 30, textAlign: "center", opacity: eaten[i] ? 1 : 0.25 }}>
              {eaten[i] ?? "⚪"}
            </span>
          ))}
        </div>

        </div>

        {/* Food choices */}
        {!finished && (
          <div
            style={{
              display: wide ? "grid" : "flex",
              gridTemplateColumns: round.choices.length > 2 ? "1fr 1fr" : "1fr",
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
                  key={`${roundIdx}-${f.key}`}
                  className={wrongIdx === idx ? "shake" : "pop"}
                  onPointerDown={(e) => onPointerDown(e, idx)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={() => setDrag(null)}
                  style={{
                    width: choiceSize,
                    height: choiceSize,
                    borderRadius: 28,
                    background: "rgba(255,255,255,0.9)",
                    border: `5px solid ${f.color}`,
                    fontSize: choiceSize * 0.55,
                    display: "grid",
                    placeItems: "center",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
                    touchAction: "none",
                  }}
                >
                  {/* opacity on the inner span: the "pop" animation (fill: forwards) would override it on the button */}
                  <span style={{ opacity: dragged || (locked && fly?.emoji === f.emoji) ? 0.2 : 1, pointerEvents: "none" }}>{f.emoji}</span>
                </button>
              );
            })}
          </div>
        )}

        {finished && (
          <div
            className="pop"
            style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, flex: wide ? "1 1 45%" : undefined }}
          >
            <h2 style={{ color: "#14532d", fontSize: "2rem" }}>{t.feedDino.great}</h2>
            <div style={{ transform: "scale(1.6)", margin: "6px 0 10px" }}>
              <StarRating stars={stars} />
            </div>
            <button className="btn btn-orange" style={{ fontSize: "1.4rem", padding: "16px 36px" }} onClick={restart}>
              🔄 {t.feedDino.again}
            </button>
          </div>
        )}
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
      {fly && (
        <div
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
      )}
    </GameShell>
  );
};

export default FeedDinoGame;
