import React, { useEffect, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { Burst } from "../components/Effects";
import { publicUrl } from "../assets/url";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { useViewport } from "../utils/viewport";
import type { GameProps } from "../App";

type CarChoice = "optimus" | "bumblebee";
type Item = { id: number; lane: number; y: number };
type Deco = { id: number; side: 0 | 1; y: number; emoji: string; size: number };
type Phase = "pick" | "running" | "over";
type Rect = { x: number; y: number; w: number; h: number };

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const rectsOverlap = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const LANES = 3;
const LIVES = 5;
const HIT_INVULN_MS = 1600;
const NITRO_MS = 1800;
const SPAWN_OBS_MS = 1300;
const SPAWN_NITRO_MS = 5000;
const SPAWN_GEMS_MS = 2600;

// A long trip through 3 zones. Each zone end = 1 star (saved immediately). Zone 3 end = finish line 🏁
const ZONE_LEN = 16000;
const FINISH = ZONE_LEN * 3;
const ZONES = [
  {
    icon: "🏙️",
    de: "Stadt",
    bs: "Grad",
    grass: "linear-gradient(180deg, #16a34a, #14532d)",
    road: "linear-gradient(180deg, #475569, #334155)",
    deco: ["🌳", "🏠", "🌲", "🏡", "🌳", "🏢"],
    obstacle: "🚧",
    useImg: true,
    dark: false,
  },
  {
    icon: "🏜️",
    de: "Wüste",
    bs: "Pustinja",
    grass: "linear-gradient(180deg, #fbbf24, #b45309)",
    road: "linear-gradient(180deg, #78716c, #57534e)",
    deco: ["🌵", "🪨", "🌴", "🐪", "🌵"],
    obstacle: "🪨",
    useImg: false,
    dark: false,
  },
  {
    icon: "🌙",
    de: "Nacht",
    bs: "Noć",
    grass: "linear-gradient(180deg, #1e1b4b, #0f172a)",
    road: "linear-gradient(180deg, #1f2937, #111827)",
    deco: ["🌲", "🏮", "🌲", "🦉", "🍄"],
    obstacle: "🚧",
    useImg: true,
    dark: true,
  },
];
const zoneAt = (d: number) => clamp(Math.floor(d / ZONE_LEN), 0, ZONES.length - 1);
const starsAt = (d: number) => clamp(Math.floor(d / ZONE_LEN), 0, 3);

// vw / vh = usable size (safe areas already removed)
function layoutFor(vw: number, vh: number) {
  const isMobile = vw < 860;
  // phone in landscape: steering buttons go left/right of the road
  const side = vw > vh && vh < 620;
  const btnW = side ? clamp(vw * 0.15, 84, 150) : 0;
  const sidePad = 28;
  const stageW = side ? Math.min(600, vw - sidePad - 2 * (btnW + 12)) : Math.min(isMobile ? 620 : 780, vw - sidePad - 8);
  const stageH = side ? clamp(vh - 115, 220, 560) : clamp(vh - 270, 320, 660);
  const roadPad = clamp(stageW * 0.13, 30, 90); // verge with trees / cacti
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

const freshState = (now: number) => ({
  targetLane: 1,
  laneX: 1,
  obstacles: [] as Item[],
  pickups: [] as Item[],
  gems: [] as Item[],
  hearts: [] as Item[],
  decos: [] as Deco[],
  distance: 0,
  nitroMs: 0,
  invulnMs: 0,
  lives: LIVES,
  gemCount: 0,
  lastObs: now - SPAWN_OBS_MS + 900,
  lastNitro: now - SPAWN_NITRO_MS + 2500,
  lastGems: now - SPAWN_GEMS_MS + 1500,
  lastDecoAt: -999,
  lastHeartAt: 0,
  nextId: 1,
  starPopMs: 0,
  bannerMs: 2200,
  frame: 0,
});

const RunnerGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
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
  // "Nochmal" appears only after the stars are celebrated
  const [canRestart, setCanRestart] = useState(false);
  const [shake, setShake] = useState(0);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number; color: string; emoji?: string }[]>([]);
  const [hornOn, setHornOn] = useState(false);

  // All per-frame game state lives in a ref => one render per frame, no effect re-subscribing
  const g = useRef(freshState(0));
  const [, setFrame] = useState(0);

  const langRef = useRef(lang);
  langRef.current = lang;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      sounds.stopEngine();
    },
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
    const next = clamp(s.targetLane + dir, 0, LANES - 1);
    if (next !== s.targetLane) sounds.play("tap");
    s.targetLane = next;
  };

  const honk = () => {
    sounds.play("horn");
    setHornOn(true);
    later(() => setHornOn(false), 600);
  };

  const addBurst = (x: number, y: number, color: string, emoji?: string) => {
    const id = Date.now() + Math.random();
    setBursts((b) => [...b, { id, x, y, color, emoji }]);
    later(() => setBursts((b) => b.filter((x) => x.id !== id)), 800);
  };

  const startGame = (c: CarChoice) => {
    g.current = freshState(performance.now());
    setWon(false);
    setCanRestart(false);
    setChoice(c);
    setPhase("running");
    sounds.play("horn");
    sounds.speak(langRef.current === "de" ? "Los geht's! Ab in die Stadt!" : "Idemo! Put u grad!", langRef.current);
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
      } else if (k === "h" || e.key === " ") {
        e.preventDefault();
        honk();
      } else if (k === "r") {
        e.preventDefault();
        restartRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------- game loop ----------------
  useEffect(() => {
    if (phase !== "running") return;
    sounds.startEngine();

    let raf = 0;
    let last = performance.now();

    const finish = (win: boolean) => {
      const s = g.current;
      const earned = win ? 3 : starsAt(s.distance);
      sounds.stopEngine();
      setLastStars(earned);
      setWon(win);
      setPhase("over");
      phaseRef.current = "over";
      const l = langRef.current;
      if (win) {
        sounds.play("tada");
        sounds.speak(l === "de" ? "Ziel! Super gefahren!" : "Cilj! Super vožnja!", l);
      }
      later(() => {
        if (earned > 0) onCompleteRef.current(earned, "Distance: " + Math.round(s.distance));
        setCanRestart(true);
      }, 1100);
    };

    const step = (now: number) => {
      const dt = clamp(now - last, 0, 50);
      last = now;
      const f = dt / 16.67; // 1.0 at 60fps
      const s = g.current;
      const Lc = layoutRef.current;
      s.frame++;

      // Snappy, frame-rate independent lane change (~100ms)
      s.laneX += (s.targetLane - s.laneX) * (1 - Math.exp(-dt / 40));
      if (Math.abs(s.targetLane - s.laneX) < 0.01) s.laneX = s.targetLane;

      // calm speed: grows a little per zone and inside a zone
      const zone = zoneAt(s.distance);
      const inZone = (s.distance % ZONE_LEN) / ZONE_LEN;
      const base = 3.4 + zone * 0.45 + inZone * 0.35;
      const speed = (s.nitroMs > 0 ? base * 1.6 : base) * f;
      if (s.frame % 6 === 0) sounds.setEngine(clamp((base - 3.4) / 1.5 + (s.nitroMs > 0 ? 0.6 : 0), 0, 1));

      const nearFinish = FINISH - s.distance < Lc.stageH + 150;
      const nearZoneEdge = ZONE_LEN - (s.distance % ZONE_LEN) < 250; // small break at zone change
      const freeLane = (avoidY: number) => {
        const used = new Set(
          [...s.obstacles, ...s.pickups, ...s.gems, ...s.hearts].filter((o) => o.y < avoidY).map((o) => o.lane)
        );
        const free = [0, 1, 2].filter((l) => !used.has(l));
        return free.length ? pick(free) : -1;
      };

      if (!nearFinish && !nearZoneEdge) {
        // max 2 obstacles on screen => a free lane always exists
        if (now - s.lastObs > SPAWN_OBS_MS) {
          s.lastObs = now;
          const alive = s.obstacles.filter((o) => o.y < Lc.stageH);
          if (alive.length < 2) {
            const lane = freeLane(Lc.stageH * 0.45);
            if (lane >= 0) s.obstacles.push({ id: s.nextId++, lane, y: -Lc.obW - 18 });
          }
        }
        if (now - s.lastNitro > SPAWN_NITRO_MS) {
          s.lastNitro = now;
          if (s.pickups.length === 0 && Math.random() < 0.6) {
            const lane = freeLane(160);
            if (lane >= 0) s.pickups.push({ id: s.nextId++, lane, y: -Lc.pickW - 26 });
          }
        }
        if (now - s.lastGems > SPAWN_GEMS_MS) {
          s.lastGems = now;
          const lane = freeLane(Lc.stageH * 0.5);
          if (lane >= 0) {
            const n = 3 + Math.floor(Math.random() * 3);
            for (let i = 0; i < n; i++) s.gems.push({ id: s.nextId++, lane, y: -Lc.pickW - i * Lc.pickW * 1.15 });
          }
        }
        if (s.lives < LIVES && s.distance - s.lastHeartAt > 5000 && s.hearts.length === 0 && Math.random() < 0.004 * f) {
          const lane = freeLane(200);
          if (lane >= 0) {
            s.lastHeartAt = s.distance;
            s.hearts.push({ id: s.nextId++, lane, y: -Lc.pickW - 10 });
          }
        }
      }

      // roadside decoration
      if (s.distance - s.lastDecoAt > 120) {
        s.lastDecoAt = s.distance;
        const z = ZONES[zone];
        s.decos.push({
          id: s.nextId++,
          side: Math.random() < 0.5 ? 0 : 1,
          y: -80,
          emoji: pick(z.deco),
          size: Lc.roadPad * (0.7 + Math.random() * 0.35),
        });
      }

      for (const arr of [s.obstacles, s.pickups, s.gems, s.hearts]) for (const o of arr) o.y += speed;
      for (const d of s.decos) d.y += speed;
      const bottom = Lc.stageH + 60;
      s.obstacles = s.obstacles.filter((o) => o.y < bottom);
      s.pickups = s.pickups.filter((o) => o.y < bottom);
      s.gems = s.gems.filter((o) => o.y < bottom);
      s.hearts = s.hearts.filter((o) => o.y < bottom);
      s.decos = s.decos.filter((o) => o.y < bottom + 60);

      // Forgiving hitbox (small hands, small reactions)
      const shrink = 0.2;
      const carX = laneCenter(Lc, s.laneX) - Lc.carW / 2;
      const car: Rect = {
        x: carX + Lc.carW * shrink,
        y: Lc.carY + Lc.carH * shrink,
        w: Lc.carW * (1 - 2 * shrink),
        h: Lc.carH * (1 - 2 * shrink),
      };
      const rectOf = (o: Item, w: number): Rect => ({ x: laneCenter(Lc, o.lane) - w / 2, y: o.y, w, h: w });
      const carMid = { x: carX + Lc.carW / 2, y: Lc.carY + Lc.carH * 0.3 };

      if (s.invulnMs <= 0) {
        const hit = s.obstacles.find((o) => rectsOverlap(car, rectOf(o, Lc.obW)));
        if (hit) {
          s.obstacles = s.obstacles.filter((o) => o !== hit);
          s.lives -= 1;
          s.invulnMs = HIT_INVULN_MS;
          sounds.play("crash");
          setShake(Date.now());
          addBurst(carMid.x, carMid.y, "#f97316", "💥");
          if (navigator.vibrate) navigator.vibrate(150);
        }
      }

      const got = s.pickups.find((p) => rectsOverlap(car, rectOf(p, Lc.pickW)));
      if (got) {
        s.pickups = s.pickups.filter((p) => p !== got);
        s.nitroMs = NITRO_MS;
        sounds.play("whoosh");
        addBurst(carMid.x, carMid.y, "#38bdf8", "⚡");
      }
      const gem = s.gems.find((p) => rectsOverlap(car, rectOf(p, Lc.pickW * 0.8)));
      if (gem) {
        s.gems = s.gems.filter((p) => p !== gem);
        s.gemCount++;
        sounds.play("coin");
      }
      const heart = s.hearts.find((p) => rectsOverlap(car, rectOf(p, Lc.pickW)));
      if (heart) {
        s.hearts = s.hearts.filter((p) => p !== heart);
        s.lives = Math.min(LIVES, s.lives + 1);
        sounds.play("heart");
        addBurst(carMid.x, carMid.y, "#ec4899", "❤️");
      }

      const prevStars = starsAt(s.distance);
      s.distance = Math.min(FINISH, s.distance + speed);
      const nowStars = starsAt(s.distance);
      if (nowStars > prevStars && nowStars < 3) {
        // zone done => star saved right away (leaving mid-trip never loses it)
        s.starPopMs = 1600;
        s.bannerMs = 2600;
        sounds.play("star");
        later(() => sounds.play("whoosh"), 500);
        onCompleteRef.current(nowStars, "Zone " + nowStars, { silent: true });
        const z = ZONES[nowStars];
        const l = langRef.current;
        sounds.speak(l === "de" ? `Super! Ein Stern! Jetzt: ${z.de}!` : `Super! Zvijezda! Sada: ${z.bs}!`, l);
      }
      s.nitroMs = Math.max(0, s.nitroMs - dt);
      s.invulnMs = Math.max(0, s.invulnMs - dt);
      s.starPopMs = Math.max(0, s.starPopMs - dt);
      s.bannerMs = Math.max(0, s.bannerMs - dt);

      setFrame((n) => (n + 1) % 1_000_000);

      if (s.distance >= FINISH) {
        finish(true);
        return;
      }
      if (s.lives <= 0) {
        finish(false);
        return;
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      sounds.stopEngine();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const s = g.current;
  const zone = zoneAt(s.distance);
  const Z = ZONES[zone];
  const liveStars = starsAt(s.distance);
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
        flexDirection: L.isMobile && !viewport.isTablet ? "row" : "column",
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

  const bigBtn = (color: string, flex = 1): React.CSSProperties => ({
    flex: L.side ? undefined : flex,
    width: L.side ? L.btnW : undefined,
    height: L.side ? undefined : clamp(viewport.h * 0.12, 80, 120),
    minHeight: L.side ? 70 : undefined,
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

  const hornBtn = (
    <button
      onPointerDown={honk}
      aria-label="horn"
      className={hornOn ? "wiggle" : undefined}
      style={{ ...bigBtn("#f43f5e", 0.6), fontSize: "2rem", flex: L.side ? undefined : 0.6, height: L.side ? 70 : undefined }}
    >
      📯
    </button>
  );

  const itemBox = (w: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
    position: "absolute",
    left: 0,
    top: 0,
    width: w,
    height: w,
    display: "grid",
    placeItems: "center",
    fontSize: w * 0.6,
    ...extra,
  });

  return (
    <GameShell current={Math.round(s.distance / 100)} total={FINISH / 100} score={0} onBack={onBack}>
      <div style={{ width: "100%", maxWidth: 1100, margin: "0 auto" }}>
        {phase === "pick" && (
          <div
            style={{
              maxWidth: Math.max(L.stageW, 320),
              margin: "0 auto",
              borderRadius: 22,
              border: "2px solid rgba(255,255,255,0.14)",
              background: "linear-gradient(180deg, rgba(30,41,59,0.95), rgba(2,6,23,0.95))",
              boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
              padding: 18,
            }}
          >
            <h2 style={{ textAlign: "center", color: "#ffe66d", marginBottom: 14 }}>{t.runner.pick}</h2>
            <div style={{ display: "grid", gridTemplateColumns: L.isMobile && !viewport.isTablet ? "1fr" : "1fr 1fr", gap: 14 }}>
              {carButton("optimus", optimusImg, "Optimus Prime")}
              {carButton("bumblebee", bumbleImg, "Bumblebee")}
            </div>
            <div style={{ textAlign: "center", fontSize: "2rem", marginTop: 14, letterSpacing: 6 }}>
              {ZONES.map((z) => z.icon).join(" ➜ ")} ➜ 🏁
            </div>
            <p style={{ textAlign: "center", color: "#94a3b8", marginTop: 10 }}>{t.runner.desc}</p>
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
              <div style={{ display: "flex", flexDirection: "column", gap: 10, height: L.stageH }}>
                <button onPointerDown={() => move(-1)} style={{ ...bigBtn("#ffe66d"), flex: 1 }} aria-label="left">
                  ⬅️
                </button>
                {hornBtn}
              </div>
            )}
            <div
              key={shake}
              className={shake ? "shakeHard" : undefined}
              onPointerDown={onStagePointerDown}
              style={{
                width: L.stageW,
                height: L.stageH,
                borderRadius: 22,
                border: "2px solid rgba(255,255,255,0.14)",
                background: Z.grass,
                transition: "background 1.2s",
                boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
                position: "relative",
                overflow: "hidden",
                margin: L.side ? 0 : "0 auto",
                flexShrink: 0,
                touchAction: "manipulation",
                userSelect: "none",
              }}
            >
              {/* stars in the night sky */}
              {Z.dark &&
                Array.from({ length: 14 }, (_, i) => (
                  <span
                    key={i}
                    className="twinkle"
                    style={{
                      position: "absolute",
                      left: i % 2 ? `${(i * 3) % 12}%` : `${88 + ((i * 3) % 12)}%`,
                      top: `${(i * 41) % 100}%`,
                      color: "white",
                      fontSize: 10,
                      animationDelay: `${(i % 5) * 0.3}s`,
                    }}
                  >
                    ✦
                  </span>
                ))}

              {/* roadside decoration */}
              {s.decos.map((d) => (
                <div
                  key={d.id}
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    transform: `translate3d(${d.side === 0 ? L.roadPad / 2 - d.size / 2 : L.stageW - L.roadPad / 2 - d.size / 2}px, ${d.y}px, 0)`,
                    fontSize: d.size,
                    lineHeight: 1,
                    pointerEvents: "none",
                  }}
                >
                  {d.emoji}
                </div>
              ))}

              {/* road */}
              <div
                style={{
                  position: "absolute",
                  left: L.roadPad,
                  top: 0,
                  width: L.roadW,
                  height: "100%",
                  background: Z.road,
                  borderLeft: "5px solid #e2e8f0",
                  borderRight: "5px solid #e2e8f0",
                  transition: "background 1.2s",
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
                    backgroundImage: `linear-gradient(180deg, ${Z.dark ? "rgba(253,224,71,0.8)" : "rgba(255,255,255,0.75)"} 50%, transparent 50%)`,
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

              {s.gems.map((p) => (
                <div
                  key={p.id}
                  className="twinkle"
                  style={itemBox(L.pickW * 0.8, {
                    transform: `translate3d(${laneCenter(L, p.lane) - (L.pickW * 0.8) / 2}px, ${p.y}px, 0)`,
                    animationDuration: "1s",
                  })}
                >
                  💎
                </div>
              ))}

              {s.hearts.map((p) => (
                <div
                  key={p.id}
                  className="glowPulse"
                  style={itemBox(L.pickW, { transform: `translate3d(${laneCenter(L, p.lane) - L.pickW / 2}px, ${p.y}px, 0)` })}
                >
                  ❤️
                </div>
              ))}

              {s.obstacles.map((o) => (
                <div
                  key={o.id}
                  style={itemBox(L.obW, {
                    transform: `translate3d(${laneCenter(L, o.lane) - L.obW / 2}px, ${o.y}px, 0)`,
                    borderRadius: 18,
                    overflow: "hidden",
                    border: Z.useImg ? "2px solid rgba(255,255,255,0.14)" : undefined,
                    background: Z.useImg ? "rgba(249,115,22,0.35)" : undefined,
                    boxShadow: Z.useImg ? "0 14px 28px rgba(0,0,0,0.35)" : undefined,
                    fontSize: L.obW * (Z.useImg ? 0.55 : 0.85),
                  })}
                >
                  {Z.obstacle}
                  {Z.useImg && (
                    <img
                      src={obstacleImg}
                      alt=""
                      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                      draggable={false}
                      onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
                    />
                  )}
                </div>
              ))}

              {s.pickups.map((p) => (
                <div
                  key={p.id}
                  style={itemBox(L.pickW, {
                    transform: `translate3d(${laneCenter(L, p.lane) - L.pickW / 2}px, ${p.y}px, 0)`,
                    borderRadius: 18,
                    overflow: "hidden",
                    border: "2px solid rgba(56,189,248,0.55)",
                    background: "rgba(56,189,248,0.25)",
                    boxShadow: "0 0 18px rgba(56,189,248,0.55)",
                    fontSize: L.pickW * 0.55,
                  })}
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
                  filter: phase === "over" && !won ? "drop-shadow(0 0 16px rgba(239,68,68,0.9))" : "drop-shadow(0 14px 18px rgba(0,0,0,0.5))",
                  willChange: "transform",
                }}
              >
                {/* headlights at night */}
                {Z.dark && (
                  <div
                    style={{
                      position: "absolute",
                      left: -L.carW * 0.3,
                      bottom: L.carH * 0.85,
                      width: L.carW * 1.6,
                      height: L.carH * 1.6,
                      background: "radial-gradient(ellipse at 50% 100%, rgba(254,240,138,0.45), rgba(254,240,138,0) 70%)",
                      pointerEvents: "none",
                    }}
                  />
                )}
                <img src={carImg} alt="car" style={{ width: "100%", height: "100%", objectFit: "contain", position: "relative" }} draggable={false} />
                {s.nitroMs > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      left: L.carW / 2 - 18,
                      top: L.carH - 6,
                      width: 36,
                      height: 56,
                      borderRadius: 999,
                      background: "radial-gradient(circle at 50% 20%, rgba(255,230,109,0.95), rgba(255,119,0,0.75) 45%, rgba(255,0,0,0.0) 72%)",
                    }}
                  />
                )}
                {hornOn && (
                  <div style={{ position: "absolute", left: 0, right: 0, top: -46, textAlign: "center" }}>
                    <span className="pop" style={{ display: "inline-block", fontSize: "1.6rem" }}>
                      📢
                    </span>
                  </div>
                )}
              </div>

              {bursts.map((b) => (
                <Burst key={b.id} x={b.x} y={b.y} color={b.color} emoji={b.emoji} count={b.emoji ? 7 : 10} />
              ))}

              {/* HUD: lives + gems + stars + trip progress */}
              <div
                style={{
                  position: "absolute",
                  top: 8,
                  left: 10,
                  right: 10,
                  display: "flex",
                  flexWrap: "wrap",
                  rowGap: 8,
                  columnGap: 8,
                  justifyContent: "space-between",
                  alignItems: "center",
                  pointerEvents: "none",
                }}
              >
                <div style={{ fontSize: L.stageW < 380 ? "1.05rem" : "1.35rem", letterSpacing: 1 }}>
                  {Array.from({ length: LIVES }, (_, i) => (
                    <span key={i} style={{ filter: i < s.lives ? "none" : "grayscale(1) opacity(0.3)" }}>
                      ❤️
                    </span>
                  ))}
                </div>
                <div
                  style={{
                    background: "rgba(0,0,0,0.4)",
                    borderRadius: 99,
                    padding: "2px 10px",
                    color: "#a5f3fc",
                    fontFamily: "Fredoka One,cursive",
                    fontSize: "1.1rem",
                  }}
                >
                  💎 {s.gemCount}
                </div>
                <div style={{ background: "rgba(0,0,0,0.35)", borderRadius: 99, padding: "4px 10px" }}>
                  <StarRating stars={liveStars} />
                </div>
                <div
                  style={{
                    position: "relative",
                    flexBasis: "100%",
                    height: 16,
                    borderRadius: 99,
                    background: "rgba(0,0,0,0.45)",
                    border: "2px solid rgba(255,255,255,0.25)",
                    marginTop: 4,
                  }}
                >
                  <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 99, background: "linear-gradient(90deg, #ffe66d, #22c55e)" }} />
                  {ZONES.map((z, i) => (
                    <span
                      key={i}
                      style={{
                        position: "absolute",
                        left: `${((i + 0.5) / 3) * 100}%`,
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                        fontSize: "0.95rem",
                        opacity: zone === i ? 1 : 0.6,
                      }}
                    >
                      {z.icon}
                    </span>
                  ))}
                  {[1, 2].map((i) => (
                    <span
                      key={`st${i}`}
                      style={{
                        position: "absolute",
                        left: `${(i / 3) * 100}%`,
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                        fontSize: "1rem",
                        filter: liveStars >= i ? "none" : "grayscale(1) opacity(0.6)",
                      }}
                    >
                      ⭐
                    </span>
                  ))}
                  <span style={{ position: "absolute", right: -6, top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem" }}>🏁</span>
                  {/* little car on the progress bar */}
                  <span
                    style={{
                      position: "absolute",
                      left: `${progress * 100}%`,
                      top: -16,
                      transform: "translateX(-50%)",
                      fontSize: "1rem",
                    }}
                  >
                    🚚
                  </span>
                </div>
              </div>

              {/* zone banner */}
              {phase === "running" && s.bannerMs > 0 && (
                <div
                  key={`b${zone}`}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "30%",
                    transform: "translateX(-50%)",
                    animation: "bannerIn 2.6s ease-out forwards",
                    background: "rgba(255,255,255,0.92)",
                    color: "#0f172a",
                    borderRadius: 99,
                    padding: "10px 24px",
                    fontFamily: "Fredoka One,cursive",
                    fontSize: "clamp(1.4rem, 6vw, 2.2rem)",
                    whiteSpace: "nowrap",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
                    pointerEvents: "none",
                  }}
                >
                  {Z.icon} {lang === "de" ? Z.de : Z.bs}!
                </div>
              )}

              {/* big star pops up when a zone is done */}
              {s.starPopMs > 0 && (
                <div
                  className="zoomIn"
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: "12%",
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
                    gap: L.stageH < 360 ? 8 : 14,
                    background: "rgba(2,6,23,0.72)",
                    padding: 12,
                  }}
                >
                  <div style={{ fontSize: L.stageH < 360 ? "2.6rem" : "4rem" }}>{won ? "🏁" : lastStars > 0 ? "🏆" : "💥"}</div>
                  <h2 style={{ color: "#ffe66d", fontSize: L.stageH < 360 ? "1.6rem" : "2.2rem", textAlign: "center" }}>
                    {won ? t.runner.finish : lastStars > 0 ? t.runner.great : t.runner.gameOver}
                  </h2>
                  <div style={{ transform: "scale(1.6)", margin: "4px 0" }}>
                    <StarRating stars={lastStars} />
                  </div>
                  <div style={{ color: "#a5f3fc", fontFamily: "Fredoka One,cursive", fontSize: "1.3rem" }}>💎 {s.gemCount}</div>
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
              <div style={{ display: "flex", flexDirection: "column", gap: 10, height: L.stageH }}>
                <button onPointerDown={() => move(1)} style={{ ...bigBtn("#38bdf8"), flex: 1 }} aria-label="right">
                  ➡️
                </button>
                <div style={{ height: 70 }} />
              </div>
            ) : (
              <div style={{ marginTop: 12, display: "flex", gap: 12, width: L.stageW, paddingBottom: 4 }}>
                <button onPointerDown={() => move(-1)} style={bigBtn("#ffe66d")} aria-label="left">
                  ⬅️
                </button>
                {hornBtn}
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
