import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import ColoringArt, { COLORING_REGIONS } from "../components/art/ColoringArt";
import Icon from "../components/Icon";
import GameShell from "../components/GameShell";
import { IconArrow, IconCheck, IconRefresh, IconSparkle } from "../components/Icons";
import { COLORING_SCENES, MISSIONS, PALETTE, type ColorId } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "coloring")!;

const ColoringGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, lang, word } = useLang();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [colorId, setColorId] = useState<ColorId>("red");
  const [completed, setCompleted] = useState(false);
  const timers = useRef<number[]>([]);
  const scene = COLORING_SCENES[sceneIndex];
  const regions = COLORING_REGIONS[scene];
  const sceneTitle = t.games.coloring[scene] as string;

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const startScene = (index: number) => {
    setSceneIndex(index);
    setFills({});
    setColorId("red");
    setCompleted(false);
  };

  const pickColor = (id: ColorId) => {
    setColorId(id);
    sounds.play("tap");
    sounds.say(`word.${id}`, lang);
  };

  const paint = (regionId: string) => {
    if (completed) return;
    const hex = PALETTE.find((c) => c.id === colorId)!.hex;
    if (fills[regionId] === hex) return;
    const next = { ...fills, [regionId]: hex };
    setFills(next);
    sounds.play("paint");
    if (regions.every((id) => Boolean(next[id]))) {
      setCompleted(true);
      later(() => {
        sounds.play("success");
        sounds.play("sparkle");
      }, 180);
      const nextIndex = sceneIndex + 1;
      if (sceneIndex === COLORING_SCENES.length - 1) {
        later(() => onComplete(3), 900);
      } else {
        if (nextIndex === 2) onComplete(1, { silent: true });
        if (nextIndex === 4) onComplete(2, { silent: true });
        if (nextIndex === 6) onComplete(2, { silent: true });
      }
    }
  };

  const nextPicture = () => {
    if (!completed || sceneIndex >= COLORING_SCENES.length - 1) return;
    sounds.play("whoosh");
    startScene(sceneIndex + 1);
  };

  const resetPicture = () => {
    sounds.play("whoosh");
    setFills({});
    setCompleted(false);
  };

  return (
    <GameShell mission={mission} current={sceneIndex + 1} total={COLORING_SCENES.length} onBack={onBack} introKey="game.coloring">
      <div className="coloring-stage">
        <div className={`coloring-paper${completed ? " is-complete" : ""}`}>
          <button type="button" className="coloring-reset" onClick={resetPicture} aria-label={t.common.restart} title={t.common.restart}>
            <IconRefresh size={19} />
          </button>
          <div className="coloring-canvas">
            <ColoringArt scene={scene} fills={fills} onPaint={paint} title={sceneTitle} />
            {completed && <div className="coloring-finish"><span aria-hidden="true"><IconSparkle size={30} /></span></div>}
          </div>
        </div>

        {completed && sceneIndex < COLORING_SCENES.length - 1 ? (
          <div className="coloring-palette-card bb-done-card">
            <button type="button" className="bb-next-btn" onClick={nextPicture} autoFocus>
              <span>{t.common.next}</span><Icon name="next" />
            </button>
          </div>
        ) : (
        <div className="coloring-palette-card">
          <div className="palette-grid">
            {PALETTE.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className={`paint-pot${colorId === c.id ? " is-selected" : ""}`}
                onClick={() => pickColor(c.id)}
                aria-label={word(c.id)}
                aria-pressed={colorId === c.id}
                style={{ "--swatch": c.hex, "--delay": `${i * 0.04}s` } as React.CSSProperties}
              >
                <span className="paint-pot-color">{colorId === c.id && <IconCheck size={20} />}</span>
              </button>
            ))}
          </div>
        </div>
        )}
      </div>
    </GameShell>
  );
};

export default ColoringGame;
