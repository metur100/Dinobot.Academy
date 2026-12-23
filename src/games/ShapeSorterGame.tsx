import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import ShapeGlyph from "../components/art/ShapeGlyph";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import { IconCheck, IconSparkle } from "../components/Icons";
import { MISSIONS, SHAPES, SHAPE_LEVELS, type ShapeId } from "../data/content";
import type { GameProps } from "../App";
import { dragProps } from "../utils/drag";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "shapeSorter")!;
const shapeInfo = (id: ShapeId) => SHAPES.find((s) => s.id === id)!;

const ShapeSorterGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const [levelIndex, setLevelIndex] = useState(0);
  const level = SHAPE_LEVELS[levelIndex];
  const [order, setOrder] = useState<ShapeId[]>(() => shuffle([...SHAPE_LEVELS[0]]));
  const [placed, setPlaced] = useState<ShapeId[]>([]);
  const [selected, setSelected] = useState<ShapeId | null>(null);
  const [wrong, setWrong] = useState<ShapeId | null>(null);
  const [justPlaced, setJustPlaced] = useState<ShapeId | null>(null);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const shelf = order.filter((id) => !placed.includes(id));

  const startLevel = (index: number) => {
    setLevelIndex(index);
    setOrder(shuffle([...SHAPE_LEVELS[index]]));
    setPlaced([]);
    setSelected(null);
    setWrong(null);
    setJustPlaced(null);
    setPause(false);
  };

  const selectShape = (id: ShapeId) => {
    if (placed.includes(id)) return;
    sounds.play("tap");
    setSelected((prev) => (prev === id ? null : id));
  };

  const place = (shape: ShapeId, hole: ShapeId) => {
    if (placed.includes(shape) || placed.includes(hole)) return;
    if (shape !== hole) {
      sounds.play("soft");
      setSelected(null);
      setWrong(hole);
      later(() => setWrong(null), 500);
      return;
    }
    const nextPlaced = [...placed, shape];
    setPlaced(nextPlaced);
    setSelected(null);
    setJustPlaced(hole);
    sounds.play("success");
    sounds.play("sparkle");
    later(() => setJustPlaced(null), 500);
    if (nextPlaced.length === level.length) {
      const nextIndex = levelIndex + 1;
      if (nextIndex >= SHAPE_LEVELS.length) {
        later(() => onComplete(3), 760);
        return;
      }
      if (nextIndex === 1) onComplete(1, { silent: true });
      if (nextIndex === 2) onComplete(2, { silent: true });
      if (nextIndex === 3) onComplete(2, { silent: true });
      later(() => setPause(true), 760);
    }
  };

  return (
    <GameShell mission={mission} current={levelIndex + 1} total={SHAPE_LEVELS.length} onBack={onBack} introKey="game.shapes">
      <div className="shape-stage">
        <div className="shape-nest" aria-label={SHAPE_LEVELS[levelIndex].join(", ")}>
          <span className="shape-nest-rim" aria-hidden="true"><i /><i /><i /></span>
          <div className="shape-holes">
            {level.map((id, i) => {
              const info = shapeInfo(id);
              const done = placed.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  className={[
                    "shape-hole",
                    done ? "is-done" : "",
                    selected !== null && !done ? "is-ready" : "",
                    wrong === id ? "is-wrong" : "",
                    justPlaced === id ? "is-new" : "",
                  ].join(" ")}
                  style={{ "--shape-color": info.color, "--shape-soft": info.soft, "--delay": `${i * 0.05}s` } as React.CSSProperties}
                  data-drop={`hole-${id}`}
                  onClick={() => selected !== null && place(selected, id)}
                  aria-disabled={done || selected === null}
                  aria-label={id}
                >
                  <span className="shape-hole-socket" aria-hidden="true"><ShapeGlyph shape={id} color="rgba(82, 72, 60, .11)" /></span>
                  {done && (
                    <span className="shape-put"><ShapeGlyph shape={id} color={info.color} /></span>
                  )}
                  {done && <span className="shape-check"><IconCheck size={18} /></span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="shape-shelf">
          {shelf.length === 0 ? (
            <span className="shape-shelf-empty" aria-hidden="true"><IconSparkle size={26} /></span>
          ) : (
            shelf.map((id) => {
              const info = shapeInfo(id);
              return (
                <button
                  key={id}
                  type="button"
                  className={`shape-piece${selected === id ? " is-selected" : ""}`}
                  style={{ "--shape-color": info.color, "--shape-soft": info.soft } as React.CSSProperties}
                  {...dragProps(id, {
                    onTap: selectShape,
                    onDrop: (shape, dropId) => {
                      if (dropId?.startsWith("hole-")) place(shape, dropId.slice(5) as ShapeId);
                    },
                  })}
                  aria-label={id}
                  aria-pressed={selected === id}
                >
                  <ShapeGlyph shape={id} color={info.color} />
                  {selected === id && <span className="shape-picked"><IconCheck size={18} /></span>}
                </button>
              );
            })
          )}
        </div>
      </div>
      {pause && <CozyPause onDone={() => startLevel(levelIndex + 1)} />}
    </GameShell>
  );
};

export default ShapeSorterGame;
