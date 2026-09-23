import React, { useEffect, useMemo, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { Burst, Confetti } from "../components/Effects";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { shuffle } from "../utils/shuffle";
import { useViewport } from "../utils/viewport";
import type { GameProps } from "../App";

// ---------------- shapes (viewBox 0 0 100 100) ----------------
type ShapeKey = "circle" | "square" | "triangle" | "star" | "heart" | "diamond";
const SHAPES: Record<ShapeKey, { d: string; de: string; deArt: string; bs: string; bsG: "m" | "f" | "n" }> = {
  circle: { d: "M50 14 A36 36 0 1 1 49.9 14 Z", de: "Kreis", deArt: "der", bs: "krug", bsG: "m" },
  square: { d: "M18 18 H82 V82 H18 Z", de: "Quadrat", deArt: "das", bs: "kvadrat", bsG: "m" },
  triangle: { d: "M50 12 L88 84 H12 Z", de: "Dreieck", deArt: "das", bs: "trougao", bsG: "m" },
  star: { d: "M50 8 L61 37 L92 37 L67 56 L76 88 L50 69 L24 88 L33 56 L8 37 L39 37 Z", de: "Stern", deArt: "der", bs: "zvijezda", bsG: "f" },
  heart: {
    d: "M50 86 C22 66 10 50 10 34 C10 22 20 14 32 14 C41 14 47 19 50 26 C53 19 59 14 68 14 C80 14 90 22 90 34 C90 50 78 66 50 86 Z",
    de: "Herz",
    deArt: "das",
    bs: "srce",
    bsG: "n",
  },
  diamond: { d: "M50 8 L90 50 L50 92 L10 50 Z", de: "Raute", deArt: "die", bs: "romb", bsG: "m" },
};

type ColorKey = "red" | "blue" | "green" | "yellow" | "purple" | "orange";
const COLORS: Record<ColorKey, { hex: string; de: string; bs: [string, string, string] }> = {
  red: { hex: "#ef4444", de: "rote", bs: ["crveni", "crvena", "crveno"] },
  blue: { hex: "#3b82f6", de: "blaue", bs: ["plavi", "plava", "plavo"] },
  green: { hex: "#22c55e", de: "grüne", bs: ["zeleni", "zelena", "zeleno"] },
  yellow: { hex: "#facc15", de: "gelbe", bs: ["žuti", "žuta", "žuto"] },
  purple: { hex: "#a855f7", de: "lila", bs: ["ljubičasti", "ljubičasta", "ljubičasto"] },
  orange: { hex: "#f97316", de: "orange", bs: ["narandžasti", "narandžasta", "narandžasto"] },
};
const COLOR_KEYS = Object.keys(COLORS) as ColorKey[];

// 6 levels: the box gets more holes. 6 pieces per level.
const LEVELS: ShapeKey[][] = [
  ["circle", "square"],
  ["circle", "square", "triangle"],
  ["circle", "triangle", "star", "square"],
  ["square", "star", "heart", "circle"],
  ["triangle", "heart", "diamond", "star", "circle"],
  ["circle", "square", "triangle", "star", "heart", "diamond"],
];
const PIECES = 6;
const MILESTONES: Record<number, number> = { 1: 1, 3: 2, 5: 3 };

type Piece = { shape: ShapeKey; color: ColorKey };
const buildPieces = (lvl: number): Piece[] => {
  const shapes = LEVELS[lvl];
  const list = [...shapes];
  while (list.length < PIECES) list.push(shapes[Math.floor(Math.random() * shapes.length)]);
  return shuffle(list).map((shape) => ({ shape, color: COLOR_KEYS[Math.floor(Math.random() * COLOR_KEYS.length)] }));
};

const ShapeIcon: React.FC<{ shape: ShapeKey; fill: string; size: number; stroke?: string }> = ({ shape, fill, size, stroke = "white" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", overflow: "visible" }}>
    <path d={SHAPES[shape].d} fill={fill} stroke={stroke} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

const ShapeSorterGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();
  const vp = useViewport();

  const [level, setLevel] = useState(0);
  const [pieces, setPieces] = useState<Piece[]>(() => buildPieces(0));
  const [idx, setIdx] = useState(0); // current piece
  const [phase, setPhase] = useState<"play" | "open" | "finished">("play");
  const [drag, setDrag] = useState<{ x: number; y: number; sx: number; sy: number; moved: boolean } | null>(null);
  const [selected, setSelected] = useState(false);
  const [hover, setHover] = useState<ShapeKey | null>(null);
  const [wrongHole, setWrongHole] = useState<ShapeKey | null>(null);
  const [dropping, setDropping] = useState<{ x: number; y: number; piece: Piece } | null>(null);
  const [boxBounce, setBoxBounce] = useState(0);
  const [confetti, setConfetti] = useState(0);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number; color: string }[]>([]);

  const holeRefs = useRef<Partial<Record<ShapeKey, HTMLDivElement | null>>>({});
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const holes = useMemo(() => shuffle(LEVELS[level]), [level]);
  const piece = pieces[idx];

  const pieceName = (p: Piece) => {
    const s = SHAPES[p.shape];
    if (lang === "de") return `${s.deArt[0].toUpperCase() + s.deArt.slice(1)} ${COLORS[p.color].de} ${s.de}`;
    const g = s.bsG === "m" ? 0 : s.bsG === "f" ? 1 : 2;
    return `${COLORS[p.color].bs[g][0].toUpperCase() + COLORS[p.color].bs[g].slice(1)} ${s.bs}`;
  };

  // announce each new piece
  useEffect(() => {
    if (phase !== "play" || !piece) return;
    later(() => sounds.speak(pieceName(piece) + "!", lang), idx === 0 ? 2300 : 300);
    if (idx === 0) sounds.speak(lang === "de" ? "Steck die Formen in die Box!" : "Stavi oblike u kutiju!", lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, level, phase]);

  const holeAt = (x: number, y: number): ShapeKey | null => {
    for (const k of holes) {
      const el = holeRefs.current[k];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const pad = 18;
      if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) return k;
    }
    return null;
  };

  const tryHole = (hole: ShapeKey) => {
    if (phase !== "play" || !piece || dropping) return;
    setSelected(false);
    if (hole !== piece.shape) {
      sounds.play("error");
      setWrongHole(hole);
      later(() => setWrongHole(null), 500);
      sounds.speak(lang === "de" ? `Das ist ${SHAPES[hole].deArt} ${SHAPES[hole].de}. Das passt nicht!` : `To je ${SHAPES[hole].bs}. Ne odgovara!`, lang);
      return;
    }
    const el = holeRefs.current[hole];
    const r = el?.getBoundingClientRect();
    if (r) {
      setDropping({ x: r.left + r.width / 2, y: r.top + r.height / 2, piece });
      const id = nextId.current++;
      setBursts((b) => [...b, { id, x: r.left + r.width / 2, y: r.top + r.height / 2, color: COLORS[piece.color].hex }]);
      later(() => setBursts((b) => b.filter((x) => x.id !== id)), 800);
    }
    sounds.play("plop");
    later(() => sounds.play("success"), 150);
    setBoxBounce(Date.now());
    later(() => {
      setDropping(null);
      if (idx + 1 < pieces.length) setIdx(idx + 1);
      else levelDone();
    }, 650);
  };

  const levelDone = () => {
    setPhase(level >= LEVELS.length - 1 ? "finished" : "open");
    sounds.play("magic");
    later(() => {
      sounds.play("tada");
      setConfetti(Date.now());
      sounds.speak(lang === "de" ? "Die Box ist voll! Super!" : "Kutija je puna! Super!", lang);
    }, 500);
    const ms = MILESTONES[level];
    if (ms) later(() => onComplete(ms, `Level ${level + 1}`, { silent: ms < 3 }), 1500);
  };

  const nextLevel = () => {
    const n = level + 1;
    sounds.play("whoosh");
    setLevel(n);
    setPieces(buildPieces(n));
    setIdx(0);
    setPhase("play");
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setLevel(0);
    setPieces(buildPieces(0));
    setIdx(0);
    setPhase("play");
  };

  // ---------------- pointer: drag, or tap piece then tap hole ----------------
  const onPieceDown = (e: React.PointerEvent) => {
    if (phase !== "play" || dropping) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false });
  };
  const onPieceMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const moved = drag.moved || Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 10;
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved });
    setHover(moved ? holeAt(e.clientX, e.clientY) : null);
  };
  const onPieceUp = (e: React.PointerEvent) => {
    if (!drag) return;
    const d = drag;
    setDrag(null);
    setHover(null);
    if (!d.moved) {
      setSelected((s) => !s);
      sounds.play("tap");
      if (piece) sounds.speak(pieceName(piece) + "!", lang);
      return;
    }
    const h = holeAt(e.clientX, e.clientY);
    if (h) tryHole(h);
  };

  // ---------------- layout ----------------
  const landscape = vp.isLandscape && vp.h < 640;
  const n = holes.length;
  const boxW = Math.min(landscape ? vp.w * 0.58 : vp.w - 36, 820);
  const holeCols = n <= 3 ? n : n === 4 ? (landscape ? 4 : 2) : 3;
  const holeRows = Math.ceil(n / holeCols);
  const boxHAvail = landscape ? vp.h - 120 : (vp.h - 190) * 0.62;
  const hole = Math.floor(Math.max(70, Math.min((boxW - 40 - 18 * (holeCols - 1)) / holeCols, (boxHAvail - 50 - 18 * (holeRows - 1)) / holeRows, 190)));
  const pieceSize = Math.floor(Math.max(90, Math.min(hole * 0.95, landscape ? vp.h - 160 : (vp.h - 190) * 0.3, 180)));

  return (
    <GameShell current={level + 1} total={LEVELS.length} score={0} onBack={onBack}>
      <Confetti seed={confetti} emojis={["⭐", "🔷", "❤️", "🔺"]} />
      <div
        style={{
          display: "flex",
          flexDirection: landscape ? "row" : "column",
          alignItems: "center",
          justifyContent: "center",
          gap: landscape ? 24 : 18,
          width: "100%",
          maxWidth: 1100,
          userSelect: "none",
        }}
      >
        {/* ---------- the box ---------- */}
        <div
          key={boxBounce}
          className={boxBounce ? "chomp" : undefined}
          style={{
            width: boxW,
            padding: "30px 20px 22px",
            borderRadius: 30,
            background: "linear-gradient(180deg, #fb923c, #ea580c)",
            border: "6px solid #fed7aa",
            boxShadow: "0 18px 40px rgba(0,0,0,0.45), inset 0 -10px 0 rgba(0,0,0,0.15)",
            position: "relative",
          }}
        >
          {/* lid handle */}
          <div style={{ position: "absolute", top: -18, left: "50%", transform: "translateX(-50%)", width: 90, height: 22, borderRadius: 12, background: "#fed7aa" }} />
          {/* pieces already inside */}
          <div style={{ position: "absolute", top: 6, right: 14, display: "flex", gap: 3 }}>
            {Array.from({ length: PIECES }, (_, i) => (
              <span key={i} style={{ width: 12, height: 12, borderRadius: 99, background: i < idx || phase !== "play" ? "#fef08a" : "rgba(255,255,255,0.3)" }} />
            ))}
          </div>

          {phase === "play" ? (
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${holeCols}, ${hole}px)`, gap: 18, justifyContent: "center" }}>
              {holes.map((k) => {
                const isHover = hover === k;
                return (
                  <div
                    key={k}
                    ref={(el) => (holeRefs.current[k] = el)}
                    onPointerDown={() => selected && tryHole(k)}
                    className={wrongHole === k ? "shake" : undefined}
                    style={{
                      width: hole,
                      height: hole,
                      borderRadius: 22,
                      background: isHover ? "rgba(254,240,138,0.5)" : "rgba(255,255,255,0.18)",
                      boxShadow: selected ? "0 0 0 4px rgba(254,240,138,0.8)" : "inset 0 4px 10px rgba(0,0,0,0.25)",
                      display: "grid",
                      placeItems: "center",
                      cursor: selected ? "pointer" : "default",
                      transition: "background 0.15s",
                    }}
                  >
                    <ShapeIcon shape={k} fill="#431407" size={hole * 0.82} stroke="#7c2d12" />
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <div className="zoomIn" style={{ fontSize: "clamp(3rem, 12vw, 5rem)" }}>
                🎁
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                {pieces.map((p, i) => (
                  <div key={i} className="dance" style={{ animationDelay: `${i * 0.1}s` }}>
                    <ShapeIcon shape={p.shape} fill={COLORS[p.color].hex} size={Math.min(64, hole * 0.6)} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ---------- the table with the current piece ---------- */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, minWidth: pieceSize + 40 }}>
          {phase === "play" && piece && (
            <>
              <div
                key={`${level}-${idx}`}
                onPointerDown={onPieceDown}
                onPointerMove={onPieceMove}
                onPointerUp={onPieceUp}
                onPointerCancel={() => {
                  setDrag(null);
                  setHover(null);
                }}
                className="zoomIn"
                style={{
                  width: pieceSize + 30,
                  height: pieceSize + 30,
                  borderRadius: 30,
                  display: "grid",
                  placeItems: "center",
                  background: selected ? "rgba(254,240,138,0.25)" : "rgba(255,255,255,0.06)",
                  border: selected ? "4px solid #fef08a" : "3px dashed rgba(255,255,255,0.2)",
                  touchAction: "none",
                  cursor: "grab",
                }}
              >
                <div className={drag?.moved || dropping ? undefined : "bob"} style={{ opacity: drag?.moved || dropping ? 0.15 : 1 }}>
                  <ShapeIcon shape={piece.shape} fill={COLORS[piece.color].hex} size={pieceSize} />
                </div>
              </div>
              <div style={{ color: "#e2e8f0", fontFamily: "Fredoka One,cursive", fontSize: "1.3rem", textAlign: "center" }}>
                {pieceName(piece)}
              </div>
            </>
          )}
          {phase !== "play" && (
            <div className="pop" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <h2 style={{ color: "#ffe66d", fontSize: "1.9rem" }}>{t.shapeSorter.great}</h2>
              <StarRating stars={Object.entries(MILESTONES).filter(([l]) => Number(l) <= level).length} />
              {phase === "open" ? (
                <button className="btn btn-green bounce" style={{ fontSize: "1.5rem", padding: "14px 36px" }} onClick={nextLevel}>
                  📦 ➡️
                </button>
              ) : (
                <button className="btn btn-orange" style={{ fontSize: "1.4rem", padding: "14px 36px" }} onClick={restart}>
                  🔄 {t.shapeSorter.again}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* dragged piece */}
      {drag?.moved && piece && (
        <div style={{ position: "fixed", left: drag.x, top: drag.y, transform: "translate(-50%, -50%) scale(1.05)", pointerEvents: "none", zIndex: 1000 }}>
          <ShapeIcon shape={piece.shape} fill={COLORS[piece.color].hex} size={Math.min(pieceSize, hole * 0.8)} />
        </div>
      )}

      {/* piece sinking into the hole */}
      {dropping && (
        <div
          style={{
            position: "fixed",
            left: dropping.x,
            top: dropping.y,
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
            zIndex: 1000,
            animation: "shrinkAway 0.6s ease-in forwards",
          }}
        >
          <ShapeIcon shape={dropping.piece.shape} fill={COLORS[dropping.piece.color].hex} size={hole * 0.8} />
        </div>
      )}

      {bursts.map((b) => (
        <div key={b.id} style={{ position: "fixed", left: 0, top: 0, pointerEvents: "none", zIndex: 1001 }}>
          <Burst x={b.x} y={b.y} color={b.color} emoji="✨" count={8} radius={90} />
        </div>
      ))}
    </GameShell>
  );
};

export default ShapeSorterGame;
