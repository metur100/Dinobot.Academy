import React, { useEffect, useMemo, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { Burst, Confetti } from "../components/Effects";
import { useLang } from "../data/LangContext";
import { AnimalName, sounds } from "../audio/sound";
import { shuffle } from "../utils/shuffle";
import { useViewport } from "../utils/viewport";
import type { GameProps } from "../App";

type Animal = { emoji: string; de: string; bs: string; deSound: string; bsSound: string };
const ANIMALS: Record<AnimalName, Animal> = {
  cow: { emoji: "🐮", de: "Die Kuh", bs: "Krava", deSound: "Muuuh", bsSound: "muuu" },
  pig: { emoji: "🐷", de: "Das Schwein", bs: "Svinja", deSound: "Oink oink", bsSound: "grok grok" },
  sheep: { emoji: "🐑", de: "Das Schaf", bs: "Ovca", deSound: "Määäh", bsSound: "beee" },
  horse: { emoji: "🐴", de: "Das Pferd", bs: "Konj", deSound: "Wiehiii", bsSound: "iiihaaa" },
  dog: { emoji: "🐶", de: "Der Hund", bs: "Pas", deSound: "Wau wau", bsSound: "av av" },
  cat: { emoji: "🐱", de: "Die Katze", bs: "Mačka", deSound: "Miau", bsSound: "mjau" },
  duck: { emoji: "🦆", de: "Die Ente", bs: "Patka", deSound: "Quak quak", bsSound: "kva kva" },
  rooster: { emoji: "🐓", de: "Der Hahn", bs: "Pijetao", deSound: "Kikeriki", bsSound: "kukuriku" },
  lion: { emoji: "🦁", de: "Der Löwe", bs: "Lav", deSound: "Rooaar", bsSound: "rrraaa" },
  elephant: { emoji: "🐘", de: "Der Elefant", bs: "Slon", deSound: "Törööö", bsSound: "tutuuu" },
  monkey: { emoji: "🐵", de: "Der Affe", bs: "Majmun", deSound: "Uh uh ah ah", bsSound: "u u a a" },
  owl: { emoji: "🦉", de: "Die Eule", bs: "Sova", deSound: "Huhu", bsSound: "hu hu" },
  frog: { emoji: "🐸", de: "Der Frosch", bs: "Žaba", deSound: "Quak", bsSound: "kre kre" },
  bee: { emoji: "🐝", de: "Die Biene", bs: "Pčela", deSound: "Summ summ", bsSound: "bzzz" },
  snake: { emoji: "🐍", de: "Die Schlange", bs: "Zmija", deSound: "Zzzsss", bsSound: "sssss" },
  mouse: { emoji: "🐭", de: "Die Maus", bs: "Miš", deSound: "Piep piep", bsSound: "pi pi" },
};

type Stage = {
  key: string;
  de: string;
  bs: string;
  bg: string;
  deco: string[];
  animals: AnimalName[];
  explore: boolean;
  choices: number;
};
const FARM: AnimalName[] = ["cow", "pig", "sheep", "horse", "dog", "cat", "duck", "rooster"];
const JUNGLE: AnimalName[] = ["lion", "elephant", "monkey", "owl", "frog", "bee", "snake", "mouse"];
const STAGES: Stage[] = [
  { key: "farm", de: "Bauernhof", bs: "Farma", bg: "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 40%, #86efac 40%, #22c55e 100%)", deco: ["🏡", "🌻", "🚜", "🌾"], animals: FARM, explore: true, choices: 3 },
  { key: "jungle", de: "Dschungel", bs: "Džungla", bg: "linear-gradient(180deg, #4ade80 0%, #16a34a 45%, #166534 100%)", deco: ["🌴", "🌺", "🍌", "🌿"], animals: JUNGLE, explore: true, choices: 3 },
  { key: "mix", de: "Tier-Konzert", bs: "Koncert životinja", bg: "linear-gradient(180deg, #c084fc 0%, #f0abfc 50%, #fde68a 100%)", deco: ["🎵", "🎶", "🎤", "🥁"], animals: [...FARM, ...JUNGLE], explore: false, choices: 4 },
];
const QUIZ_LEN = 8;

type Pop = { id: number; text: string; emoji: AnimalName };

const AnimalSoundsGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();
  const vp = useViewport();

  const [stageIdx, setStageIdx] = useState(0);
  const stage = STAGES[stageIdx];
  const [phase, setPhase] = useState<"explore" | "quiz" | "stageDone" | "finished">(STAGES[0].explore ? "explore" : "quiz");
  const [heard, setHeard] = useState<Set<AnimalName>>(() => new Set());
  const [active, setActive] = useState<AnimalName | null>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [wrong, setWrong] = useState<AnimalName | null>(null);
  const [confetti, setConfetti] = useState(0);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [locked, setLocked] = useState(false);

  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  // quiz order + choices for the current stage
  const quiz = useMemo(() => {
    const order = shuffle(stage.animals).slice(0, QUIZ_LEN);
    return order.map((target) => ({
      target,
      choices: shuffle([target, ...shuffle(stage.animals.filter((a) => a !== target)).slice(0, stage.choices - 1)]),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIdx]);
  const q = quiz[qIdx];

  const name = (a: AnimalName) => (lang === "de" ? ANIMALS[a].de : ANIMALS[a].bs);
  const snd = (a: AnimalName) => (lang === "de" ? ANIMALS[a].deSound : ANIMALS[a].bsSound);

  const say = (text: string) => sounds.speak(text, lang);

  // stage intro
  useEffect(() => {
    if (phase === "explore") say(lang === "de" ? `${stage.de}! Tippe auf die Tiere!` : `${stage.bs}! Tapni životinje!`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIdx]);

  // ask the quiz question: play the sound, then speak it
  const ask = () => {
    if (!q) return;
    sounds.animal(q.target);
    later(() => say(lang === "de" ? `Wer macht ${snd(q.target)}?` : `Ko kaže ${snd(q.target)}?`), 1100);
  };
  useEffect(() => {
    if (phase === "quiz") later(ask, 600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, qIdx, stageIdx]);

  const showPop = (a: AnimalName) => {
    const id = nextId.current++;
    setPops((p) => [...p, { id, text: snd(a), emoji: a }]);
    later(() => setPops((p) => p.filter((x) => x.id !== id)), 1600);
  };

  const burstAt = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const id = nextId.current++;
    setBursts((b) => [...b, { id, x: r.left + r.width / 2, y: r.top + r.height / 2 }]);
    later(() => setBursts((b) => b.filter((x) => x.id !== id)), 800);
  };

  // ---------------- explore: tap every animal ----------------
  const onExploreTap = (a: AnimalName, el: HTMLElement) => {
    sounds.animal(a);
    setActive(a);
    later(() => setActive((x) => (x === a ? null : x)), 900);
    showPop(a);
    later(() => say(lang === "de" ? `${name(a)} macht ${snd(a)}!` : `${name(a)} kaže ${snd(a)}!`), 900);
    if (!heard.has(a)) {
      const nh = new Set(heard);
      nh.add(a);
      setHeard(nh);
      burstAt(el);
      if (nh.size === stage.animals.length) {
        later(() => {
          sounds.play("fanfare");
          say(lang === "de" ? "Super! Jetzt rate mal!" : "Super! Sada pogodi!");
        }, 2600);
        later(() => setPhase("quiz"), 4600);
      }
    }
  };

  // ---------------- quiz ----------------
  const onQuizTap = (a: AnimalName, el: HTMLElement) => {
    if (locked || !q) return;
    if (a !== q.target) {
      // wrong: that animal says its own sound (still learning something)
      // lock while the hint plays so fast taps don't stack the question
      setLocked(true);
      setWrong(a);
      sounds.play("error");
      later(() => sounds.animal(a), 250);
      const who = lang === "de" ? name(a).replace(/^D/, "d") : name(a).toLowerCase();
      later(() => say(lang === "de" ? `Das ist ${who}. Hör nochmal!` : `To je ${who}. Slušaj opet!`), 1200);
      later(() => setWrong(null), 700);
      later(() => {
        setLocked(false);
        ask();
      }, 3200);
      return;
    }
    setLocked(true);
    setActive(a);
    burstAt(el);
    sounds.play("success");
    later(() => sounds.animal(a), 300);
    showPop(a);
    later(() => say(lang === "de" ? `Ja! ${name(a)} macht ${snd(a)}!` : `Da! ${name(a)} kaže ${snd(a)}!`), 1300);
    later(() => {
      setActive(null);
      setLocked(false);
      if (qIdx + 1 < quiz.length) setQIdx(qIdx + 1);
      else stageDone();
    }, 3400);
  };

  const stageDone = () => {
    const stars = stageIdx + 1;
    sounds.play("tada");
    setConfetti(Date.now());
    say(lang === "de" ? "Toll gemacht!" : "Odlično!");
    onComplete(stars, `Stage ${stars}`, { silent: stars < STAGES.length });
    setPhase(stars >= STAGES.length ? "finished" : "stageDone");
  };

  const nextStage = () => {
    const n = stageIdx + 1;
    sounds.play("whoosh");
    setStageIdx(n);
    setQIdx(0);
    setHeard(new Set());
    setPhase(STAGES[n].explore ? "explore" : "quiz");
    if (!STAGES[n].explore) say(lang === "de" ? `${STAGES[n].de}! Wer macht welches Geräusch?` : `${STAGES[n].bs}! Ko kako glasa?`);
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setStageIdx(0);
    setQIdx(0);
    setHeard(new Set());
    setPhase("explore");
    setLocked(false);
  };

  // ---------------- layout ----------------
  const list = phase === "quiz" && q ? q.choices : stage.animals;
  const n = list.length;
  const availW = Math.min(vp.w - 40, 1000);
  const availH = vp.h - (phase === "quiz" ? 320 : 255);
  let best = { cols: 2, size: 60 };
  for (let cols = 2; cols <= Math.min(n, 8); cols++) {
    const rows = Math.ceil(n / cols);
    const size = Math.min((availW - 14 * (cols - 1)) / cols, (availH - 14 * (rows - 1)) / rows, phase === "quiz" ? 200 : 170);
    if (size > best.size) best = { cols, size };
  }
  const tile = Math.floor(best.size);
  const progress = phase === "quiz" ? qIdx : heard.size;
  const total = phase === "quiz" ? quiz.length : stage.animals.length;

  return (
    <GameShell current={stageIdx + 1} total={STAGES.length} score={0} onBack={onBack}>
      <Confetti seed={confetti} emojis={stage.animals.slice(0, 5).map((a) => ANIMALS[a].emoji)} />
      <div
        style={{
          width: "100%",
          maxWidth: 1060,
          borderRadius: 28,
          padding: "14px 14px 20px",
          background: stage.bg,
          boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          userSelect: "none",
        }}
      >
        {/* decoration */}
        {stage.deco.map((d, i) => (
          <span
            key={stage.key + i}
            className="bob"
            style={{
              position: "absolute",
              fontSize: "2.2rem",
              opacity: 0.55,
              left: i % 2 ? undefined : `${4 + i * 6}%`,
              right: i % 2 ? `${4 + i * 5}%` : undefined,
              top: i < 2 ? 10 : undefined,
              bottom: i >= 2 ? 10 : undefined,
              animationDelay: `${i * 0.4}s`,
              pointerEvents: "none",
            }}
          >
            {d}
          </span>
        ))}

        {/* header: what to do + progress */}
        <div
          style={{
            zIndex: 1,
            background: "rgba(255,255,255,0.9)",
            color: "#0f172a",
            borderRadius: 99,
            padding: "8px 18px",
            fontFamily: "Fredoka One,cursive",
            fontSize: "clamp(1.1rem, 4.5vw, 1.6rem)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          {phase === "explore" && <>👆 {lang === "de" ? stage.de : stage.bs}</>}
          {phase === "quiz" && q && (
            <>
              <button
                onClick={ask}
                aria-label="repeat"
                className="glowPulse"
                style={{ fontSize: "1.6rem", background: "none", padding: 0 }}
              >
                🔊
              </button>
              {lang === "de" ? "Wer macht" : "Ko kaže"} „{snd(q.target)}"?
            </>
          )}
          {(phase === "stageDone" || phase === "finished") && <>⭐ {t.animals.great}</>}
        </div>

        {phase !== "stageDone" && phase !== "finished" && (
          <div style={{ zIndex: 1, display: "flex", gap: 4 }}>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} style={{ width: 14, height: 14, borderRadius: 99, background: i < progress ? "#facc15" : "rgba(255,255,255,0.45)" }} />
            ))}
          </div>
        )}

        {/* animals */}
        {phase !== "stageDone" && phase !== "finished" && (
          <div
            key={`${stageIdx}-${phase}-${qIdx}`}
            style={{ zIndex: 1, display: "grid", gridTemplateColumns: `repeat(${best.cols}, ${tile}px)`, gap: 14, justifyContent: "center" }}
          >
            {list.map((a, i) => {
              const isActive = active === a;
              const isHeard = heard.has(a);
              return (
                <button
                  key={a}
                  onPointerDown={(e) => (phase === "quiz" ? onQuizTap(a, e.currentTarget) : onExploreTap(a, e.currentTarget))}
                  className="zoomIn"
                  style={{
                    width: tile,
                    height: tile,
                    borderRadius: 28,
                    background: "rgba(255,255,255,0.88)",
                    border: `4px solid ${isActive ? "#22c55e" : wrong === a ? "#f97316" : "rgba(255,255,255,0.9)"}`,
                    boxShadow: isActive ? "0 0 24px rgba(34,197,94,0.8)" : "0 10px 20px rgba(0,0,0,0.2)",
                    position: "relative",
                    animationDelay: `${i * 0.05}s`,
                    touchAction: "manipulation",
                  }}
                >
                  <span
                    key={isActive ? "on" : "off"}
                    className={isActive ? "dance" : wrong === a ? "nono" : undefined}
                    style={{ display: "inline-block", fontSize: tile * 0.62, lineHeight: 1 }}
                  >
                    {ANIMALS[a].emoji}
                  </span>
                  {phase === "explore" && isHeard && <span style={{ position: "absolute", top: 4, right: 8, fontSize: tile * 0.18 }}>⭐</span>}
                  {pops
                    .filter((p) => p.emoji === a)
                    .map((p) => (
                      <span
                        key={p.id}
                        style={{
                          position: "absolute",
                          left: "50%",
                          top: -10,
                          transform: "translateX(-50%)",
                          whiteSpace: "nowrap",
                          background: "white",
                          color: "#0f172a",
                          borderRadius: 16,
                          padding: "4px 10px",
                          fontFamily: "Fredoka One,cursive",
                          fontSize: Math.max(16, tile * 0.14),
                          boxShadow: "0 6px 14px rgba(0,0,0,0.25)",
                          animation: "floatUp 1.6s ease-out forwards",
                          pointerEvents: "none",
                          zIndex: 5,
                        }}
                      >
                        🎵 {p.text}!
                      </span>
                    ))}
                </button>
              );
            })}
          </div>
        )}

        {(phase === "stageDone" || phase === "finished") && (
          <div className="pop" style={{ zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "20px 0" }}>
            <div style={{ fontSize: "clamp(3rem, 14vw, 5.5rem)", letterSpacing: 4 }} className="dance">
              {stage.animals.slice(0, 4).map((a) => ANIMALS[a].emoji).join("")}
            </div>
            <div style={{ transform: "scale(1.7)", margin: "8px 0" }}>
              <StarRating stars={stageIdx + 1} />
            </div>
            {phase === "stageDone" ? (
              <button className="btn btn-green bounce" style={{ fontSize: "1.5rem", padding: "14px 36px" }} onClick={nextStage}>
                {STAGES[stageIdx + 1].deco[0]} ➡️
              </button>
            ) : (
              <button className="btn btn-orange" style={{ fontSize: "1.4rem", padding: "14px 36px" }} onClick={restart}>
                🔄 {t.animals.again}
              </button>
            )}
          </div>
        )}
      </div>

      {bursts.map((b) => (
        <div key={b.id} style={{ position: "fixed", left: 0, top: 0, pointerEvents: "none", zIndex: 50 }}>
          <Burst x={b.x} y={b.y} emoji="🎵" count={8} radius={80} />
        </div>
      ))}
    </GameShell>
  );
};

export default AnimalSoundsGame;
