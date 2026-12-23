import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import ObjectIcon from "../components/art/ObjectIcon";
import GameShell from "../components/GameShell";
import { IconArrow, IconSparkle } from "../components/Icons";
import { MISSIONS, STICKER_SCENES } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { dragProps } from "../utils/drag";

const mission = MISSIONS.find((m) => m.id === "stickerStudio")!;
const DEFAULT_SPOTS: [number, number][] = [[50, 50], [28, 36], [72, 37], [28, 68], [72, 68], [50, 25], [50, 75], [20, 52], [80, 52], [50, 86]];

type StickerPayload = { kind: "new"; sticker: string } | { kind: "move"; key: number };
interface PlacedSticker { key: number; sticker: string; x: number; y: number; }

const StickerStudioGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t } = useLang();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [placed, setPlaced] = useState<PlacedSticker[]>([]);
  const [completed, setCompleted] = useState(false);
  const nextKey = useRef(1);
  const spotCursor = useRef(0);
  const timers = useRef<number[]>([]);
  const sceneRef = useRef<HTMLDivElement>(null);
  const scene = STICKER_SCENES[sceneIndex];

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const addSticker = (sticker: string, x: number, y: number) => {
    const key = nextKey.current++;
    const next = [...placed, { key, sticker, x, y }];
    setPlaced(next);
    sounds.play("pop");
    if (next.length === 6 && !completed) {
      setCompleted(true);
      sounds.play("success");
      sounds.play("sparkle");
      const nextIndex = sceneIndex + 1;
      if (sceneIndex === STICKER_SCENES.length - 1) {
        timers.current.push(window.setTimeout(() => onComplete(3), 900));
      } else if (nextIndex === 1) {
        onComplete(1, { silent: true });
      } else {
        onComplete(2, { silent: true });
      }
    }
  };

  const moveSticker = (key: number, x: number, y: number) => {
    sounds.play("tap");
    setPlaced((prev) => prev.map((s) => (s.key === key ? { ...s, x, y } : s)));
  };

  const handleDrop = (payload: StickerPayload, dropId: string | null, point: { x: number; y: number }) => {
    if (dropId !== "sticker-scene") return;
    const el = sceneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(9, Math.min(91, ((point.x - rect.left) / rect.width) * 100));
    const y = Math.max(12, Math.min(88, ((point.y - rect.top) / rect.height) * 100));
    if (payload.kind === "new") addSticker(payload.sticker, x, y);
    else moveSticker(payload.key, x, y);
  };

  const addFromTap = (sticker: string) => {
    const [x, y] = DEFAULT_SPOTS[spotCursor.current % DEFAULT_SPOTS.length];
    spotCursor.current += 1;
    addSticker(sticker, x, y);
  };

  const startScene = (index: number) => {
    setSceneIndex(index);
    setPlaced([]);
    setCompleted(false);
    spotCursor.current = 0;
    sounds.play("whoosh");
  };

  return (
    <GameShell mission={mission} current={sceneIndex + 1} total={STICKER_SCENES.length} onBack={onBack} introKey="game.stickers">
      <div className="sticker-stage">
        <div
          ref={sceneRef}
          className={`sticker-scene sticker-scene--${scene.id}`}
          data-drop="sticker-scene"
          style={{ background: scene.sky }}
        >
          <span className="sticker-scene-title">{t.games.stickerStudio[scene.id]}</span>
          <span className="sticker-scene-deco" aria-hidden="true"><i /><i /><i /><i /></span>
          {placed.map((s) => (
            <button
              key={s.key}
              type="button"
              className="sticker-placed"
              style={{ left: `${s.x}%`, top: `${s.y}%`, zIndex: s.key } as React.CSSProperties}
              {...dragProps<StickerPayload>({ kind: "move", key: s.key }, {
                onDrop: handleDrop,
                onTap: () => undefined,
              })}
              aria-label={s.sticker}
            >
              <ObjectIcon name={s.sticker as any} />
            </button>
          ))}
          {completed && sceneIndex < STICKER_SCENES.length - 1 && (
            <button type="button" className="sticker-next btn btn-primary btn-large" onClick={() => startScene(sceneIndex + 1)}>
              {t.common.next} <IconArrow dir="right" size={22} />
            </button>
          )}
        </div>

        <div className="sticker-tray" aria-label={t.games.stickerStudio.title}>
          {scene.stickers.map((sticker, i) => (
            <button
              key={`${sceneIndex}-${sticker}`}
              type="button"
              className="sticker-tray-item"
              style={{ "--delay": `${i * 0.035}s` } as React.CSSProperties}
              {...dragProps<StickerPayload>({ kind: "new", sticker }, {
                onDrop: handleDrop,
                onTap: (p) => p.kind === "new" && addFromTap(p.sticker),
              })}
              aria-label={sticker}
            >
              <ObjectIcon name={sticker as any} />
              <span aria-hidden="true"><IconSparkle size={13} /></span>
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default StickerStudioGame;
