import React, { useEffect, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";

type Props = { onComplete: (stars: number, detail: string) => void; onBack: () => void };

type Balloon = { id: number; x: number; color: string; friend: string; dur: number; size: number; swayDur: number };
type Burst = { id: number; x: number; y: number; color: string; n: number };

const COLORS = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];
const FRIENDS = ["🦖", "🦕", "🤖", "🐣", "🐶", "🐱", "🐸", "🦄", "🐙", "🐰", "🐻", "🐼", "🐵", "🐧"];
const GOALS = [5, 8, 10];

const NUMBERS = {
  de: ["Eins", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun", "Zehn"],
  bs: ["Jedan", "Dva", "Tri", "Četiri", "Pet", "Šest", "Sedam", "Osam", "Devet", "Deset"],
};

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

const BalloonGame: React.FC<Props> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();

  const [vw, setVw] = useState(() => window.innerWidth);
  const [vh, setVh] = useState(() => window.innerHeight);
  useEffect(() => {
    const onResize = () => {
      setVw(window.innerWidth);
      setVh(window.innerHeight);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const stageW = Math.min(720, vw - 36);
  const stageH = Math.max(420, Math.min(640, vh - 150));
  const balloonSize = stageW < 420 ? 84 : 104;

  const [roundIdx, setRoundIdx] = useState(0);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [parade, setParade] = useState<string[]>([]);
  const [phase, setPhase] = useState<"play" | "roundDone" | "finished">("play");

  const goal = GOALS[roundIdx];
  const nextId = useRef(1);
  const countRef = useRef(0); // sync counter => two fast taps can't get the same number
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // spawn balloons while playing
  useEffect(() => {
    if (phase !== "play") return;
    const spawn = () => {
      setBalloons((prev) => {
        if (prev.length >= 6) return prev;
        // keep balloons apart: pick an x far from the newest ones
        const maxX = Math.max(10, 97 - ((balloonSize * 1.1) / stageW) * 100);
        let x = 0;
        for (let tries = 0; tries < 6; tries++) {
          x = 2 + Math.random() * (maxX - 2);
          if (prev.slice(-2).every((b) => Math.abs(b.x - x) > 18)) break;
        }
        return [
          ...prev,
          {
            id: nextId.current++,
            x,
            color: pick(COLORS),
            friend: pick(FRIENDS),
            dur: 7 + Math.random() * 3 - roundIdx * 0.6,
            size: balloonSize * (0.9 + Math.random() * 0.2),
            swayDur: 1.4 + Math.random() * 1.2,
          },
        ];
      });
    };
    spawn();
    const id = window.setInterval(spawn, 950);
    return () => window.clearInterval(id);
  }, [phase, roundIdx, balloonSize, stageW]);

  useEffect(() => {
    if (phase === "play") sounds.speak(lang === "de" ? `Lass ${goal} Ballons platzen!` : `Pucaj ${goal} balona!`, lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIdx, phase === "play"]);

  const popBalloon = (e: React.PointerEvent, b: Balloon) => {
    if (phase !== "play") return;
    const stage = (e.currentTarget as HTMLElement).closest("[data-stage]") as HTMLElement | null;
    const r = stage?.getBoundingClientRect();
    const x = r ? e.clientX - r.left : 0;
    const y = r ? e.clientY - r.top : 0;

    setBalloons((prev) => prev.filter((p) => p.id !== b.id));

    if (countRef.current >= goal) return;
    const count = ++countRef.current;

    setParade((p) => [...p, b.friend]);
    const burst = { id: b.id, x, y, color: b.color, n: count };
    setBursts((prev) => [...prev, burst]);
    later(() => setBursts((prev) => prev.filter((p) => p.id !== burst.id)), 900);

    sounds.play("pop");
    sounds.note(count - 1);
    sounds.speak(NUMBERS[lang][count - 1], lang);
    if (navigator.vibrate) navigator.vibrate(30);

    if (count === goal) {
      setPhase("roundDone");
      setBalloons([]);
      later(() => {
        sounds.play("fanfare");
        sounds.speak(lang === "de" ? `Super! ${goal} Freunde!` : `Bravo! ${goal} prijatelja!`, lang);
      }, 700);

      if (roundIdx >= GOALS.length - 1) {
        later(() => {
          setPhase("finished");
          onCompleteRef.current(3, `Popped ${GOALS.reduce((a, c) => a + c, 0)} balloons`);
        }, 2600);
      } else {
        later(() => {
          setRoundIdx((i) => i + 1);
          countRef.current = 0;
          setParade([]);
          setPhase("play");
        }, 3200);
      }
    }
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setRoundIdx(0);
    countRef.current = 0;
    setParade([]);
    setBalloons([]);
    setBursts([]);
    setPhase("play");
  };

  const slotW = Math.min(64, (stageW - 20) / goal);

  return (
    <GameShell current={roundIdx + 1} total={GOALS.length} score={0} onBack={onBack}>
      <div
        data-stage
        style={{
          width: stageW,
          height: stageH,
          margin: "0 auto",
          borderRadius: 28,
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(180deg, #38bdf8 0%, #7dd3fc 45%, #e0f2fe 100%)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
          userSelect: "none",
          touchAction: "manipulation",
        }}
      >
        {/* drifting clouds */}
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 30 + i * 90,
              left: 0,
              width: "100%",
              fontSize: i ? "3rem" : "4rem",
              opacity: 0.85,
              animation: `drift ${38 + i * 14}s linear infinite`,
              animationDelay: `${-i * 12}s`,
              pointerEvents: "none",
            }}
          >
            ☁️
          </div>
        ))}

        {/* goal counter */}
        <div
          style={{
            position: "absolute",
            top: 12,
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(255,255,255,0.85)",
            borderRadius: 99,
            padding: "6px 18px",
            fontFamily: "Fredoka One,cursive",
            fontSize: "1.6rem",
            color: "#0f172a",
            zIndex: 3,
            pointerEvents: "none",
          }}
        >
          🎈 {parade.length} / {goal}
        </div>

        {/* balloons */}
        {balloons.map((b) => (
          <div
            key={b.id}
            onAnimationEnd={(e) => {
              if (e.animationName === "rise") setBalloons((prev) => prev.filter((p) => p.id !== b.id));
            }}
            style={
              {
                position: "absolute",
                left: `${b.x}%`,
                top: stageH,
                width: b.size,
                zIndex: 2,
                "--rise": `${-(stageH + b.size * 2.2)}px`,
                animation: `rise ${b.dur}s linear forwards`,
                willChange: "transform",
              } as React.CSSProperties
            }
          >
            <div
              onPointerDown={(e) => popBalloon(e, b)}
              style={{
                animation: `sway ${b.swayDur}s ease-in-out infinite alternate`,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                touchAction: "manipulation",
              }}
            >
              <div
                style={{
                  width: b.size,
                  height: b.size * 1.2,
                  borderRadius: "50% 50% 48% 48% / 55% 55% 45% 45%",
                  background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.75) 0 8%, transparent 22%), ${b.color}`,
                  boxShadow: `inset -10px -14px 0 rgba(0,0,0,0.12), 0 10px 18px rgba(0,0,0,0.15)`,
                  display: "grid",
                  placeItems: "center",
                  fontSize: b.size * 0.42,
                }}
              >
                <span style={{ opacity: 0.6, filter: "saturate(0.6)" }}>{b.friend}</span>
              </div>
              <div
                style={{
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid transparent",
                  borderRight: "8px solid transparent",
                  borderBottom: `10px solid ${b.color}`,
                  marginTop: -3,
                }}
              />
              <div style={{ width: 2, height: b.size * 0.55, background: "rgba(15,23,42,0.45)" }} />
            </div>
          </div>
        ))}

        {/* pop bursts + big number */}
        {bursts.map((bu) => (
          <div key={bu.id} style={{ position: "absolute", left: bu.x, top: bu.y, zIndex: 4, pointerEvents: "none" }}>
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return (
                <span
                  key={i}
                  style={
                    {
                      position: "absolute",
                      left: -7,
                      top: -7,
                      width: 14,
                      height: 14,
                      borderRadius: 99,
                      background: i % 2 ? bu.color : "#ffe66d",
                      "--bx": `${Math.cos(a) * 70}px`,
                      "--by": `${Math.sin(a) * 70}px`,
                      animation: "burst 0.6s ease-out forwards",
                    } as React.CSSProperties
                  }
                />
              );
            })}
            <span
              style={{
                position: "absolute",
                left: -40,
                top: -50,
                width: 80,
                textAlign: "center",
                fontFamily: "Fredoka One,cursive",
                fontSize: "3.4rem",
                color: "white",
                WebkitTextStroke: "3px #0f172a",
                animation: "floatUp 0.9s ease-out forwards",
              }}
            >
              {bu.n}
            </span>
          </div>
        ))}

        {/* parade of freed friends on the grass */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 96,
            background: "linear-gradient(180deg, #4ade80, #16a34a)",
            borderTop: "4px solid #22c55e",
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
            gap: 2,
            paddingBottom: 6,
            zIndex: 3,
          }}
        >
          {Array.from({ length: goal }, (_, i) => (
            <div key={i} style={{ width: slotW, textAlign: "center" }}>
              <div
                className={phase !== "play" ? "dance" : parade[i] ? "pop" : undefined}
                style={{ fontSize: slotW * 0.7, lineHeight: 1.1, opacity: parade[i] ? 1 : 0.2, animationDelay: `${i * 0.06}s` }}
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
            className="pulse"
            style={{
              position: "absolute",
              top: 70,
              width: "100%",
              textAlign: "center",
              fontFamily: "Fredoka One,cursive",
              fontSize: "1.5rem",
              color: "#0f172a",
              pointerEvents: "none",
              zIndex: 3,
            }}
          >
            👆 {t.balloons.tapHint}
          </div>
        )}

        {phase === "roundDone" && (
          <div
            className="pop"
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              zIndex: 5,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                fontFamily: "Fredoka One,cursive",
                fontSize: "7rem",
                color: "#ffe66d",
                WebkitTextStroke: "4px #0f172a",
                marginBottom: 90,
              }}
            >
              {goal}!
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
              background: "rgba(255,255,255,0.55)",
              zIndex: 6,
              paddingBottom: 90,
            }}
          >
            <div style={{ fontSize: "4rem" }}>🎉</div>
            <h2 style={{ color: "#0f172a", fontSize: "2.1rem" }}>{t.balloons.great}</h2>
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
