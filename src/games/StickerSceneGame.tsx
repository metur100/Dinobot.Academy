import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { dragProps } from "../utils/drag";

type Payload = { kind: "new"; sticker: string } | { kind: "move"; key: number };
interface Placed { key: number; sticker: string; x: number; y: number; }
interface Config { scene: string; sky: string; stickers: string[]; goal: number; }
const SPOTS: [number, number][] = [[50, 52], [28, 36], [72, 36], [30, 68], [70, 68], [50, 24], [50, 78], [19, 52], [81, 52], [50, 90], [35, 20], [65, 20]];

const StickerSceneGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { t, lang } = useLang();
  const config = mission.config as Config;
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [completed, setCompleted] = useState(false);
  const nextKey = useRef(1);
  const spot = useRef(0);
  const timers = useRef<number[]>([]);
  const sceneRef = useRef<HTMLDivElement>(null);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const add = (sticker: string, x: number, y: number) => {
    if (completed) return;
    const next = [...placed, { key: nextKey.current++, sticker, x, y }];
    setPlaced(next);
    sounds.play("pop");
    const goal = config.goal ?? 8;
    if (next.length >= goal) {
      setCompleted(true);
      sounds.play("success");
      sounds.play("sparkle");
      later(() => onComplete(3), 900);
    } else {
      if (next.length === Math.ceil(goal / 3)) onComplete(1, { silent: true });
      if (next.length === Math.ceil((2 * goal) / 3)) onComplete(2, { silent: true });
    }
  };

  const handleDrop = (payload: Payload, dropId: string | null, point: { x: number; y: number }) => {
    if (dropId !== "gsticker-scene" || !sceneRef.current) return;
    const rect = sceneRef.current.getBoundingClientRect();
    const x = Math.max(9, Math.min(91, ((point.x - rect.left) / rect.width) * 100));
    const y = Math.max(12, Math.min(88, ((point.y - rect.top) / rect.height) * 100));
    if (payload.kind === "new") add(payload.sticker, x, y);
    else {
      sounds.play("tap");
      setPlaced((prev) => prev.map((p) => (p.key === payload.key ? { ...p, x, y } : p)));
    }
  };

  const addByTap = (sticker: string) => {
    const [x, y] = SPOTS[spot.current % SPOTS.length];
    spot.current += 1;
    add(sticker, x, y);
  };

  return (
    <GameShell mission={mission} current={Math.min(placed.length + 1, config.goal)} total={config.goal} onBack={onBack}>
      <div className="sticker-stage">
        <div ref={sceneRef} className={`sticker-scene sticker-scene--generic sticker-scene--${config.scene}`} data-drop="gsticker-scene" style={{ background: config.sky }}>
          <span className="sticker-scene-title">{mission.title[lang]}</span>
          <span className="sticker-scene-deco" aria-hidden="true"><i /><i /><i /><i /></span>
          {placed.map((p) => (
            <button
              key={p.key}
              type="button"
              className="sticker-placed"
              style={{ left: `${p.x}%`, top: `${p.y}%`, zIndex: p.key } as React.CSSProperties}
              {...dragProps<Payload>({ kind: "move", key: p.key }, { onDrop: handleDrop, onTap: () => undefined })}
              aria-label={p.sticker}
            >
              <Picto id={p.sticker} />
            </button>
          ))}
          {completed && <span className="sticker-done-burst" aria-hidden="true">✦</span>}
        </div>
        <div className="sticker-tray" aria-label={t.common.home}>
          {config.stickers.map((sticker, i) => (
            <button
              key={`${sticker}-${i}`}
              type="button"
              className="sticker-tray-item"
              style={{ "--delay": `${i * 0.03}s` } as React.CSSProperties}
              {...dragProps<Payload>({ kind: "new", sticker }, { onDrop: handleDrop, onTap: (p) => p.kind === "new" && addByTap(p.sticker) })}
              aria-label={sticker}
            >
              <Picto id={sticker} />
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default StickerSceneGame;
