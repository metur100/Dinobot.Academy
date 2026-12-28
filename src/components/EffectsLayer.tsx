import React, { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";

/** Combo milestones: shown rarely, so they stay special. */
const COMBO_AT = new Set([3, 5, 8, 12, 16, 20]);

interface Burst { id: number; x: number; y: number; n: number; kind: "pop" | "success" | "finish" | "miss"; }

const TAPPABLE = "button, [role=\"button\"], a, label, [draggable=\"true\"], .card, .picto-tile, li";

/** Restarts a one-shot CSS animation class on an element. */
function flash(el: Element | null, cls: string, ms: number) {
  if (!el || !el.isConnected) return;
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
  window.setTimeout(() => el.classList.remove(cls), ms);
}
const COLORS = ["#F5C358", "#F08A72", "#7CCBB3", "#7BAEEB", "#B79BE0", "#EC8FB0", "#FFE6A1"];

/** A tiny, dependency-free particle layer fed by the sound manager + pointer position. */
const EffectsLayer: React.FC = () => {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const { lang } = useLang();
  const [combo, setCombo] = useState<{ n: number; id: number } | null>(null);
  const streak = useRef(0);
  const lastWin = useRef(0);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const lastTarget = useRef<{ el: Element | null; at: number }>({ el: null, at: 0 });
  const point = useRef({ x: typeof window === "undefined" ? 200 : window.innerWidth / 2, y: typeof window === "undefined" ? 300 : window.innerHeight * 0.42 });

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      point.current = { x: e.clientX, y: e.clientY };
      const t = e.target as Element | null;
      lastTarget.current = { el: t?.closest?.(TAPPABLE) ?? t, at: Date.now() };
    };
    const onFeedback = (e: Event) => {
      const name = (e as CustomEvent<{ name?: string }>).detail?.name;
      if (!name || !["success", "finish", "star", "pop", "soft"].includes(name)) return;
      // Feedback on the thing the child just touched: a shake when wrong, a bounce when right.
      const recent = Date.now() - lastTarget.current.at < 2500 ? lastTarget.current.el : null;
      if (name === "soft") { flash(recent, "bb-wrong", 650); streak.current = 0; }
      if (name === "finish") streak.current = 0;
      if (name === "success") {
        // A long pause (or a new game) starts a fresh run.
        if (Date.now() - lastWin.current > 20000) streak.current = 0;
        lastWin.current = Date.now();
        streak.current += 1;
        if (COMBO_AT.has(streak.current)) {
          const id = nextId.current++;
          setCombo({ n: streak.current, id });
          timers.current.push(window.setTimeout(() => setCombo((c) => (c?.id === id ? null : c)), 1700));
        }
      }
      if (name === "success") flash(recent, "bb-right", 700);
      const kind: Burst["kind"] = name === "finish" ? "finish" : name === "pop" ? "pop" : name === "soft" ? "miss" : "success";
      if (kind === "miss" && !recent) return;
      const n = kind === "finish" ? 42 : kind === "success" ? 16 : kind === "miss" ? 7 : 10;
      const center = kind === "finish";
      const x = center ? window.innerWidth / 2 : point.current.x;
      const y = center ? window.innerHeight * 0.42 : point.current.y;
      const burst: Burst = { id: nextId.current++, x: Math.max(10, Math.min(window.innerWidth - 10, x)), y: Math.max(10, Math.min(window.innerHeight - 10, y)), n, kind };
      setBursts((prev) => [...prev.slice(-5), burst]);
      timers.current.push(window.setTimeout(() => setBursts((prev) => prev.filter((b) => b.id !== burst.id)), kind === "finish" ? 1500 : 950));
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("tala:feedback", onFeedback);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("tala:feedback", onFeedback);
      timers.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div className="fx-layer" aria-hidden="true">
      {combo && (
        <div key={combo.id} className="fx-combo"><Icon name="flame" /><b>{combo.n}</b> {APP_TEXT[lang].game.combo}</div>
      )}
      {bursts.map((b) => (
        <div key={b.id} className={`fx-burst fx-burst--${b.kind}`} style={{ left: `${b.x}px`, top: `${b.y}px` }}>
          {Array.from({ length: b.n }, (_, i) => {
            const angle = (i / b.n) * Math.PI * 2 + (b.id % 7) * 0.23;
            const radius = (b.kind === "pop" ? 42 : b.kind === "miss" ? 34 : b.kind === "finish" ? 150 : 70) * (0.65 + (i % 4) * 0.17);
            return (
              <i
                key={i}
                style={{
                  "--dx": `${Math.cos(angle) * radius}px`,
                  "--dy": `${Math.sin(angle) * radius + (b.kind === "finish" ? -40 : 26)}px`,
                  "--rot": `${(i % 2 ? 1 : -1) * (110 + i * 13)}deg`,
                  "--color": b.kind === "miss" ? "#C9B49C" : COLORS[i % COLORS.length],
                  "--delay": `${(i % 4) * 0.015}s`,
                  "--size": `${i % 5 === 0 ? 11 : 7}px`,
                } as React.CSSProperties}
              />
            );
          })}
        </div>
      ))}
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
