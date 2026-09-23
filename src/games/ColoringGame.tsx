import React, { useEffect, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { Burst, Confetti } from "../components/Effects";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { useViewport } from "../utils/viewport";
import type { GameProps } from "../App";

// ---------------- shapes (viewBox 0 0 200 200) ----------------
type Shape =
  | { d: string }
  | { c: [number, number, number] }
  | { e: [number, number, number, number] }
  | { r: [number, number, number, number, number?] }
  | { p: string };
type Deco = Shape & { fill?: string; stroke?: string; w?: number };
type Picture = {
  key: string;
  de: string; // accusative for "Male ___ an!"
  bs: string; // accusative for "Oboji ___!"
  anim: string; // css class when finished
  regions: Shape[];
  deco?: Deco[];
};

const rays = (cx: number, cy: number, r1: number, r2: number, n: number, half: number) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const h = (half * Math.PI) / 180;
    const p = (ang: number, r: number) => `${(cx + Math.cos(ang) * r).toFixed(1)} ${(cy + Math.sin(ang) * r).toFixed(1)}`;
    d += `M${p(a - h, r1)} L${p(a, r2)} L${p(a + h, r1)} Z `;
  }
  return d;
};
const band = (cx: number, cy: number, r2: number, r1: number) =>
  `M${cx - r2} ${cy} A${r2} ${r2} 0 0 1 ${cx + r2} ${cy} L${cx + r1} ${cy} A${r1} ${r1} 0 0 0 ${cx - r1} ${cy} Z`;
const petals = (cx: number, cy: number, dist: number, r: number, n: number): Shape[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { c: [cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, r] as [number, number, number] };
  });

const DARK = "#1f2937";
const PICTURES: Picture[] = [
  {
    key: "sun",
    de: "die Sonne",
    bs: "sunce",
    anim: "wiggle",
    regions: [{ d: rays(100, 100, 56, 94, 10, 13) }, { c: [100, 100, 52] }, { c: [76, 114, 9] }, { c: [124, 114, 9] }],
    deco: [
      { c: [82, 92, 6], fill: DARK },
      { c: [118, 92, 6], fill: DARK },
      { d: "M80 120 Q100 138 120 120", fill: "none", stroke: DARK, w: 4 },
    ],
  },
  {
    key: "fish",
    de: "den Fisch",
    bs: "ribu",
    anim: "swim",
    regions: [
      { p: "148,100 192,62 192,138" },
      { d: "M78 64 Q100 26 128 66 Z" },
      { d: "M88 136 Q100 164 118 134 Z" },
      { e: [95, 100, 62, 40] },
      { d: "M84 62 Q72 100 84 138 L98 139 Q86 100 98 61 Z" },
      { c: [30, 58, 9] },
      { c: [18, 36, 6] },
      { c: [36, 20, 5] },
    ],
    deco: [
      { c: [58, 92, 8], fill: "white", stroke: DARK, w: 3 },
      { c: [58, 92, 4], fill: DARK },
      { d: "M36 104 Q44 110 36 116", fill: "none", stroke: DARK, w: 3 },
    ],
  },
  {
    key: "house",
    de: "das Haus",
    bs: "kuću",
    anim: "bob",
    regions: [
      { r: [0, 182, 200, 18] },
      { r: [126, 44, 18, 36] },
      { r: [45, 96, 110, 86] },
      { p: "32,102 100,38 168,102" },
      { r: [87, 134, 26, 48, 4] },
      { r: [56, 112, 24, 22, 3] },
      { r: [120, 112, 24, 22, 3] },
    ],
    deco: [
      { c: [107, 160, 2.5], fill: DARK },
      { d: "M68 112 L68 134 M56 123 L80 123 M132 112 L132 134 M120 123 L144 123", fill: "none", stroke: DARK, w: 2 },
    ],
  },
  {
    key: "truck",
    de: "den Lastwagen",
    bs: "kamion",
    anim: "drive",
    regions: [
      { r: [18, 68, 102, 72, 6] },
      { r: [124, 58, 8, 30, 3] },
      { r: [120, 86, 56, 54, 8] },
      { r: [140, 93, 28, 22, 4] },
      { r: [172, 124, 12, 12, 3] },
      { c: [50, 150, 16] },
      { c: [96, 150, 16] },
      { c: [154, 150, 16] },
    ],
    deco: [
      { c: [50, 150, 6], fill: "#e5e7eb", stroke: DARK, w: 2 },
      { c: [96, 150, 6], fill: "#e5e7eb", stroke: DARK, w: 2 },
      { c: [154, 150, 6], fill: "#e5e7eb", stroke: DARK, w: 2 },
    ],
  },
  {
    key: "dino",
    de: "den Dino",
    bs: "dina",
    anim: "wiggle",
    regions: [
      { d: "M44 118 Q12 122 4 152 Q30 142 54 138 Z" },
      { r: [60, 142, 16, 38, 6] },
      { r: [84, 146, 16, 34, 6] },
      { r: [110, 146, 16, 34, 6] },
      { r: [132, 142, 16, 38, 6] },
      { d: "M128 110 Q160 80 148 46 L168 40 Q182 92 148 126 Z" },
      { e: [95, 124, 56, 34] },
      { e: [162, 40, 22, 15] },
      { c: [78, 114, 8] },
      { c: [104, 108, 7] },
      { c: [96, 134, 6] },
    ],
    deco: [
      { c: [168, 36, 3.5], fill: DARK },
      { d: "M170 46 Q176 48 180 44", fill: "none", stroke: DARK, w: 2 },
    ],
  },
  {
    key: "flower",
    de: "die Blume",
    bs: "cvijet",
    anim: "wiggle",
    regions: [
      { r: [96, 108, 8, 72, 4] },
      { d: "M100 150 Q70 128 60 150 Q80 166 100 150 Z" },
      { d: "M100 134 Q130 112 142 130 Q122 150 100 134 Z" },
      ...petals(100, 78, 34, 22, 6),
      { c: [100, 78, 20] },
      { r: [70, 172, 60, 26, 6] },
    ],
    deco: [
      { c: [93, 74, 2.5], fill: DARK },
      { c: [107, 74, 2.5], fill: DARK },
      { d: "M93 84 Q100 90 107 84", fill: "none", stroke: DARK, w: 2 },
    ],
  },
  {
    key: "rocket",
    de: "die Rakete",
    bs: "raketu",
    anim: "flyUp",
    regions: [
      { d: "M80 150 Q100 200 120 150 Z" },
      { p: "70,112 42,162 70,150" },
      { p: "130,112 158,162 130,150" },
      { d: "M100 18 Q132 50 130 112 L130 150 L70 150 L70 112 Q68 50 100 18 Z" },
      { r: [70, 124, 60, 10] },
      { c: [100, 80, 15] },
    ],
    deco: [
      { d: "M30 30 l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z", fill: "#fde047", stroke: DARK, w: 1 },
      { d: "M165 55 l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z", fill: "#fde047", stroke: DARK, w: 1 },
    ],
  },
  {
    key: "butterfly",
    de: "den Schmetterling",
    bs: "leptira",
    anim: "flyUp",
    regions: [
      { e: [68, 74, 34, 28] },
      { e: [132, 74, 34, 28] },
      { e: [74, 126, 26, 21] },
      { e: [126, 126, 26, 21] },
      { c: [62, 70, 9] },
      { c: [138, 70, 9] },
      { c: [74, 128, 7] },
      { c: [126, 128, 7] },
      { e: [100, 100, 9, 42] },
    ],
    deco: [
      { d: "M97 60 Q88 38 80 34 M103 60 Q112 38 120 34", fill: "none", stroke: DARK, w: 3 },
      { c: [80, 34, 4], fill: DARK },
      { c: [120, 34, 4], fill: DARK },
    ],
  },
  {
    key: "robot",
    de: "den Roboter",
    bs: "robota",
    anim: "wiggle",
    regions: [
      { c: [100, 14, 7] },
      { r: [28, 94, 22, 52, 8] },
      { r: [150, 94, 22, 52, 8] },
      { r: [70, 158, 22, 34, 6] },
      { r: [108, 158, 22, 34, 6] },
      { r: [55, 86, 90, 72, 10] },
      { r: [64, 30, 72, 50, 10] },
      { c: [85, 54, 9] },
      { c: [115, 54, 9] },
      { c: [100, 120, 11] },
    ],
    deco: [
      { d: "M100 21 L100 30", fill: "none", stroke: DARK, w: 3 },
      { r: [84, 67, 32, 5, 2], fill: DARK },
      { c: [85, 54, 3], fill: DARK },
      { c: [115, 54, 3], fill: DARK },
    ],
  },
  {
    key: "icecream",
    de: "das Eis",
    bs: "sladoled",
    anim: "wiggle",
    regions: [{ p: "70,112 130,112 100,192" }, { c: [100, 100, 32] }, { c: [100, 62, 27] }, { c: [100, 30, 9] }],
    deco: [{ d: "M80 128 L112 162 M92 114 L122 146 M120 128 L88 162 M108 114 L78 146", fill: "none", stroke: DARK, w: 2 }],
  },
  {
    key: "rainbow",
    de: "den Regenbogen",
    bs: "dugu",
    anim: "bob",
    regions: [
      ...Array.from({ length: 6 }, (_, i) => ({ d: band(100, 150, 92 - i * 10, 82 - i * 10) })),
      { c: [170, 36, 16] },
      { d: "M4 158 Q4 134 26 138 Q34 120 52 134 Q68 132 64 158 Z" },
      { d: "M136 158 Q136 134 158 138 Q166 120 184 134 Q200 132 196 158 Z" },
    ],
  },
  {
    key: "cat",
    de: "die Katze",
    bs: "mačku",
    anim: "wiggle",
    regions: [
      { p: "52,84 58,26 98,60" },
      { p: "148,84 142,26 102,60" },
      { c: [100, 112, 56] },
      { p: "62,72 64,42 88,60" },
      { p: "138,72 136,42 112,60" },
      { c: [72, 128, 10] },
      { c: [128, 128, 10] },
      { p: "92,112 108,112 100,123" },
    ],
    deco: [
      { e: [80, 98, 6, 9], fill: DARK },
      { e: [120, 98, 6, 9], fill: DARK },
      { d: "M100 123 Q92 134 84 130 M100 123 Q108 134 116 130", fill: "none", stroke: DARK, w: 3 },
      { d: "M60 118 L30 112 M60 126 L30 128 M140 118 L170 112 M140 126 L170 128", fill: "none", stroke: DARK, w: 2 },
    ],
  },
];

// ---------------- palette ----------------
type Pot = { key: string; hex: string; de: string; bs: string; icon?: string };
const POTS: Pot[] = [
  { key: "red", hex: "#ef4444", de: "Rot", bs: "Crvena" },
  { key: "orange", hex: "#f97316", de: "Orange", bs: "Narandžasta" },
  { key: "yellow", hex: "#facc15", de: "Gelb", bs: "Žuta" },
  { key: "green", hex: "#22c55e", de: "Grün", bs: "Zelena" },
  { key: "sky", hex: "#7dd3fc", de: "Hellblau", bs: "Svijetloplava" },
  { key: "blue", hex: "#3b82f6", de: "Blau", bs: "Plava" },
  { key: "purple", hex: "#a855f7", de: "Lila", bs: "Ljubičasta" },
  { key: "pink", hex: "#f472b6", de: "Rosa", bs: "Roza" },
  { key: "brown", hex: "#a16207", de: "Braun", bs: "Smeđa" },
  { key: "rainbow", hex: "rainbow", de: "Regenbogen", bs: "Duga", icon: "🌈" },
  { key: "eraser", hex: "#ffffff", de: "Radiergummi", bs: "Gumica", icon: "🧽" },
];
const RAINBOW = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#f472b6", "#7dd3fc"];
const BLANK = "#ffffff";
const STAR_AT = [4, 8, 12]; // finished pictures -> 1, 2, 3 stars

const renderShape = (s: Shape, props: React.SVGProps<any>, key: React.Key) => {
  if ("d" in s) return <path key={key} d={s.d} {...props} />;
  if ("c" in s) return <circle key={key} cx={s.c[0]} cy={s.c[1]} r={s.c[2]} {...props} />;
  if ("e" in s) return <ellipse key={key} cx={s.e[0]} cy={s.e[1]} rx={s.e[2]} ry={s.e[3]} {...props} />;
  if ("r" in s) return <rect key={key} x={s.r[0]} y={s.r[1]} width={s.r[2]} height={s.r[3]} rx={s.r[4] ?? 0} {...props} />;
  return <polygon key={key} points={s.p} {...props} />;
};

const ColoringGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();
  const vp = useViewport();
  const landscape = vp.isLandscape && vp.w > 560;

  const [picIdx, setPicIdx] = useState(0);
  const [fills, setFills] = useState<string[][]>(() => PICTURES.map((p) => p.regions.map(() => BLANK)));
  const [pot, setPot] = useState(0);
  const [done, setDone] = useState<Set<number>>(() => new Set());
  const [alive, setAlive] = useState(false);
  const [confetti, setConfetti] = useState(0);
  const [splashes, setSplashes] = useState<{ id: number; x: number; y: number; color: string }[]>([]);
  const [pulse, setPulse] = useState<number | null>(null);

  const pic = PICTURES[picIdx];
  const picFills = fills[picIdx];
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  useEffect(() => {
    setAlive(false);
    sounds.speak(lang === "de" ? `Male ${pic.de} an!` : `Oboji ${pic.bs}!`, lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picIdx]);

  const choosePot = (i: number) => {
    setPot(i);
    sounds.colorNote(i);
    sounds.speak(lang === "de" ? POTS[i].de : POTS[i].bs, lang);
  };

  const paint = (e: React.PointerEvent, regionIdx: number) => {
    const p = POTS[pot];
    const color = p.key === "rainbow" ? RAINBOW[Math.floor(Math.random() * RAINBOW.length)] : p.hex;
    if (picFills[regionIdx] === color) return;

    const next = fills.map((arr, i) => (i === picIdx ? arr.map((c, j) => (j === regionIdx ? color : c)) : arr));
    setFills(next);
    setPulse(regionIdx);
    later(() => setPulse(null), 300);
    if (p.key === "eraser") sounds.play("flip");
    else sounds.play("paint");

    const r = wrapRef.current?.getBoundingClientRect();
    if (r && p.key !== "eraser") {
      const id = nextId.current++;
      setSplashes((s) => [...s, { id, x: e.clientX - r.left, y: e.clientY - r.top, color }]);
      later(() => setSplashes((s) => s.filter((x) => x.id !== id)), 800);
    }

    // finished? every part has a color
    const complete = next[picIdx].every((c) => c !== BLANK);
    if (complete && !alive) {
      setAlive(true);
      sounds.play("magic");
      setConfetti(Date.now());
      later(() => sounds.speak(lang === "de" ? "Wunderschön!" : "Prekrasno!", lang), 700);
      if (!done.has(picIdx)) {
        const nd = new Set(done);
        nd.add(picIdx);
        setDone(nd);
        const stars = STAR_AT.filter((n) => nd.size >= n).length;
        if (STAR_AT.includes(nd.size)) {
          later(() => {
            sounds.play("star");
            onComplete(stars, `Pictures: ${nd.size}`, { silent: stars < 3 });
          }, 1400);
        }
      }
    } else if (!complete && alive) {
      setAlive(false);
    }
  };

  const goTo = (i: number) => {
    sounds.play("whoosh");
    setPicIdx((i + PICTURES.length) % PICTURES.length);
  };

  const clearPic = () => {
    sounds.play("flip");
    setFills(fills.map((arr, i) => (i === picIdx ? arr.map(() => BLANK) : arr)));
    setAlive(false);
  };

  // ---------------- layout ----------------
  const potItems = POTS.length + 1; // + clear button
  const landCols = vp.h < 600 ? 3 : 2;
  const potSize = Math.round(
    landscape
      ? Math.max(44, Math.min(vp.isTablet ? 84 : 66, (vp.h - 110) / Math.ceil(potItems / landCols) - 10))
      : Math.max(52, Math.min(vp.isTablet ? 84 : 66, (vp.w - 40) / 6.2))
  );
  const potCols = landscape ? landCols : Math.min(potItems, Math.max(4, Math.floor((vp.w - 32) / (potSize + 10))));
  const potRows = Math.ceil(potItems / potCols);
  const picSize = landscape
    ? Math.min(vp.h - 170, vp.w - potCols * (potSize + 10) - 90, 720)
    : Math.min(vp.w - 32, vp.h - 170 - potRows * (potSize + 10), 720);
  const size = Math.max(220, picSize);
  const stars = STAR_AT.filter((n) => done.size >= n).length;

  const arrowBtn = (dir: -1 | 1) => (
    <button
      onClick={() => goTo(picIdx + dir)}
      aria-label={dir < 0 ? "previous" : "next"}
      className={dir > 0 && alive ? "bounce" : undefined}
      style={{
        width: 58,
        height: 58,
        borderRadius: 99,
        fontSize: "1.8rem",
        background: dir > 0 && alive ? "#22c55e" : "rgba(255,255,255,0.1)",
        border: "2px solid rgba(255,255,255,0.2)",
        boxShadow: dir > 0 && alive ? "0 0 20px rgba(34,197,94,0.7)" : "none",
        flexShrink: 0,
      }}
    >
      {dir < 0 ? "⬅️" : "➡️"}
    </button>
  );

  return (
    <GameShell current={picIdx + 1} total={PICTURES.length} score={0} onBack={onBack}>
      <Confetti seed={confetti} emojis={["🎨", "⭐", "🌈"]} />
      <div
        style={{
          display: "flex",
          flexDirection: landscape ? "row" : "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          width: "100%",
          maxWidth: 1200,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          {/* top bar: prev / progress / next */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, width: size, justifyContent: "space-between" }}>
            {arrowBtn(-1)}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "center" }}>
              {PICTURES.map((_, i) => (
                <span
                  key={i}
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 99,
                    background: done.has(i) ? "#22c55e" : i === picIdx ? "#ffe66d" : "rgba(255,255,255,0.2)",
                  }}
                />
              ))}
            </div>
            {arrowBtn(1)}
          </div>

          {/* the picture */}
          <div
            ref={wrapRef}
            style={{
              width: size,
              height: size,
              borderRadius: 28,
              background: "linear-gradient(180deg, #fefce8, #fff7ed)",
              boxShadow: alive ? "0 0 0 6px #ffe66d, 0 0 40px rgba(255,230,109,0.8)" : "0 18px 40px rgba(0,0,0,0.45)",
              transition: "box-shadow 0.4s",
              position: "relative",
              overflow: "hidden",
              touchAction: "manipulation",
            }}
          >
            <svg
              key={pic.key}
              viewBox="0 0 200 200"
              width="100%"
              height="100%"
              className={alive ? pic.anim : "zoomIn"}
              style={{ display: "block", padding: 10 }}
            >
              {pic.regions.map((s, i) =>
                renderShape(
                  s,
                  {
                    fill: picFills[i],
                    stroke: DARK,
                    strokeWidth: 3,
                    strokeLinejoin: "round",
                    style: {
                      transition: "fill 0.25s",
                      cursor: "pointer",
                      transformOrigin: "center",
                      transformBox: "fill-box",
                      transform: pulse === i ? "scale(1.06)" : "scale(1)",
                    } as React.CSSProperties,
                    onPointerDown: (e: React.PointerEvent) => paint(e, i),
                  },
                  i
                )
              )}
              {pic.deco?.map((d, i) =>
                renderShape(d, { fill: d.fill ?? DARK, stroke: d.stroke, strokeWidth: d.w, strokeLinecap: "round", pointerEvents: "none" }, `d${i}`)
              )}
            </svg>
            {splashes.map((s) => (
              <Burst key={s.id} x={s.x} y={s.y} color={s.color} count={9} radius={46} />
            ))}
            {alive && (
              <div
                className="zoomIn"
                style={{
                  position: "absolute",
                  top: 8,
                  right: 10,
                  fontSize: "2.4rem",
                  pointerEvents: "none",
                }}
              >
                ⭐
              </div>
            )}
          </div>
        </div>

        {/* paint pots */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${potCols}, ${potSize}px)`,
            gap: 10,
            justifyContent: "center",
            padding: 10,
            borderRadius: 24,
            background: "rgba(255,255,255,0.06)",
            border: "2px solid rgba(255,255,255,0.1)",
          }}
        >
          {POTS.map((p, i) => {
            const sel = i === pot;
            return (
              <button
                key={p.key}
                onClick={() => choosePot(i)}
                aria-label={p.de}
                style={{
                  width: potSize,
                  height: potSize,
                  borderRadius: 99,
                  background:
                    p.key === "rainbow"
                      ? "conic-gradient(#ef4444, #f97316, #facc15, #22c55e, #3b82f6, #a855f7, #ef4444)"
                      : p.hex,
                  border: sel ? "5px solid white" : "3px solid rgba(255,255,255,0.25)",
                  boxShadow: sel ? `0 0 0 4px ${p.key === "eraser" ? "#94a3b8" : p.hex === "rainbow" ? "#facc15" : p.hex}, 0 8px 18px rgba(0,0,0,0.4)` : "0 6px 12px rgba(0,0,0,0.35)",
                  transform: sel ? "scale(1.12)" : "scale(1)",
                  transition: "transform 0.15s",
                  fontSize: potSize * 0.45,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {p.icon ?? (sel ? "🖌️" : "")}
              </button>
            );
          })}
          <button
            onClick={clearPic}
            aria-label="clear"
            style={{
              width: potSize,
              height: potSize,
              borderRadius: 99,
              background: "rgba(255,255,255,0.1)",
              border: "3px dashed rgba(255,255,255,0.3)",
              fontSize: potSize * 0.42,
            }}
          >
            🗑️
          </button>
        </div>
      </div>

      {stars > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#94a3b8", fontFamily: "Fredoka One,cursive" }}>
          <StarRating stars={stars} /> {done.size} / {PICTURES.length} {t.coloring.done}
        </div>
      )}
    </GameShell>
  );
};

export default ColoringGame;
