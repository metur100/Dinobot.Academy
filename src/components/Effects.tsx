import React, { useMemo } from "react";

const CONFETTI_COLORS = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#4ecdc4"];

/** Full-screen confetti rain. Change `seed` to fire again. */
export const Confetti: React.FC<{ seed: number; count?: number; emojis?: string[] }> = ({ seed, count = 70, emojis }) => {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        i,
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dur: 1.8 + Math.random() * 1.6,
        dx: (Math.random() - 0.5) * 160,
        rot: (Math.random() - 0.5) * 1080,
        size: 8 + Math.random() * 10,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        emoji: emojis && Math.random() < 0.35 ? emojis[Math.floor(Math.random() * emojis.length)] : null,
        round: Math.random() < 0.4,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seed, count]
  );
  if (!seed) return null;
  return (
    <div key={seed} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 10000, overflow: "hidden" }}>
      {pieces.map((p) => (
        <span
          key={p.i}
          style={
            {
              position: "absolute",
              top: -30,
              left: `${p.left}%`,
              width: p.emoji ? undefined : p.size,
              height: p.emoji ? undefined : p.size * (p.round ? 1 : 0.5),
              borderRadius: p.round ? 99 : 2,
              background: p.emoji ? undefined : p.color,
              fontSize: p.emoji ? p.size * 2.4 : undefined,
              "--dx": `${p.dx}px`,
              "--rot": `${p.rot}deg`,
              animation: `confettiFall ${p.dur}s ${p.delay}s cubic-bezier(.25,.6,.5,1) forwards`,
              opacity: 0,
            } as React.CSSProperties
          }
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
};

/** Radial burst of dots / emojis at (x, y) inside a positioned parent. */
export const Burst: React.FC<{ x: number; y: number; color?: string; emoji?: string; count?: number; radius?: number }> = ({
  x,
  y,
  color = "#ffe66d",
  emoji,
  count = 10,
  radius = 70,
}) => (
  <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none", zIndex: 20 }}>
    {Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const r = radius * (0.7 + Math.random() * 0.5);
      return (
        <span
          key={i}
          style={
            {
              position: "absolute",
              left: emoji ? -12 : -7,
              top: emoji ? -12 : -7,
              width: emoji ? undefined : 14,
              height: emoji ? undefined : 14,
              borderRadius: 99,
              background: emoji ? undefined : i % 2 ? color : "#ffe66d",
              fontSize: emoji ? 22 : undefined,
              "--bx": `${Math.cos(a) * r}px`,
              "--by": `${Math.sin(a) * r}px`,
              animation: "burst 0.7s ease-out forwards",
            } as React.CSSProperties
          }
        >
          {emoji}
        </span>
      );
    })}
  </div>
);
