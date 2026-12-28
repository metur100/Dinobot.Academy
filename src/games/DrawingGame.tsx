import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto, { pictoSrc } from "../components/Picto";
import type { GameProps } from "../App";
import { APP_TEXT } from "../data/appText";
import { useLang } from "../data/LangContext";
import { missionById, tx } from "./kit";

const COLORS = ["#3b2a20", "#E46F6F", "#F08A5D", "#F2C94C", "#8CB25A", "#4FA7B5", "#6EA5CF", "#9A88CB", "#E88BB5", "#ffffff"];
const SIZES = [10, 22, 40];
const STAMPS = ["flower", "sun", "butterfly", "fish", "rainbow", "unicorn", "ladybug", "cat"];
const CLEAR = tx("Clear", "Löschen", "Obriši");
const STAMP = tx("Stamps", "Stempel", "Pečati");

type Tool = { kind: "pen"; color: string } | { kind: "rainbow" } | { kind: "eraser" } | { kind: "stamp"; id: string };

/** Free drawing: crayons, a rainbow brush, an eraser and picture stamps. "Next" saves the fun. */
const DrawingGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const mission = missionById("drawing");
  const canvas = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>({ kind: "pen", color: COLORS[1] });
  const [size, setSize] = useState(1);
  const [stamps, setStamps] = useState(false);
  const [strokes, setStrokes] = useState(0);
  const last = useRef<{ x: number; y: number } | null>(null);
  const hue = useRef(0);
  const images = useRef<Record<string, HTMLImageElement>>({});
  const size2 = useRef({ w: 900, h: 1100 });

  // Match the canvas to the paper so lines are never stretched.
  useEffect(() => {
    const el = canvas.current!;
    const r = el.parentElement!.getBoundingClientRect();
    const scale = Math.min(2, window.devicePixelRatio || 1);
    el.width = Math.round(r.width * scale);
    el.height = Math.round(r.height * scale);
    size2.current = { w: el.width, h: el.height };
    const c = el.getContext("2d")!;
    c.fillStyle = "#fffdf7";
    c.fillRect(0, 0, el.width, el.height);
  }, []);

  const at = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * size2.current.w, y: ((e.clientY - r.top) / r.height) * size2.current.h };
  };

  const stampAt = (p: { x: number; y: number }, id: string) => {
    const src = pictoSrc(id);
    if (!src) return;
    const img = images.current[src] ?? Object.assign(new Image(), { src });
    images.current[src] = img;
    const put = () => {
      const s = (90 + size * 50) * (size2.current.w / 700);
      canvas.current!.getContext("2d")!.drawImage(img, p.x - s / 2, p.y - s / 2, s, s);
    };
    if (img.complete) put(); else img.onload = put;
    sounds.play("pop");
    setStrokes((n) => n + 1);
  };

  const line = (p: { x: number; y: number }) => {
    const c = canvas.current!.getContext("2d")!;
    const from = last.current ?? p;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.lineWidth = SIZES[size] * (tool.kind === "eraser" ? 2 : 1) * (size2.current.w / 700);
    if (tool.kind === "rainbow") {
      hue.current = (hue.current + 6) % 360;
      c.strokeStyle = `hsl(${hue.current} 80% 62%)`;
    } else c.strokeStyle = tool.kind === "eraser" ? "#fffdf7" : tool.kind === "pen" ? tool.color : "#000";
    c.beginPath();
    c.moveTo(from.x, from.y);
    c.lineTo(p.x + 0.01, p.y);
    c.stroke();
    last.current = p;
  };

  const clear = () => {
    sounds.play("whoosh");
    const c = canvas.current!.getContext("2d")!;
    c.fillStyle = "#fffdf7";
    c.fillRect(0, 0, size2.current.w, size2.current.h);
  };

  return (
    <GameShell mission={mission} current={1} total={1} onBack={onBack}>
      <div className="kit-draw">
        <div className="kit-draw-paper">
          <canvas
            ref={canvas}
            onPointerDown={(e) => {
              const p = at(e);
              if (tool.kind === "stamp") { stampAt(p, tool.id); return; }
              e.currentTarget.setPointerCapture(e.pointerId);
              last.current = null;
              line(p);
              sounds.play("paint");
            }}
            onPointerMove={(e) => { if (last.current && tool.kind !== "stamp") line(at(e)); }}
            onPointerUp={() => { if (last.current) setStrokes((n) => n + 1); last.current = null; }}
            onPointerCancel={() => { last.current = null; }}
          />
          {strokes >= 3 && (
            <button type="button" className="bb-next-btn kit-draw-done" onClick={() => { sounds.play("success"); onComplete(3); }}>
              {a.game.next}
            </button>
          )}
        </div>
        {stamps ? (
          <div className="kit-draw-stamps">
            {STAMPS.map((id) => (
              <button key={id} type="button" data-stamp={id} className={`kit-draw-tool${tool.kind === "stamp" && tool.id === id ? " is-on" : ""}`} onClick={() => { sounds.play("tap"); setTool({ kind: "stamp", id }); }}>
                <Picto id={id} />
              </button>
            ))}
            <button type="button" className="kit-chip" onClick={() => setStamps(false)}>✕</button>
          </div>
        ) : (
          <div className="kit-draw-colors">
            {COLORS.map((c) => (
              <button key={c} type="button" className={`kit-draw-color${tool.kind === "pen" && tool.color === c ? " is-on" : ""}`} style={{ background: c }} onClick={() => { sounds.play("tap"); setTool({ kind: "pen", color: c }); }} aria-label={c} />
            ))}
            <button type="button" className={`kit-draw-color is-rainbow${tool.kind === "rainbow" ? " is-on" : ""}`} onClick={() => { sounds.play("tap"); setTool({ kind: "rainbow" }); }} aria-label="rainbow" />
          </div>
        )}
        <div className="kit-draw-tools">
          {SIZES.map((s, i) => (
            <button key={s} type="button" className={`kit-draw-tool kit-draw-size${size === i ? " is-on" : ""}`} onClick={() => { sounds.play("tap"); setSize(i); }} aria-label={`size ${i + 1}`}>
              <i style={{ width: 8 + i * 8, height: 8 + i * 8 }} />
            </button>
          ))}
          <button type="button" className={`kit-draw-tool${tool.kind === "eraser" ? " is-on" : ""}`} onClick={() => { sounds.play("tap"); setTool({ kind: "eraser" }); }} aria-label="eraser">
            <span className="kit-eraser" />
          </button>
          <button type="button" className={`kit-draw-tool${stamps ? " is-on" : ""}`} onClick={() => { sounds.play("tap"); setStamps(true); }} aria-label={STAMP[lang]}>
            <Picto id="butterfly" />
          </button>
          <button type="button" className="kit-chip" onClick={clear}>{CLEAR[lang]}</button>
        </div>
      </div>
    </GameShell>
  );
};

export default DrawingGame;
