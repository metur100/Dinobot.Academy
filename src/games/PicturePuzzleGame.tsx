import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import { IconCheck, IconSparkle } from "../components/Icons";
import { MISSIONS, PUZZLE_ROUNDS, puzzleImage } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { useNarrate } from "../hooks/useNarrate";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "picturePuzzle")!;

function range(n: number) {
  return Array.from({ length: n }, (_, i) => i);
}

const PicturePuzzleGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang } = useLang();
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
  const [pause, setPause] = useState(false);
  const [promptKey, setPromptKey] = useState("puzzle.welcome");
  const [justPlaced, setJustPlaced] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  useNarrate([promptKey], `${roundIndex}-${promptKey}`);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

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
    setPromptKey("puzzle.next");
  };

  const choosePiece = (piece: number) => {
    if (selected === piece) return;
    setSelected(piece);
    sounds.play("tap");
  };

  const placePiece = (slotIndex: number) => {
    if (slots[slotIndex] !== null || selected === null) return;
    const piece = selected;

    if (piece === slotIndex) {
      const nextSlots = [...slots];
      nextSlots[slotIndex] = piece;
      setSlots(nextSlots);
      setTray((prev) => prev.filter((p) => p !== piece));
      setSelected(null);
      setJustPlaced(slotIndex);
      setPromptKey("puzzle.correct");
      sounds.play("success");
      sounds.play("sparkle");

      if (nextSlots.every((value) => value !== null)) {
        const isFinal = roundIndex === PUZZLE_ROUNDS.length - 1;
        if (isFinal) {
          later(() => onComplete(3), 900);
        } else {
          if (roundIndex === 1) onComplete(1, { silent: true });
          if (roundIndex === 3) onComplete(2, { silent: true });
          later(() => {
            sounds.play("whoosh");
            setPause(true);
          }, 1000);
        }
      }
    } else {
      setWrongSlot(slotIndex);
      setSelected(null);
      sounds.play("soft");
      setPromptKey("puzzle.almost");
      later(() => setWrongSlot(null), 700);
    }
  };

  const pieceStyle = (piece: number): React.CSSProperties => {
    const col = piece % size;
    const row = Math.floor(piece / size);
    return {
      width: `${size * 100}%`,
      height: `${size * 100}%`,
      left: `-${col * 100}%`,
      top: `-${row * 100}%`,
    };
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={PUZZLE_ROUNDS.length} onBack={onBack} wide>
      <div className="activity puzzle-activity">
        <PromptBubble text={vt(promptKey)} onRepeat={() => sounds.say(promptKey, lang)} mascot="tala" />

        <div className="puzzle-layout">
          <aside className="puzzle-side">
            <div className="puzzle-preview-card">
              <span className="puzzle-label"><IconSparkle size={17} /> {t.games.picturePuzzle.look}</span>
              <div className="puzzle-preview-frame">
                <img src={image} alt={label} draggable={false} />
              </div>
              <strong className="puzzle-scene-name">{label}</strong>
              <span className="puzzle-level-pill">{roundIndex + 1} / {PUZZLE_ROUNDS.length} · {total} {t.games.picturePuzzle.pieces}</span>
            </div>
          </aside>

          <div className="puzzle-play">
            <div className="puzzle-help-row">
              <span className={`puzzle-step${selected !== null ? " is-next" : " is-now"}`}>
                <b>1</b> {t.games.picturePuzzle.pick}
              </span>
              <span className="puzzle-step-arrow" aria-hidden="true">→</span>
              <span className={`puzzle-step${selected !== null ? " is-now" : ""}`}>
                <b>2</b> {t.games.picturePuzzle.place}
              </span>
            </div>

            <div
              className={`puzzle-board${selected !== null ? " is-armed" : ""}`}
              style={{ "--size": size } as React.CSSProperties}
              aria-label={`${label}: ${t.games.picturePuzzle.look}`}
            >
              {slots.map((piece, i) => {
                return (
                  <button
                    key={i}
                    type="button"
                    data-slot={i}
                    className={[
                      "puzzle-slot",
                      piece !== null ? "is-filled" : "",
                      selected !== null && piece === null ? "is-ready" : "",
                      wrongSlot === i ? "is-wrong" : "",
                      justPlaced === i ? "is-new" : "",
                    ].join(" ")}
                    onClick={() => placePiece(i)}
                    disabled={piece !== null || selected === null}
                    aria-label={`${t.games.picturePuzzle.place} ${i + 1}`}
                  >
                    {piece !== null ? (
                      <span className="puzzle-piece-image" aria-hidden="true">
                        <img src={image} alt="" style={pieceStyle(piece)} draggable={false} />
                      </span>
                    ) : (
                      <span className="puzzle-empty-mark" aria-hidden="true">·</span>
                    )}
                    {piece !== null && (
                      <span className="puzzle-correct-check" aria-hidden="true"><IconCheck size={18} /></span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="puzzle-tray-wrap">
              <span className="puzzle-tray-label">{t.games.picturePuzzle.pick}</span>
              <div className="puzzle-tray">
                {tray.map((piece) => (
                  <button
                    key={piece}
                    type="button"
                    data-piece={piece}
                    className={`puzzle-tray-piece${selected === piece ? " is-selected" : ""}`}
                    onClick={() => choosePiece(piece)}
                    aria-label={`${t.games.picturePuzzle.pick} ${piece + 1}`}
                    aria-pressed={selected === piece}
                  >
                    <img src={image} alt="" style={pieceStyle(piece)} draggable={false} />
                    {selected === piece && <span className="puzzle-selected-dot" aria-hidden="true">✓</span>}
                  </button>
                ))}
                {tray.length === 0 && (
                  <span className="puzzle-tray-done"><IconSparkle size={22} /> {t.games.picturePuzzle.complete}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {pause && <CozyPause onDone={() => startRound(roundIndex + 1)} />}
    </GameShell>
  );
};

export default PicturePuzzleGame;
