import React, { useEffect, useRef, useState } from "react";
import { TikoMascot } from "./art/Mascots";

interface Burst { id: number; x: number; y: number; n: number; kind: "pop" | "success" | "finish"; }
const COLORS = ["#F5C358", "#F08A72", "#7CCBB3", "#7BAEEB", "#B79BE0", "#EC8FB0", "#FFE6A1"];

/** A tiny, dependency-free particle layer fed by the sound manager + pointer position. */
const EffectsLayer: React.FC = () => {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [cheer, setCheer] = useState(0);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const cheerTimer = useRef<number | null>(null);
  const point = useRef({ x: typeof window === "undefined" ? 200 : window.innerWidth / 2, y: typeof window === "undefined" ? 300 : window.innerHeight * 0.42 });

  useEffect(() => {
    const onDown = (e: PointerEvent) => { point.current = { x: e.clientX, y: e.clientY }; };
    const onFeedback = (e: Event) => {
      const name = (e as CustomEvent<{ name?: string }>).detail?.name;
      if (!name || !["success", "finish", "star", "pop"].includes(name)) return;
      const kind: Burst["kind"] = name === "finish" ? "finish" : name === "pop" ? "pop" : "success";
      const n = kind === "finish" ? 42 : kind === "success" ? 22 : 10;
      const center = kind === "finish";
      const x = center ? window.innerWidth / 2 : point.current.x;
      const y = center ? window.innerHeight * 0.42 : point.current.y;
      const burst: Burst = { id: nextId.current++, x: Math.max(10, Math.min(window.innerWidth - 10, x)), y: Math.max(10, Math.min(window.innerHeight - 10, y)), n, kind };
      setBursts((prev) => [...prev.slice(-5), burst]);
      timers.current.push(window.setTimeout(() => setBursts((prev) => prev.filter((b) => b.id !== burst.id)), kind === "finish" ? 1500 : 950));
      if (kind === "success" || kind === "finish") {
        setCheer((c) => c + 1);
        if (cheerTimer.current) window.clearTimeout(cheerTimer.current);
        cheerTimer.current = window.setTimeout(() => setCheer(0), 720);
      }
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("tala:feedback", onFeedback);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("tala:feedback", onFeedback);
      timers.current.forEach((id) => window.clearTimeout(id));
      if (cheerTimer.current) window.clearTimeout(cheerTimer.current);
    };
  }, []);

  return (
    <div className="fx-layer" aria-hidden="true">
      {bursts.map((b) => (
        <div key={b.id} className={`fx-burst fx-burst--${b.kind}`} style={{ left: `${b.x}px`, top: `${b.y}px` }}>
          {Array.from({ length: b.n }, (_, i) => {
            const angle = (i / b.n) * Math.PI * 2 + (b.id % 7) * 0.23;
            const radius = (b.kind === "pop" ? 42 : b.kind === "finish" ? 150 : 88) * (0.65 + (i % 4) * 0.17);
            return (
              <i
                key={i}
                style={{
                  "--dx": `${Math.cos(angle) * radius}px`,
                  "--dy": `${Math.sin(angle) * radius + (b.kind === "finish" ? -40 : 26)}px`,
                  "--rot": `${(i % 2 ? 1 : -1) * (110 + i * 13)}deg`,
                  "--color": COLORS[i % COLORS.length],
                  "--delay": `${(i % 4) * 0.015}s`,
                  "--size": `${i % 5 === 0 ? 11 : 7}px`,
                } as React.CSSProperties}
              />
            );
          })}
        </div>
      ))}
      {cheer > 0 && (
        <div key={cheer} className="fx-cheer"><TikoMascot /></div>
      )}
    </div>
  );
};

export const AmbientLayer: React.FC = () => (
  <div className="ambient-bg" aria-hidden="true">
    {Array.from({ length: 16 }, (_, i) => (
      <span
        key={i}
        className={`ambient-float ambient-float--${i % 4}`}
        style={{
          "--x": `${(i * 23 + 5) % 96}%`,
          "--y": `${(i * 41 + 11) % 90}%`,
          "--size": `${10 + (i % 5) * 5}px`,
          "--dur": `${9 + (i % 6) * 2.3}s`,
          "--delay": `${(i % 7) * 0.9}s`,
        } as React.CSSProperties}
      />
    ))}
    <span className="ambient-sun" />
  </div>
);

export default EffectsLayer;
