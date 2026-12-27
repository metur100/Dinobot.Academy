import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { alphabet } from "../data/speech";
import { shuffle } from "../utils/shuffle";
import { missionById, tx, useLater } from "./kit";

const SIZE = 600;
const PER_PLAY = 5;
const COLORS = ["#F08A5D", "#6EA5CF", "#5FAE8C", "#C98BD0", "#E2A33E", "#E46F6F"];
const TIP = tx("Paint over the letter with your finger", "Male mit dem Finger über den Buchstaben", "Prstom oboji slovo");
const TIP_NUM = tx("Paint over the number with your finger", "Male mit dem Finger über die Zahl", "Prstom oboji broj");

interface Glyph { text: string; voice: string; picture?: string }

/**
 * Tracing: a big dotted letter (or number). The child paints over it with a finger;
 * when most of the letter is covered it fills in, says its sound and moves on.
 */
const TraceGame: React.FC<GameProps & { kind: "letters" | "numbers" }> = ({ kind, onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById(kind === "letters" ? "letterTrace" : "numberTrace");
  const later = useLater();

  const glyphs = useMemo<Glyph[]>(() => {
    if (kind === "numbers") {
      const max = Math.min(10, 4 + level * 2);
      const nums = shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, PER_PLAY);
      return nums.map((n) => ({ text: String(n), voice: `number.${n}` }));
    }
    return shuffle(alphabet(lang)).slice(0, PER_PLAY).map((s) => ({
      text: s.label.length > 1 ? s.label : s.label.toUpperCase(),
      voice: `snd.${lang}.${s.id}`,
      picture: s.words[0],
    }));
  }, [kind, lang, level]);

  const [round, setRound] = useState(0);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const [cover, setCover] = useState(0);
  const glyph = glyphs[round];
  const color = COLORS[round % COLORS.length];

  const canvas = useRef<HTMLCanvasElement>(null);
  const samples = useRef<{ x: number; y: number; hit: boolean }[]>([]);
  const hits = useRef(0);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const brush = 46 - level * 3;

  // Draw the dotted guide and build the list of sample points inside the glyph.
  useEffect(() => {
    let cancelled = false;
    const setup = async () => {
      try { await document.fonts?.ready; } catch { /* fonts optional */ }
      if (cancelled || !canvas.current) return;
      const c = canvas.current.getContext("2d")!;
      const len = glyph.text.length;
      const fontSize = len > 1 ? 360 : 470;
      const font = `700 ${fontSize}px Fredoka, Nunito, sans-serif`;

      const mask = document.createElement("canvas");
      mask.width = SIZE;
      mask.height = SIZE;
      const m = mask.getContext("2d")!;
      m.font = font;
      m.textAlign = "center";
      m.textBaseline = "middle";
      m.fillStyle = "#000";
      m.fillText(glyph.text, SIZE / 2, SIZE / 2 + fontSize * 0.04);
      const data = m.getImageData(0, 0, SIZE, SIZE).data;
      const list: { x: number; y: number; hit: boolean }[] = [];
      for (let y = 4; y < SIZE; y += 10) {
        for (let x = 4; x < SIZE; x += 10) {
          if (data[(y * SIZE + x) * 4 + 3] > 128) list.push({ x, y, hit: false });
        }
      }
      samples.current = list;
      hits.current = 0;
      setCover(0);
      doneRef.current = false;
      setDone(false);

      c.clearRect(0, 0, SIZE, SIZE);
      c.font = font;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "#f3ead9";
      c.fillText(glyph.text, SIZE / 2, SIZE / 2 + fontSize * 0.04);
      c.setLineDash([4, 16]);
      c.lineCap = "round";
      c.lineWidth = 8;
      c.strokeStyle = "#c8b48f";
      c.strokeText(glyph.text, SIZE / 2, SIZE / 2 + fontSize * 0.04);
      c.setLineDash([]);
    };
    void setup();
    sounds.cue(glyph.voice, lang);
    return () => { cancelled = true; };
  }, [glyph, lang]);

  const toCanvas = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
  };

  const paint = (p: { x: number; y: number }) => {
    const c = canvas.current!.getContext("2d")!;
    const from = last.current ?? p;
    c.strokeStyle = color;
    c.lineWidth = brush * 2;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.globalCompositeOperation = "source-atop";
    c.beginPath();
    c.moveTo(from.x, from.y);
    c.lineTo(p.x, p.y);
    c.stroke();
    c.globalCompositeOperation = "source-over";
    last.current = p;

    // Mark the samples the brush touched along the segment.
    const steps = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 12));
    for (let i = 0; i <= steps; i++) {
      const x = from.x + ((p.x - from.x) * i) / steps;
      const y = from.y + ((p.y - from.y) * i) / steps;
      for (const s of samples.current) {
        if (!s.hit && (s.x - x) ** 2 + (s.y - y) ** 2 < brush * brush) { s.hit = true; hits.current++; }
      }
    }
    const share = samples.current.length ? hits.current / samples.current.length : 0;
    setCover(share);
    if (share >= 0.82 && !doneRef.current) finish();
  };

  const finish = () => {
    doneRef.current = true;
    setDone(true);
    drawing.current = false;
    const c = canvas.current!.getContext("2d")!;
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = color;
    c.fillRect(0, 0, SIZE, SIZE);
    c.globalCompositeOperation = "source-over";
    sounds.play("success");
    sounds.say(glyph.voice, lang);
    const next = round + 1;
    if (next >= glyphs.length) later(() => onComplete(3), 1600);
    else {
      if (next === 2) onComplete(1, { silent: true });
      if (next === 4) onComplete(2, { silent: true });
      later(() => setRound(next), 1700);
    }
  };

  return (
    <GameShell mission={mission} current={round + 1} total={glyphs.length} onBack={onBack} introKey="ins.trace">
      <div className="kit-trace">
        <div className="kit-trace-head">
          <p className="bb-maze-tip">{(kind === "letters" ? TIP : TIP_NUM)[lang]}</p>
          {glyph.picture && (
            <button type="button" className="kit-trace-pic" onClick={() => { sounds.play("tap"); sounds.say(glyph.voice, lang); }} aria-label={glyph.text}>
              <Picto id={glyph.picture} />
            </button>
          )}
        </div>
        <div className="kit-square">
          <div className={`kit-trace-board${done ? " is-done" : ""}`}>
          <canvas
            ref={canvas}
            width={SIZE}
            height={SIZE}
            onPointerDown={(e) => {
              if (done) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              last.current = null;
              paint(toCanvas(e));
            }}
            onPointerMove={(e) => { if (drawing.current && !done) paint(toCanvas(e)); }}
            onPointerUp={() => { drawing.current = false; last.current = null; }}
            onPointerCancel={() => { drawing.current = false; last.current = null; }}
          />
        </div>
        </div>
        <span className="bb-catch-meter kit-trace-meter"><i style={{ width: `${Math.min(100, (cover / 0.82) * 100)}%`, background: color }} /></span>
      </div>
    </GameShell>
  );
};

export default TraceGame;
