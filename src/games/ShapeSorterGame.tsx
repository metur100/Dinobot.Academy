import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import ShapeGlyph from "../components/art/ShapeGlyph";
import { IconCheck } from "../components/Icons";
import { MISSIONS, SHAPES, type ShapeId } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "shapeSorter")!;
const LEVELS: number[][] = [
  [0, 1, 2, 3],
  [1, 2, 3, 4],
  [2, 3, 4, 5],
];

const ShapeSorterGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang, word } = useLang();
  const [levelIndex, setLevelIndex] = useState(0);
  const [seed, setSeed] = useState(0);
  const [selected, setSelected] = useState<ShapeId | null>(null);
  const [placed, setPlaced] = useState<ShapeId[]>([]);
  const [wrong, setWrong] = useState<ShapeId | null>(null);
  const [pause, setPause] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const [promptKey, setPromptKey] = useState("shapes.welcome");
  const [justPlaced, setJustPlaced] = useState<ShapeId | null>(null);
  const timers = useRef<number[]>([]);

  const shapes = useMemo(() => LEVELS[levelIndex].map((i) => SHAPES[i]), [levelIndex]);
  const pieces = useMemo(() => shuffle(shapes.map((s) => s.id)), [shapes, seed]);
  const holes = useMemo(() => shuffle(shapes.map((s) => s.id)), [shapes, seed]);
  const current = shapes.find((s) => s.id === selected);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  useEffect(() => {
    if (pause) return;
    const id = window.setTimeout(() => sounds.say(promptKey, lang), 480);
    return () => window.clearTimeout(id);
    // Only re-read when the prompt actually changes or language changes.
  }, [promptKey, lang, pause]);

  const startLevel = (index: number) => {
    setLevelIndex(index);
    setSelected(null);
    setPlaced([]);
    setWrong(null);
    setJustPlaced(null);
    setPendingNext(null);
    setPause(false);
    setPromptKey("shapes.next");
    setSeed((s) => s + 1);
  };

  const choosePiece = (id: ShapeId) => {
    if (pause || placed.includes(id)) return;
    setSelected(id);
    sounds.play("tap");
    sounds.say(`word.${id}`, lang);
  };

  const place = (holeId: ShapeId) => {
    if (!selected || pause || placed.includes(holeId)) return;
    if (selected === holeId) {
      const nextPlaced = [...placed, selected];
      setPlaced(nextPlaced);
      setSelected(null);
      setJustPlaced(holeId);
      setPromptKey("shapes.correct");
      sounds.play("success");
      sounds.play("sparkle");
      later(() => setJustPlaced(null), 650);

      if (nextPlaced.length === pieces.length) {
        const nextIndex = levelIndex + 1;
        if (nextIndex >= LEVELS.length) {
          later(() => onComplete(3), 1000);
        } else {
          onComplete(Math.min(2, nextIndex), { silent: true });
          later(() => {
            setPendingNext(nextIndex);
            setPause(true);
          }, 1000);
        }
      }
    } else {
      setWrong(holeId);
      sounds.play("soft");
      setPromptKey("shapes.almost");
      later(() => setWrong(null), 700);
    }
  };

  const repeatPrompt = () => {
    sounds.play("tap");
    if (selected) sounds.sayKeys(["shapes.welcome", `word.${selected}`], lang, 220);
    else sounds.say(promptKey, lang);
  };

  const placedCount = placed.length;

  return (
    <GameShell mission={mission} current={levelIndex + 1} total={LEVELS.length} onBack={onBack} wide>
      <div className="activity shapes-activity">
        <PromptBubble
          text={selected ? `${t.games.shapes.place}: ${word(selected)}` : vt(promptKey === "shapes.correct" ? "shapes.correct" : promptKey)}
          onRepeat={repeatPrompt}
          mascot="tiko"
          tone={promptKey === "shapes.correct" ? "good" : "plain"}
        />

        <div className="shapes-progress-row">
          <span className="eyebrow">{t.games.shapes.level} {levelIndex + 1}</span>
          <div className="dots-progress" aria-hidden="true">
            {pieces.map((id) => <i key={id} className={placed.includes(id) ? "is-done" : ""} />)}
          </div>
          <span>{placedCount} / {pieces.length}</span>
        </div>

        <div className="shapes-stage">
          <section className="shape-panel shape-panel--shelf" aria-label={t.games.shapes.shelf}>
            <span className="shape-panel-label">{t.games.shapes.shelf}</span>
            <div className="shape-shelf">
              {pieces.map((id) => {
                const def = SHAPES.find((s) => s.id === id)!;
                const done = placed.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    className={`shape-piece${selected === id ? " is-selected" : ""}${done ? " is-placed" : ""}`}
                    style={{ "--shape-color": def.color, "--shape-soft": def.soft } as React.CSSProperties}
                    onClick={() => choosePiece(id)}
                    disabled={done || pause}
                    aria-label={word(id)}
                    aria-pressed={selected === id}
                  >
                    <ShapeGlyph shape={id} color={def.color} />
                    <span>{word(id)}</span>
                    {done && <i className="shape-placed-check"><IconCheck size={18} /></i>}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="shape-panel shape-panel--nest" aria-label={t.games.shapes.nest}>
            <span className="shape-panel-label">{t.games.shapes.nest}</span>
            <div className={`shape-nest${selected ? " is-armed" : ""}`}>
              <span className="shape-nest-straw shape-nest-straw--a" aria-hidden="true" />
              <span className="shape-nest-straw shape-nest-straw--b" aria-hidden="true" />
              <div className="shape-holes">
                {holes.map((id) => {
                  const def = SHAPES.find((s) => s.id === id)!;
                  const filled = placed.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={[
                        "shape-hole",
                        filled ? "is-filled" : "",
                        wrong === id ? "is-wrong" : "",
                        justPlaced === id ? "is-new" : "",
                      ].join(" ")}
                      style={{ "--shape-color": def.color, "--shape-soft": def.soft } as React.CSSProperties}
                      onClick={() => place(id)}
                      disabled={filled || !selected || pause}
                      aria-label={`${t.games.shapes.place}: ${word(id)}`}
                    >
                      {filled ? (
                        <>
                          <ShapeGlyph shape={id} color={def.color} />
                          <i className="shape-check"><IconCheck size={18} /></i>
                        </>
                      ) : (
                        <ShapeGlyph shape={id} outline color={def.color} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            {selected && (
              <div className="shape-choice-preview" aria-hidden="true">
                <span>{vt("shapes.welcome")}</span>
                {current && <ShapeGlyph shape={current.id} color={current.color} />}
              </div>
            )}
          </section>
        </div>
      </div>

      {pause && pendingNext !== null && <CozyPause onDone={() => startLevel(pendingNext)} />}
    </GameShell>
  );
};

export default ShapeSorterGame;
