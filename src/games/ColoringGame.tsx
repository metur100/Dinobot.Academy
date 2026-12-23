import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import ColoringArt, { COLORING_REGIONS } from "../components/art/ColoringArt";
import { IconArrow, IconCheck, IconRefresh, IconSparkle } from "../components/Icons";
import { COLORING_SCENES, MISSIONS, PALETTE, type ColorId } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "coloring")!;

const ColoringGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang, word } = useLang();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [colorId, setColorId] = useState<ColorId | null>(null);
  const [completed, setCompleted] = useState(false);
  const [toast, setToast] = useState(false);
  const [pause, setPause] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  const scene = COLORING_SCENES[sceneIndex];
  const regions = COLORING_REGIONS[scene];
  const totalRegions = regions.length;
  const filledRegions = regions.filter((r) => Boolean(fills[r])).length;
  const sceneTitle = t.games.coloring[scene] as string;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  useEffect(() => {
    if (pause || completed) return;
    const key = sceneIndex === 0 ? "coloring.welcome" : "coloring.next";
    const id = window.setTimeout(() => sounds.say(key, lang), 480);
    return () => window.clearTimeout(id);
  }, [sceneIndex, lang, pause, completed]);

  const startScene = (index: number) => {
    setSceneIndex(index);
    setFills({});
    setColorId(null);
    setCompleted(false);
    setToast(false);
    setPendingNext(null);
    setPause(false);
  };

  const pickColor = (id: ColorId) => {
    const color = PALETTE.find((c) => c.id === id)!;
    setColorId(id);
    setToast(false);
    sounds.play("tap");
    sounds.say(`word.${id}`, lang);
  };

  const paint = (regionId: string) => {
    if (!colorId) {
      setToast(true);
      sounds.play("soft");
      sounds.say("coloring.welcome", lang);
      later(() => setToast(false), 1800);
      return;
    }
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
        sounds.say("coloring.done", lang);
      }, 180);
      if (sceneIndex === COLORING_SCENES.length - 1) {
        later(() => onComplete(3), 1100);
      }
    }
  };

  const nextPicture = () => {
    if (!completed || sceneIndex >= COLORING_SCENES.length - 1) return;
    const nextIndex = sceneIndex + 1;
    if (nextIndex === 2) onComplete(1, { silent: true });
    if (nextIndex === 4) onComplete(2, { silent: true });
    sounds.play("whoosh");
    setPendingNext(nextIndex);
    setPause(true);
  };

  const resetPicture = () => {
    sounds.play("whoosh");
    setFills({});
    setCompleted(false);
    setToast(false);
  };

  const promptText = completed ? t.games.coloring.allDone : vt(sceneIndex === 0 ? "coloring.welcome" : "coloring.next");
  const repeatPrompt = () => {
    sounds.play("tap");
    sounds.say(completed ? "coloring.done" : sceneIndex === 0 ? "coloring.welcome" : "coloring.next", lang);
  };

  return (
    <GameShell mission={mission} current={sceneIndex + 1} total={COLORING_SCENES.length} onBack={onBack} wide>
      <div className="activity coloring-activity">
        <PromptBubble text={promptText} onRepeat={repeatPrompt} mascot="tala" tone={completed ? "good" : "plain"} />

        <div className="coloring-stage">
          <div className={`coloring-paper${completed ? " is-complete" : ""}`}>
            <div className="coloring-paper-head">
              <span className="eyebrow">{t.games.coloring.picture} {sceneIndex + 1} / {COLORING_SCENES.length}</span>
              <strong>{sceneTitle}</strong>
            </div>
            <div className="coloring-canvas">
              <ColoringArt scene={scene} fills={fills} onPaint={paint} title={sceneTitle} />
              {completed && (
                <div className="coloring-finish">
                  <span><IconSparkle size={22} /> {t.games.coloring.allDone} <IconSparkle size={22} /></span>
                  {sceneIndex < COLORING_SCENES.length - 1 && (
                    <button type="button" className="btn btn-primary" onClick={nextPicture}>
                      {t.common.next} <IconArrow dir="right" size={20} />
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="coloring-paper-foot">
              <span className={`coloring-toast${toast ? " is-visible" : ""}`}>{t.games.coloring.pickColorFirst}</span>
              <button type="button" className="coloring-reset" onClick={resetPicture} aria-label={t.games.coloring.reset}>
                <IconRefresh size={18} /> {t.games.coloring.reset}
              </button>
            </div>
          </div>

          <aside className="coloring-side">
            <div className="coloring-palette-card">
              <div className="coloring-side-head">
                <span className="eyebrow">{t.games.coloring.palette}</span>
                <span className="coloring-count">{filledRegions} / {totalRegions} {t.games.coloring.painted}</span>
              </div>
              <div className="coloring-dots" aria-hidden="true">
                {regions.map((r) => <i key={r} className={fills[r] ? "is-done" : ""} style={fills[r] ? { background: fills[r] } : undefined} />)}
              </div>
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
                    <span className="paint-pot-name">{word(c.id)}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="coloring-tip">
              <span aria-hidden="true"><IconSparkle size={20} /></span>
              <p>{t.games.coloring.palette}: {colorId ? word(colorId) : "…"}</p>
            </div>
          </aside>
        </div>
      </div>

      {pause && pendingNext !== null && <CozyPause onDone={() => startScene(pendingNext)} />}
    </GameShell>
  );
};

export default ColoringGame;
