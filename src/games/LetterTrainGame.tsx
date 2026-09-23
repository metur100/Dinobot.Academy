import React, { useEffect, useMemo, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { Burst, Confetti } from "../components/Effects";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { shuffle } from "../utils/shuffle";
import { useViewport } from "../utils/viewport";
import type { Lang } from "../data/i18n";
import type { GameProps } from "../App";

type Word = { w: string; e: string };
// First letter must be clearly heard at the start of the word.
const WORDS: Record<Lang, Word[]> = {
  de: [
    { w: "Apfel", e: "🍎" }, { w: "Auto", e: "🚗" }, { w: "Ameise", e: "🐜" }, { w: "Ananas", e: "🍍" },
    { w: "Ball", e: "⚽" }, { w: "Banane", e: "🍌" }, { w: "Bär", e: "🐻" }, { w: "Baum", e: "🌳" }, { w: "Biene", e: "🐝" },
    { w: "Dino", e: "🦖" }, { w: "Delfin", e: "🐬" }, { w: "Drache", e: "🐉" },
    { w: "Elefant", e: "🐘" }, { w: "Ei", e: "🥚" }, { w: "Eis", e: "🍦" }, { w: "Eule", e: "🦉" },
    { w: "Fisch", e: "🐟" }, { w: "Frosch", e: "🐸" }, { w: "Feuer", e: "🔥" }, { w: "Fuchs", e: "🦊" },
    { w: "Giraffe", e: "🦒" }, { w: "Gurke", e: "🥒" }, { w: "Geschenk", e: "🎁" },
    { w: "Hund", e: "🐶" }, { w: "Haus", e: "🏠" }, { w: "Hase", e: "🐰" }, { w: "Herz", e: "❤️" },
    { w: "Igel", e: "🦔" }, { w: "Insel", e: "🏝️" },
    { w: "Katze", e: "🐱" }, { w: "Kuh", e: "🐮" }, { w: "Käse", e: "🧀" }, { w: "Kuchen", e: "🍰" }, { w: "Krone", e: "👑" },
    { w: "Löwe", e: "🦁" }, { w: "Lampe", e: "💡" },
    { w: "Maus", e: "🐭" }, { w: "Mond", e: "🌙" }, { w: "Mais", e: "🌽" }, { w: "Milch", e: "🥛" },
    { w: "Nase", e: "👃" }, { w: "Nuss", e: "🥜" },
    { w: "Oktopus", e: "🐙" }, { w: "Orange", e: "🍊" }, { w: "Ohr", e: "👂" },
    { w: "Pizza", e: "🍕" }, { w: "Pinguin", e: "🐧" }, { w: "Pilz", e: "🍄" },
    { w: "Rakete", e: "🚀" }, { w: "Roboter", e: "🤖" }, { w: "Regenbogen", e: "🌈" }, { w: "Rose", e: "🌹" },
    { w: "Sonne", e: "☀️" }, { w: "Socke", e: "🧦" }, { w: "Salat", e: "🥗" },
    { w: "Tiger", e: "🐯" }, { w: "Tomate", e: "🍅" }, { w: "Teddy", e: "🧸" }, { w: "Torte", e: "🎂" },
    { w: "Uhr", e: "⌚" }, { w: "Ufo", e: "🛸" },
    { w: "Wal", e: "🐳" }, { w: "Wolke", e: "☁️" }, { w: "Würfel", e: "🎲" },
    { w: "Zebra", e: "🦓" }, { w: "Zug", e: "🚂" }, { w: "Zitrone", e: "🍋" },
  ],
  bs: [
    { w: "Auto", e: "🚗" }, { w: "Ananas", e: "🍍" }, { w: "Avion", e: "✈️" },
    { w: "Banana", e: "🍌" }, { w: "Balon", e: "🎈" }, { w: "Bubamara", e: "🐞" },
    { w: "Cvijet", e: "🌸" }, { w: "Cipela", e: "👞" },
    { w: "Dinosaur", e: "🦖" }, { w: "Delfin", e: "🐬" }, { w: "Duga", e: "🌈" },
    { w: "Grožđe", e: "🍇" }, { w: "Gljiva", e: "🍄" }, { w: "Gitara", e: "🎸" },
    { w: "Hljeb", e: "🍞" }, { w: "Helikopter", e: "🚁" },
    { w: "Jabuka", e: "🍎" }, { w: "Jaje", e: "🥚" }, { w: "Jež", e: "🦔" }, { w: "Jagoda", e: "🍓" },
    { w: "Kuća", e: "🏠" }, { w: "Krava", e: "🐮" }, { w: "Kornjača", e: "🐢" }, { w: "Kruna", e: "👑" }, { w: "Kolač", e: "🍰" },
    { w: "Lav", e: "🦁" }, { w: "Lopta", e: "⚽" }, { w: "Lubenica", e: "🍉" }, { w: "Limun", e: "🍋" },
    { w: "Mačka", e: "🐱" }, { w: "Miš", e: "🐭" }, { w: "Mjesec", e: "🌙" }, { w: "Mlijeko", e: "🥛" },
    { w: "Nos", e: "👃" }, { w: "Narandža", e: "🍊" },
    { w: "Oblak", e: "☁️" }, { w: "Ovca", e: "🐑" }, { w: "Oko", e: "👁️" },
    { w: "Pas", e: "🐶" }, { w: "Pingvin", e: "🐧" }, { w: "Pica", e: "🍕" }, { w: "Pčela", e: "🐝" },
    { w: "Riba", e: "🐟" }, { w: "Raketa", e: "🚀" }, { w: "Robot", e: "🤖" }, { w: "Ruža", e: "🌹" },
    { w: "Sunce", e: "☀️" }, { w: "Sir", e: "🧀" }, { w: "Slon", e: "🐘" }, { w: "Sat", e: "⌚" },
    { w: "Tigar", e: "🐯" }, { w: "Torta", e: "🎂" }, { w: "Traktor", e: "🚜" }, { w: "Telefon", e: "📱" },
    { w: "Uho", e: "👂" },
    { w: "Voz", e: "🚂" }, { w: "Vatra", e: "🔥" }, { w: "Vuk", e: "🐺" },
    { w: "Zebra", e: "🦓" }, { w: "Zvijezda", e: "⭐" }, { w: "Zmaj", e: "🐉" },
    { w: "Žaba", e: "🐸" }, { w: "Žirafa", e: "🦒" },
  ],
};

// 4 trains x 5 wagons. Trains 2 + 4 also show the written word (first letter missing).
const TRAINS = [
  { choices: 3, showWord: false, color: "#ef4444" },
  { choices: 3, showWord: true, color: "#3b82f6" },
  { choices: 4, showWord: false, color: "#22c55e" },
  { choices: 4, showWord: true, color: "#a855f7" },
];
const WAGONS = 5;
const MILESTONES: Record<number, number> = { 1: 1, 2: 2, 3: 3 };
const BLOCK_COLORS = ["#f97316", "#06b6d4", "#ec4899", "#84cc16", "#eab308", "#8b5cf6"];

const first = (w: string) => w[0].toUpperCase();

const buildGame = (lang: Lang) => {
  const words = WORDS[lang];
  const letters = [...new Set(words.map((x) => first(x.w)))];
  // one word per round, try to avoid the same letter twice in a train
  const pool = shuffle(words);
  const rounds: { word: Word; choices: string[] }[] = [];
  for (let t = 0; t < TRAINS.length; t++) {
    const used = new Set<string>();
    for (let i = 0; i < WAGONS; i++) {
      let k = pool.findIndex((x) => !used.has(first(x.w)));
      if (k < 0) k = 0;
      const word = pool.splice(k, 1)[0];
      used.add(first(word.w));
      const answer = first(word.w);
      const others = shuffle(letters.filter((l) => l !== answer)).slice(0, TRAINS[t].choices - 1);
      rounds.push({ word, choices: shuffle([answer, ...others]) });
    }
  }
  return rounds;
};

const LetterTrainGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();
  const vp = useViewport();

  const [seed, setSeed] = useState(0);
  const rounds = useMemo(() => buildGame(lang), [lang, seed]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [wagons, setWagons] = useState<Word[]>([]);
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState<string | null>(null);
  const [trainPos, setTrainPos] = useState<"in" | "out" | "enter">("in");
  const [phase, setPhase] = useState<"play" | "finished">("play");
  const [confetti, setConfetti] = useState(0);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [earned, setEarned] = useState(0);

  const trainIdx = Math.floor(roundIdx / WAGONS);
  const train = TRAINS[Math.min(trainIdx, TRAINS.length - 1)];
  const round = rounds[roundIdx];
  const answer = round ? first(round.word.w) : "";

  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const ask = () => {
    if (!round) return;
    const w = round.word.w;
    sounds.speak(lang === "de" ? `${w}! Mit welchem Buchstaben fängt ${w} an?` : `${w}! Kojim slovom počinje ${w.toLowerCase()}?`, lang);
  };

  useEffect(() => {
    if (phase === "play" && trainPos === "in" && !solved) later(ask, roundIdx === 0 ? 300 : 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIdx, trainPos, phase]);

  const pickLetter = (l: string, el: HTMLElement) => {
    if (solved || trainPos !== "in" || phase !== "play") return;
    if (l !== answer) {
      setWrong(l);
      sounds.play("error");
      later(() => setWrong(null), 500);
      sounds.speak(lang === "de" ? `Das ist ${l}. Hör nochmal: ${round.word.w}!` : `To je ${l}. Slušaj opet: ${round.word.w.toLowerCase()}!`, lang);
      return;
    }
    setSolved(true);
    const r = el.getBoundingClientRect();
    const id = nextId.current++;
    setBursts((b) => [...b, { id, x: r.left + r.width / 2, y: r.top + r.height / 2 }]);
    later(() => setBursts((b) => b.filter((x) => x.id !== id)), 800);
    sounds.play("success");
    sounds.speak(lang === "de" ? `${l} wie ${round.word.w}!` : `${l} kao ${round.word.w.toLowerCase()}!`, lang);

    later(() => {
      sounds.play("chug");
      setWagons((w) => [...w, round.word]);
    }, 1200);

    later(() => {
      const next = roundIdx + 1;
      const trainFull = next % WAGONS === 0;
      if (!trainFull) {
        setRoundIdx(next);
        setSolved(false);
        return;
      }
      // full train: whistle and drive away
      const tIdx = trainIdx;
      sounds.play("whistle");
      later(() => sounds.play("chug"), 500);
      later(() => sounds.play("chug"), 1300);
      setTrainPos("out");
      setConfetti(Date.now());
      const ms = MILESTONES[tIdx];
      if (ms) {
        setEarned(ms);
        later(() => onComplete(ms, `Train ${tIdx + 1}`, { silent: ms < 3 }), 1200);
      }
      if (next >= rounds.length) {
        later(() => {
          sounds.play("tada");
          setPhase("finished");
        }, 2600);
        return;
      }
      later(() => {
        setWagons([]);
        setRoundIdx(next);
        setSolved(false);
        setTrainPos("enter");
        later(() => {
          setTrainPos("in");
          sounds.play("chug");
        }, 60);
      }, 2700);
    }, 2400);
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setSeed((s) => s + 1);
    setRoundIdx(0);
    setWagons([]);
    setSolved(false);
    setTrainPos("in");
    setPhase("play");
    setEarned(0);
  };

  // ---------------- layout ----------------
  const landscape = vp.isLandscape && vp.h < 640;
  const wagonW = Math.floor(Math.max(46, Math.min(96, (Math.min(vp.w, 1000) - 60) / (WAGONS + 1.6))));
  const cardSize = Math.floor(Math.max(120, Math.min(landscape ? vp.h - 220 : (vp.h - 330) * 0.55, 260)));
  const blockSize = Math.floor(Math.max(64, Math.min(landscape ? 110 : 120, (Math.min(vp.w, 700) - 40 - 14 * (train.choices - 1)) / train.choices)));

  const trainTransform = trainPos === "out" ? "translateX(115vw)" : trainPos === "enter" ? "translateX(-115vw)" : "translateX(0)";
  const moving = trainPos !== "in";

  return (
    <GameShell current={Math.min(roundIdx + 1, rounds.length)} total={rounds.length} score={0} onBack={onBack}>
      <Confetti seed={confetti} emojis={["🚂", "⭐", "🔤"]} />
      <div style={{ width: "100%", maxWidth: 1000, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, userSelect: "none" }}>
        {/* ---------- the track with the train ---------- */}
        <div
          style={{
            width: "100%",
            height: wagonW * 1.35 + 30,
            borderRadius: 22,
            background: "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 70%, #a3e635 70%, #65a30d 100%)",
            position: "relative",
            overflow: "hidden",
            boxShadow: "0 12px 28px rgba(0,0,0,0.35)",
          }}
        >
          {/* rails */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, height: 6, background: "repeating-linear-gradient(90deg, #78350f 0 10px, transparent 10px 22px)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, height: 3, background: "#475569" }} />
          <span style={{ position: "absolute", top: 6, right: 14, fontSize: "1.8rem" }}>☀️</span>

          <div
            style={{
              position: "absolute",
              left: 10,
              right: 10,
              bottom: 18,
              display: "flex",
              flexDirection: "row-reverse",
              justifyContent: "flex-start",
              alignItems: "flex-end",
              gap: 4,
              transform: trainTransform,
              transition: trainPos === "out" ? "transform 2.5s ease-in" : trainPos === "in" ? "transform 1.4s ease-out" : "none",
            }}
          >
            {/* locomotive (emoji faces left => mirror it) */}
            <div style={{ position: "relative", fontSize: wagonW * 1.05, lineHeight: 1, transform: "scaleX(-1)" }} className={moving ? "bob" : undefined}>
              🚂
              {moving &&
                [0, 1, 2].map((i) => (
                  <span
                    key={i}
                    style={{
                      position: "absolute",
                      right: "10%",
                      top: -wagonW * 0.3,
                      fontSize: wagonW * 0.4,
                      animation: `floatUp 1s ${i * 0.3}s ease-out infinite`,
                    }}
                  >
                    💨
                  </span>
                ))}
            </div>
            {wagons.map((w, i) => (
              <div
                key={i}
                className="zoomIn"
                style={{
                  width: wagonW,
                  height: wagonW * 0.9,
                  borderRadius: 10,
                  background: train.color,
                  border: "3px solid rgba(255,255,255,0.7)",
                  position: "relative",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.25)",
                }}
              >
                <span style={{ fontFamily: "Fredoka One,cursive", fontSize: wagonW * 0.42, color: "white", lineHeight: 1 }}>{first(w.w)}</span>
                <span style={{ position: "absolute", top: -wagonW * 0.28, fontSize: wagonW * 0.34 }}>{w.e}</span>
                <span style={{ position: "absolute", bottom: -8, left: 6, width: 16, height: 16, borderRadius: 99, background: "#1f2937", border: "3px solid #94a3b8" }} />
                <span style={{ position: "absolute", bottom: -8, right: 6, width: 16, height: 16, borderRadius: 99, background: "#1f2937", border: "3px solid #94a3b8" }} />
              </div>
            ))}
            {/* empty wagon slots */}
            {trainPos === "in" &&
              Array.from({ length: WAGONS - wagons.length }, (_, i) => (
                <div key={`e${i}`} style={{ width: wagonW, height: wagonW * 0.9, borderRadius: 10, border: "3px dashed rgba(15,23,42,0.25)" }} />
              ))}
          </div>
        </div>

        {phase === "play" && round && (
          <div
            style={{
              display: "flex",
              flexDirection: landscape ? "row" : "column",
              alignItems: "center",
              justifyContent: "center",
              gap: landscape ? 28 : 16,
              width: "100%",
            }}
          >
            {/* ---------- word card ---------- */}
            <div
              key={roundIdx}
              className="zoomIn"
              style={{
                width: cardSize + 40,
                padding: "14px 10px",
                borderRadius: 26,
                background: "#fffbeb",
                boxShadow: "0 12px 26px rgba(0,0,0,0.35)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                position: "relative",
                opacity: moving ? 0.4 : 1,
              }}
            >
              <button
                onClick={ask}
                aria-label="repeat"
                style={{ position: "absolute", top: 8, right: 8, width: 48, height: 48, borderRadius: 99, fontSize: "1.4rem", background: "#fde68a" }}
              >
                🔊
              </button>
              <span className="bob" style={{ fontSize: cardSize * 0.55, lineHeight: 1.1 }}>
                {round.word.e}
              </span>
              {(train.showWord || solved) && (
                <div style={{ fontFamily: "Fredoka One,cursive", fontSize: Math.min(44, cardSize * 0.2), color: "#0f172a", letterSpacing: 2 }}>
                  <span
                    style={{
                      display: "inline-block",
                      minWidth: "0.9em",
                      borderBottom: solved ? "none" : "4px solid #0f172a",
                      color: solved ? "#16a34a" : "transparent",
                      textAlign: "center",
                    }}
                  >
                    {solved ? answer : "_"}
                  </span>
                  {round.word.w.slice(1).toUpperCase()}
                </div>
              )}
            </div>

            {/* ---------- letter blocks ---------- */}
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${train.choices}, ${blockSize}px)`, gap: 14 }}>
              {round.choices.map((l, i) => {
                const isAnswer = solved && l === answer;
                return (
                  <button
                    key={`${roundIdx}-${l}`}
                    onClick={(e) => pickLetter(l, e.currentTarget)}
                    className={wrong === l ? "shake" : isAnswer ? "dance" : "zoomIn"}
                    style={{
                      width: blockSize,
                      height: blockSize,
                      borderRadius: 18,
                      background: `linear-gradient(180deg, ${BLOCK_COLORS[i % BLOCK_COLORS.length]}, ${BLOCK_COLORS[i % BLOCK_COLORS.length]}cc)`,
                      border: isAnswer ? "5px solid #fef08a" : "4px solid rgba(255,255,255,0.5)",
                      boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.18), 0 10px 18px rgba(0,0,0,0.3)",
                      color: "white",
                      fontFamily: "Fredoka One,cursive",
                      fontSize: blockSize * 0.55,
                      opacity: solved && !isAnswer ? 0.35 : 1,
                      animationDelay: `${i * 0.06}s`,
                    }}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {phase === "finished" && (
          <div className="pop" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, paddingTop: 20 }}>
            <div style={{ fontSize: "4rem" }} className="dance">
              🚂
            </div>
            <h2 style={{ color: "#ffe66d", fontSize: "2rem" }}>{t.letterTrain.great}</h2>
            <div style={{ transform: "scale(1.6)", margin: "6px 0" }}>
              <StarRating stars={earned} />
            </div>
            <button className="btn btn-orange" style={{ fontSize: "1.4rem", padding: "14px 36px" }} onClick={restart}>
              🔄 {t.letterTrain.again}
            </button>
          </div>
        )}
      </div>

      {bursts.map((b) => (
        <div key={b.id} style={{ position: "fixed", left: 0, top: 0, pointerEvents: "none", zIndex: 50 }}>
          <Burst x={b.x} y={b.y} emoji="⭐" count={8} radius={90} />
        </div>
      ))}
    </GameShell>
  );
};

export default LetterTrainGame;
