import React, { useEffect, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { publicUrl } from "../assets/url";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { useViewport } from "../utils/viewport";

type Props = { onComplete: (stars: number, detail: string) => void; onBack: () => void };

type CarChoice = "optimus" | "bumblebee";
type Item = { id: number; lane: number; y: number };
type Phase = "pick" | "running" | "over";
type Rect = { x: number; y: number; w: number; h: number };

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function rectsOverlap(a: Rect, b: Rect) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

const LANES = 3;
const LIVES = 3;
const HIT_INVULN_MS = 1400;
const NITRO_MS = 1600;
const SPAWN_OBS_MS = 1100;
const SPAWN_NITRO_MS = 2800;

// 3rd star = finish line 🏁 => the run is WON there (not endless)
const STAR_THRESHOLDS = [800, 2000, 3600];
const FINISH = STAR_THRESHOLDS[2];
const starsFromScore = (d: number) => (d >= STAR_THRESHOLDS[2] ? 3 : d >= STAR_THRESHOLDS[1] ? 2 : d >= STAR_THRESHOLDS[0] ? 1 : 0);

// vw / vh = usable size (safe areas already removed)
function layoutFor(vw: number, vh: number) {
  const isMobile = vw < 860;
  // phone in landscape: steering buttons go left/right of the road
  const side = vw > vh && vh < 620;
  const btnW = side ? clamp(vw * 0.15, 84, 150) : 0;
  const sidePad = 28; // .screen horizontal padding + border
  const stageW = side
    ? Math.min(560, vw - sidePad - 2 * (btnW + 12))
    : Math.min(isMobile ? 600 : 760, vw - sidePad - 8);
  // header ~70px, buttons ~110px (stacked layout)
  const stageH = side ? clamp(vh - 115, 220, 560) : clamp(vh - 260, 320, 640);
  const roadPad = stageW < 400 ? 12 : 22;
  const roadW = stageW - roadPad * 2;
  const laneW = roadW / LANES;
  const carW = Math.min(isMobile ? 94 : 100, laneW * 0.8, stageH * 0.18);
  const carH = carW * 1.4;
  const obW = Math.min(isMobile ? 84 : 90, laneW * 0.75, stageH * 0.16);
  const pickW = Math.min(isMobile ? 70 : 76, laneW * 0.65, stageH * 0.14);
  const carY = stageH - carH - Math.max(14, stageH * 0.05);
  return { isMobile, side, btnW, stageW, stageH, roadPad, roadW, laneW, carW, carH, obW, pickW, carY };
}
type Layout = ReturnType<typeof layoutFor>;

const laneCenter = (L: Layout, lane: number) => L.roadPad + lane * L.laneW + L.laneW / 2;

const RunnerGame: React.FC<Props> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();

  const viewport = useViewport();
  const L = layoutFor(viewport.w, viewport.h);
  const layoutRef = useRef(L);
  layoutRef.current = L;

  const [choice, setChoice] = useState<CarChoice | null>(null);
  const [phase, setPhase] = useState<Phase>("pick");
  const phaseRef = useRef<Phase>("pick");
  phaseRef.current = phase;
  const [lastStars, setLastStars] = useState(0);
  const [won, setWon] = useState(false);
  // "Nochmal" appears only after the stars are saved + celebrated (restarting fast used to lose them)
  const [canRestart, setCanRestart] = useState(false);

  // All per-frame game state lives in a ref => one render per frame, no effect re-subscribing
  const g = useRef({
    targetLane: 1,
    laneX: 1,
    obstacles: [] as Item[],
    pickups: [] as Item[],
    distance: 0,
    nitroMs: 0,
    invulnMs: 0,
    lives: LIVES,
    lastObs: 0,
    lastNitro: 0,
    nextId: 1,
    starPopMs: 0,
  });
  const [, setFrame] = useState(0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Stars earned but not yet handed to the app (saved at game end, or when leaving mid-run)
  const pendingStars = useRef(0);
  const completeTimer = useRef<number | null>(null);
  const flushStars = () => {
    if (completeTimer.current) window.clearTimeout(completeTimer.current);
    completeTimer.current = null;
    const earned = pendingStars.current;
    pendingStars.current = 0;
    if (earned > 0) onCompleteRef.current(earned, "Distance: " + Math.round(g.current.distance));
  };
  useEffect(
    () => () => {
      // leaving the game (Back) => never lose stars already driven
      if (phaseRef.current === "running") pendingStars.current = starsFromScore(g.current.distance);
      flushStars();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const optimusImg = publicUrl("images/optimus-top.png");
  const bumbleImg = publicUrl("images/bumblebee-top.png");
  const obstacleImg = publicUrl("images/obstacle.png");
  const nitroImg = publicUrl("images/nitro.png");
  const carImg = choice === "bumblebee" ? bumbleImg : optimusImg;

  const move = (dir: -1 | 1) => {
    if (phaseRef.current !== "running") return;
    const s = g.current;
    s.targetLane = clamp(s.targetLane + dir, 0, LANES - 1);
  };

  const startGame = (c: CarChoice) => {
    const now = performance.now();
    g.current = {
      targetLane: 1,
      laneX: 1,
      obstacles: [],
      pickups: [],
      distance: 0,
      nitroMs: 0,
      invulnMs: 0,
      lives: LIVES,
      // first obstacle after ~0.6s, first nitro after ~1.5s
      lastObs: now - SPAWN_OBS_MS + 600,
      lastNitro: now - SPAWN_NITRO_MS + 1500,
      nextId: 1,
      starPopMs: 0,
    };
    setWon(false);
    setCanRestart(false);
    setChoice(c);
    setPhase("running");
  };

  const restart = () => {
    if (!choice) return;
    if (phaseRef.current === "over" && !canRestart) return;
    startGame(choice);
  };

  // Keyboard: registered once, reads refs
  const restartRef = useRef(restart);
  restartRef.current = restart;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.key === "ArrowLeft" || k === "a") {
        e.preventDefault();
        move(-1);
      } else if (e.key === "ArrowRight" || k === "d") {
        e.preventDefault();
        move(1);
      } else if (k === "r") {
        e.preventDefault();
        restartRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Game loop
  useEffect(() => {
    if (phase !== "running") return;

    let raf = 0;
    let last = performance.now();

    const finish = (win: boolean) => {
      const s = g.current;
      const earned = win ? 3 : starsFromScore(s.distance);
      setLastStars(earned);
      setWon(win);
      setPhase("over");
      phaseRef.current = "over";
      if (win) {
        sounds.play("fanfare");
        sounds.speak(lang === "de" ? "Ziel! Super gefahren!" : "Cilj! Super vožnja!", lang);
      }
      pendingStars.current = earned;
      // short pause so the kid sees the crash / finish, then save + celebrate
      completeTimer.current = window.setTimeout(() => {
        flushStars();
        setCanRestart(true);
      }, 1000);
    };

    const step = (now: number) => {
      const dt = clamp(now - last, 0, 50);
      last = now;
      const f = dt / 16.67; // 1.0 at 60fps
      const s = g.current;
      const Lc = layoutRef.current;

      // Snappy, frame-rate independent lane change (~100ms)
      s.laneX += (s.targetLane - s.laneX) * (1 - Math.exp(-dt / 40));
      if (Math.abs(s.targetLane - s.laneX) < 0.01) s.laneX = s.targetLane;

      const base = 3.6 + clamp(Math.floor(s.distance / 600) * 0.2, 0, 2.6);
      const speed = (s.nitroMs > 0 ? base * 1.6 : base) * f;

      // Spawning (max 2 obstacles on screen => a free lane always exists); clear road before the finish
      const nearFinish = FINISH - s.distance < Lc.stageH + 150;
      if (!nearFinish && now - s.lastObs > SPAWN_OBS_MS) {
        s.lastObs = now;
        const alive = s.obstacles.filter((o) => o.y < Lc.stageH);
        if (alive.length < 2) {
          const used = new Set(alive.filter((o) => o.y < Lc.stageH * 0.5).map((o) => o.lane));
          // don't drop a roadblock on top of a nitro that just appeared
          s.pickups.filter((p) => p.y < 120).forEach((p) => used.add(p.lane));
          const free = [0, 1, 2].filter((l) => !used.has(l));
          const lane = free[Math.floor(Math.random() * free.length)] ?? 1;
          s.obstacles.push({ id: s.nextId++, lane, y: -Lc.obW - 18 });
        }
      }
      if (!nearFinish && now - s.lastNitro > SPAWN_NITRO_MS) {
        s.lastNitro = now;
        if (s.pickups.length === 0 && Math.random() < 0.8) {
          const recent = s.obstacles.filter((o) => o.y < 120).map((o) => o.lane);
          const free = [0, 1, 2].filter((l) => !recent.includes(l));
          const lane = free[Math.floor(Math.random() * free.length)] ?? 1;
          s.pickups.push({ id: s.nextId++, lane, y: -Lc.pickW - 26 });
        }
      }

      for (const o of s.obstacles) o.y += speed;
      for (const p of s.pickups) p.y += speed;
      s.obstacles = s.obstacles.filter((o) => o.y < Lc.stageH + 40);
      s.pickups = s.pickups.filter((p) => p.y < Lc.stageH + 40);

      // Forgiving hitbox (small hands, small reactions)
      const shrink = 0.2;
      const carX = laneCenter(Lc, s.laneX) - Lc.carW / 2;
      const car: Rect = {
        x: carX + Lc.carW * shrink,
        y: Lc.carY + Lc.carH * shrink,
        w: Lc.carW * (1 - 2 * shrink),
        h: Lc.carH * (1 - 2 * shrink),
      };
      const obRect = (o: Item): Rect => ({ x: laneCenter(Lc, o.lane) - Lc.obW / 2, y: o.y, w: Lc.obW, h: Lc.obW });
      const pickRect = (p: Item): Rect => ({ x: laneCenter(Lc, p.lane) - Lc.pickW / 2, y: p.y, w: Lc.pickW, h: Lc.pickW });

      if (s.invulnMs <= 0) {
        const hit = s.obstacles.find((o) => rectsOverlap(car, obRect(o)));
        if (hit) {
          s.obstacles = s.obstacles.filter((o) => o !== hit);
          s.lives -= 1;
          s.invulnMs = HIT_INVULN_MS;
          sounds.play("error");
          if (navigator.vibrate) navigator.vibrate(120);
        }
      }

      const got = s.pickups.find((p) => rectsOverlap(car, pickRect(p)));
      if (got) {
        s.pickups = s.pickups.filter((p) => p !== got);
        s.nitroMs = NITRO_MS;
        sounds.play("success");
      }

      const prevStars = starsFromScore(s.distance);
      s.distance += speed;
      if (starsFromScore(s.distance) > prevStars && s.distance < FINISH) {
        sounds.play("fanfare");
        s.starPopMs = 1300;
      }
      s.nitroMs = Math.max(0, s.nitroMs - dt);
      s.invulnMs = Math.max(0, s.invulnMs - dt);
      s.starPopMs = Math.max(0, s.starPopMs - dt);

      if (s.distance >= FINISH) {
        s.distance = FINISH;
        setFrame((n) => (n + 1) % 1_000_000);
        finish(true);
        return;
      }

      setFrame((n) => (n + 1) % 1_000_000);

      if (s.lives <= 0) {
        finish(false);
        return;
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const s = g.current;
  const scoreNow = Math.round(s.distance);
  const liveStars = starsFromScore(s.distance);
  const carLeft = laneCenter(L, s.laneX) - L.carW / 2;
  const blink = s.invulnMs > 0 && Math.floor(s.invulnMs / 120) % 2 === 0;
  const progress = clamp(s.distance / FINISH, 0, 1);
  // finish line scrolls in and reaches the car exactly at FINISH
  const finishY = L.carY - (FINISH - s.distance);

  // Tap left / right half of the road to steer (easier for toddlers than small buttons)
  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== "running") return;
    const r = e.currentTarget.getBoundingClientRect();
    move(e.clientX - r.left < r.width / 2 ? -1 : 1);
  };

  const carButton = (c: CarChoice, img: string, name: string) => (
    <button
      onClick={() => startGame(c)}
      style={{
        display: "flex",
        flexDirection: L.isMobile ? "row" : "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        padding: 18,
        borderRadius: 22,
        border: `3px solid ${c === "optimus" ? "rgba(239,68,68,0.6)" : "rgba(255,230,109,0.6)"}`,
        background: "rgba(255,255,255,0.06)",
        color: "white",
        fontWeight: 900,
        fontSize: "1.3rem",
      }}
    >
      <img src={img} alt={name} className="bounce" style={{ width: 120, height: 120, objectFit: "contain" }} draggable={false} />
      {name}
    </button>
  );

  const bigBtn = (color: string): React.CSSProperties => ({
    flex: L.side ? undefined : 1,
    width: L.side ? L.btnW : undefined,
    height: L.side ? L.stageH : undefined,
    minHeight: L.side ? undefined : clamp(viewport.h * 0.12, 80, 120),
    borderRadius: 24,
    fontWeight: 900,
    fontSize: "2.4rem",
    border: `3px solid ${color}88`,
    background: `linear-gradient(180deg, ${color}44, rgba(255,255,255,0.06))`,
    color: "white",
    boxShadow: "0 16px 30px rgba(0,0,0,0.35)",
    touchAction: "manipulation",
    userSelect: "none",
  });

  return (
    <GameShell current={scoreNow} total={FINISH} score={0} onBack={onBack}>
      <div style={{ width: "100%", maxWidth: 1100, margin: "0 auto" }}>
        {phase === "pick" && (
          <div
            style={{
              maxWidth: L.stageW,
              margin: "0 auto",
              borderRadius: 22,
              border: "2px solid rgba(255,255,255,0.14)",
              background: "linear-gradient(180deg, rgba(30,41,59,0.95), rgba(2,6,23,0.95))",
              boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
              padding: 18,
            }}
          >
            <h2 style={{ textAlign: "center", color: "#ffe66d", marginBottom: 14 }}>{t.runner.pick}</h2>
            <div style={{ display: "grid", gridTemplateColumns: L.isMobile ? "1fr" : "1fr 1fr", gap: 14 }}>
              {carButton("optimus", optimusImg, "Optimus Prime")}
              {carButton("bumblebee", bumbleImg, "Bumblebee")}
            </div>
            <p style={{ textAlign: "center", color: "#7a8fa6", marginTop: 14 }}>{t.runner.desc}</p>
          </div>
        )}

        {phase !== "pick" && (
          <div
            style={{
              display: "flex",
              flexDirection: L.side ? "row" : "column",
              alignItems: "center",
              justifyContent: "center",
              gap: L.side ? 12 : 0,
            }}
          >
            {L.side && (
              <button onPointerDown={() => move(-1)} style={bigBtn("#ffe66d")} aria-label="left">
                ⬅️
              </button>
            )}
            <div
              onPointerDown={onStagePointerDown}
              style={{
                width: L.stageW,
                height: L.stageH,
                borderRadius: 22,
                border: "2px solid rgba(255,255,255,0.14)",
                background: "linear-gradient(180deg, #14532d, #052e16)",
                boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
                position: "relative",
                overflow: "hidden",
                margin: L.side ? 0 : "0 auto",
                flexShrink: 0,
                touchAction: "manipulation",
                userSelect: "none",
              }}
            >
              {/* road */}
              <div
                style={{
                  position: "absolute",
                  left: L.roadPad,
                  top: 0,
                  width: L.roadW,
                  height: "100%",
                  background: "linear-gradient(180deg, #475569, #334155)",
                  borderLeft: "5px solid #e2e8f0",
                  borderRight: "5px solid #e2e8f0",
                }}
              />
              {/* scrolling lane dashes => feeling of speed */}
              {[1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: L.roadPad + i * L.laneW - 3,
                    top: 0,
                    width: 6,
                    height: "100%",
                    backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.75) 50%, transparent 50%)",
                    backgroundSize: "6px 64px",
                    backgroundPositionY: s.distance % 64,
                  }}
                />
              ))}

              {/* finish line 🏁 */}
              {finishY > -40 && (
                <div
                  style={{
                    position: "absolute",
                    left: L.roadPad,
                    top: 0,
                    width: L.roadW,
                    height: 30,
                    transform: `translate3d(0, ${finishY}px, 0)`,
                    background: "repeating-conic-gradient(#f8fafc 0 25%, #0f172a 0 50%) 0 0 / 30px 30px",
                    boxShadow: "0 6px 14px rgba(0,0,0,0.35)",
                  }}
                >
                  <span style={{ position: "absolute", left: -6, top: -34, fontSize: "2rem" }}>🏁</span>
                  <span style={{ position: "absolute", right: -6, top: -34, fontSize: "2rem" }}>🏁</span>
                </div>
              )}

              {s.obstacles.map((o) => (
                <div
                  key={o.id}
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    transform: `translate3d(${laneCenter(L, o.lane) - L.obW / 2}px, ${o.y}px, 0)`,
                    width: L.obW,
                    height: L.obW,
                    borderRadius: 18,
                    overflow: "hidden",
                    border: "2px solid rgba(255,255,255,0.14)",
                    background: "rgba(249,115,22,0.35)",
                    boxShadow: "0 14px 28px rgba(0,0,0,0.35)",
                    display: "grid",
                    placeItems: "center",
                    fontSize: L.obW * 0.55,
                  }}
                >
                  🚧
                  <img
                    src={obstacleImg}
                    alt=""
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                    draggable={false}
                    onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
                  />
                </div>
              ))}

              {s.pickups.map((p) => (
                <div
                  key={p.id}
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    transform: `translate3d(${laneCenter(L, p.lane) - L.pickW / 2}px, ${p.y}px, 0)`,
                    width: L.pickW,
                    height: L.pickW,
                    borderRadius: 18,
                    overflow: "hidden",
                    border: "2px solid rgba(56,189,248,0.55)",
                    background: "rgba(56,189,248,0.25)",
                    boxShadow: "0 0 18px rgba(56,189,248,0.55)",
                    display: "grid",
                    placeItems: "center",
                    fontSize: L.pickW * 0.55,
                  }}
                >
                  ⚡
                  <img
                    src={nitroImg}
                    alt=""
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                    draggable={false}
                    onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
                  />
                </div>
              ))}

              {/* car */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  transform: `translate3d(${carLeft}px, ${L.carY}px, 0) rotate(${(s.targetLane - s.laneX) * 10}deg)`,
                  width: L.carW,
                  height: L.carH,
                  opacity: blink ? 0.35 : 1,
                  filter: phase === "over" ? "drop-shadow(0 0 16px rgba(239,68,68,0.9))" : "drop-shadow(0 14px 18px rgba(0,0,0,0.5))",
                  willChange: "transform",
                }}
              >
                <img src={carImg} alt="car" style={{ width: "100%", height: "100%", objectFit: "contain" }} draggable={false} />
                {s.nitroMs > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      left: L.carW / 2 - 18,
                      top: L.carH - 6,
                      width: 36,
                      height: 56,
                      borderRadius: 999,
                      background:
                        "radial-gradient(circle at 50% 20%, rgba(255,230,109,0.95), rgba(255,119,0,0.75) 45%, rgba(255,0,0,0.0) 72%)",
                    }}
                  />
                )}
              </div>

              {/* HUD: lives + stars + road progress to the finish */}
              <div
                style={{
                  position: "absolute",
                  top: 8,
                  left: 10,
                  right: 10,
                  display: "flex",
                  flexWrap: "wrap",
                  rowGap: 8,
                  justifyContent: "space-between",
                  alignItems: "center",
                  pointerEvents: "none",
                }}
              >
                <div style={{ fontSize: "1.6rem", letterSpacing: 2 }}>
                  {Array.from({ length: LIVES }, (_, i) => (
                    <span key={i} style={{ filter: i < s.lives ? "none" : "grayscale(1) opacity(0.3)" }}>
                      ❤️
                    </span>
                  ))}
                </div>
                <div style={{ background: "rgba(0,0,0,0.35)", borderRadius: 99, padding: "4px 10px" }}>
                  <StarRating stars={liveStars} />
                </div>
                <div
                  style={{
                    position: "relative",
                    flexBasis: "100%",
                    height: 14,
                    borderRadius: 99,
                    background: "rgba(0,0,0,0.4)",
                    border: "2px solid rgba(255,255,255,0.25)",
                  }}
                >
                  <div
                    style={{
                      width: `${progress * 100}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #ffe66d, #22c55e)",
                    }}
                  />
                  {STAR_THRESHOLDS.slice(0, 2).map((th, i) => (
                    <span
                      key={th}
                      style={{
                        position: "absolute",
                        left: `${(th / FINISH) * 100}%`,
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                        fontSize: "1.05rem",
                        filter: liveStars > i ? "none" : "grayscale(1) opacity(0.6)",
                      }}
                    >
                      ⭐
                    </span>
                  ))}
                  <span style={{ position: "absolute", right: -6, top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem" }}>🏁</span>
                </div>
              </div>

              {/* big star pops up when a star is earned */}
              {s.starPopMs > 0 && (
                <div
                  className="pop"
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: "22%",
                    textAlign: "center",
                    fontSize: "5.5rem",
                    pointerEvents: "none",
                    filter: "drop-shadow(0 0 18px rgba(255,230,109,0.9))",
                  }}
                >
                  ⭐
                </div>
              )}

              {phase === "over" && (
                <div
                  className="pop"
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: L.stageH < 360 ? 8 : 16,
                    background: "rgba(2,6,23,0.72)",
                  }}
                >
                  <div style={{ fontSize: L.stageH < 360 ? "2.6rem" : "4rem" }}>{won ? "🏁" : lastStars > 0 ? "🏆" : "💥"}</div>
                  <h2 style={{ color: "#ffe66d", fontSize: L.stageH < 360 ? "1.6rem" : "2.2rem", textAlign: "center" }}>
                    {won ? t.runner.finish : lastStars > 0 ? t.runner.great : t.runner.gameOver}
                  </h2>
                  <div style={{ transform: "scale(1.6)", margin: "4px 0" }}>
                    <StarRating stars={lastStars} />
                  </div>
                  {canRestart && (
                    <>
                      <button className="btn btn-yellow pop" style={{ fontSize: "1.5rem", padding: "14px 38px" }} onClick={restart}>
                        🔄 {t.runner.again}
                      </button>
                      <button className="btn btn-muted" onClick={() => setPhase("pick")}>
                        🚗 {lang === "de" ? "Auto wechseln" : "Promijeni auto"}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {L.side ? (
              <button onPointerDown={() => move(1)} style={bigBtn("#38bdf8")} aria-label="right">
                ➡️
              </button>
            ) : (
              <div style={{ marginTop: 12, display: "flex", gap: 12, width: L.stageW, paddingBottom: 4 }}>
                <button onPointerDown={() => move(-1)} style={bigBtn("#ffe66d")} aria-label="left">
                  ⬅️
                </button>
                <button onPointerDown={() => move(1)} style={bigBtn("#38bdf8")} aria-label="right">
                  ➡️
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </GameShell>
  );
};

export default RunnerGame;
