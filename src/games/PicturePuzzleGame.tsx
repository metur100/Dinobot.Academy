import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import { IconCheck, IconSparkle } from "../components/Icons";
import { MISSIONS, PUZZLE_ROUNDS, puzzleImage } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { dragProps } from "../utils/drag";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "picturePuzzle")!;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const PicturePuzzleGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t } = useLang();
  const [roundIndex, setRoundIndex] = useState(0);
  const round = PUZZLE_ROUNDS[roundIndex];
  const size = round.size;
  const total = size * size;
  const image = puzzleImage(round.scene);
  const label = t.games.picturePuzzle[round.labelKey as keyof typeof t.games.picturePuzzle] as string;

  const [tray, setTray] = useState<number[]>(() => shuffle(range(total)));
  const [slots, setSlots] = useState<(number | null)[]>(() => Array(total).fill(null));
  const [selected, setSelected] = useState<number | null>(null);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [justPlaced, setJustPlaced] = useState<number | null>(null);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const startRound = (index: number) => {
    const lv = PUZZLE_ROUNDS[index];
    const count = lv.size * lv.size;
    setRoundIndex(index);
    setTray(shuffle(range(count)));
    setSlots(Array(count).fill(null));
    setSelected(null);
    setWrongSlot(null);
    setJustPlaced(null);
    setPause(false);
  };

  const selectPiece = (piece: number) => {
    if (!tray.includes(piece)) return;
    sounds.play("tap");
    setSelected((prev) => (prev === piece ? null : piece));
  };

  const place = (piece: number, slotIndex: number) => {
    if (slots[slotIndex] !== null || !tray.includes(piece)) return;
    if (piece !== slotIndex) {
      sounds.play("soft");
      setSelected(null);
      setWrongSlot(slotIndex);
      later(() => setWrongSlot(null), 500);
      return;
    }
    const nextSlots = [...slots];
    nextSlots[slotIndex] = piece;
    setSlots(nextSlots);
    setTray((prev) => prev.filter((p) => p !== piece));
    setSelected(null);
    setJustPlaced(slotIndex);
    sounds.play("success");
    sounds.play("sparkle");
    later(() => setJustPlaced(null), 500);

    if (nextSlots.every((v) => v !== null)) {
      const nextIndex = roundIndex + 1;
      if (nextIndex >= PUZZLE_ROUNDS.length) {
        later(() => onComplete(3), 700);
        return;
      }
      if (nextIndex === 2) onComplete(1, { silent: true });
      if (nextIndex === 4) onComplete(2, { silent: true });
      if (nextIndex === 6) onComplete(2, { silent: true });
      if (nextIndex % 2 === 0) {
        later(() => setPause(true), 700);
      } else {
        later(() => startRound(nextIndex), 700);
      }
    }
  };

  const pieceStyle = (piece: number): React.CSSProperties => {
    const col = piece % size;
    const row = Math.floor(piece / size);
    return { width: `${size * 100}%`, height: `${size * 100}%`, left: `-${col * 100}%`, top: `-${row * 100}%` };
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={PUZZLE_ROUNDS.length} onBack={onBack} introKey="game.puzzle">
      <div className="puzzle-layout">
        <aside className="puzzle-side">
          <span className="puzzle-label"><IconSparkle size={17} /> {label}</span>
          <div className="puzzle-preview-frame">
            <img src={image} alt={label} draggable={false} />
          </div>
        </aside>

        <div className="puzzle-play">
          <div
            className={`puzzle-board${selected !== null ? " is-armed" : ""}`}
            style={{ "--size": size } as React.CSSProperties}
          >
            {slots.map((piece, i) => (
              <button
                key={i}
                type="button"
                data-slot={i}
                data-drop={`slot-${i}`}
                className={[
                  "puzzle-slot",
                  piece !== null ? "is-filled" : "",
                  selected !== null && piece === null ? "is-ready" : "",
                  wrongSlot === i ? "is-wrong" : "",
                  justPlaced === i ? "is-new" : "",
                ].join(" ")}
                onClick={() => selected !== null && place(selected, i)}
                aria-disabled={piece !== null || selected === null}
                aria-label={`place ${i + 1}`}
              >
                {piece !== null ? (
                  <span className="puzzle-piece-image" aria-hidden="true">
                    <img src={image} alt="" style={pieceStyle(piece)} draggable={false} />
                  </span>
                ) : (
                  <span className="puzzle-empty-mark" aria-hidden="true">·</span>
                )}
                {piece !== null && <span className="puzzle-correct-check" aria-hidden="true"><IconCheck size={17} /></span>}
              </button>
            ))}
          </div>

          <div className="puzzle-tray" style={{ "--pieces": total } as React.CSSProperties}>
            {tray.map((piece) => (
              <button
                key={piece}
                type="button"
                data-piece={piece}
                className={`puzzle-tray-piece${selected === piece ? " is-selected" : ""}`}
                {...dragProps(piece, {
                  onTap: selectPiece,
                  onDrop: (p, dropId) => {
                    if (dropId?.startsWith("slot-")) place(p, Number(dropId.slice(5)));
                  },
                })}
                aria-label={`piece ${piece + 1}`}
                aria-pressed={selected === piece}
              >
                <img src={image} alt="" style={pieceStyle(piece)} draggable={false} />
                {selected === piece && <span className="puzzle-selected-dot" aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
      {pause && <CozyPause onDone={() => startRound(roundIndex + 1)} />}
    </GameShell>
  );
};

export default PicturePuzzleGame;
