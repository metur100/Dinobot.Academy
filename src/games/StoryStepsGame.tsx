import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import StoryArt from "../components/art/StoryArt";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import { IconCheck } from "../components/Icons";
import { MISSIONS, STORIES } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { dragProps } from "../utils/drag";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "storySteps")!;
const STEPS = [0, 1, 2];

const StoryStepsGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t } = useLang();
  const [roundIndex, setRoundIndex] = useState(0);
  const [tray, setTray] = useState<number[]>(() => shuffle(STEPS));
  const [slots, setSlots] = useState<(number | null)[]>([null, null, null]);
  const [selected, setSelected] = useState<number | null>(null);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [justPlaced, setJustPlaced] = useState<number | null>(null);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);
  const story = STORIES[roundIndex];
  const labels = [t.games.storySteps.first, t.games.storySteps.next, t.games.storySteps.last];

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const startRound = (index: number) => {
    setRoundIndex(index);
    setTray(shuffle(STEPS));
    setSlots([null, null, null]);
    setSelected(null);
    setWrongSlot(null);
    setJustPlaced(null);
    setPause(false);
  };

  const select = (piece: number) => {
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
      if (nextIndex >= STORIES.length) {
        later(() => onComplete(3), 750);
        return;
      }
      if (nextIndex === 2) onComplete(1, { silent: true });
      if (nextIndex === 4) onComplete(2, { silent: true });
      if (nextIndex === 6) onComplete(2, { silent: true });
      if (nextIndex % 2 === 0) {
        later(() => setPause(true), 750);
      } else {
        later(() => startRound(nextIndex), 750);
      }
    }
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={STORIES.length} onBack={onBack} introKey="game.story">
      <div className="story-steps-stage">
        <div className="story-slots">
          {slots.map((piece, i) => (
            <div key={i} className="story-slot-column">
              <span className="story-order">{i + 1}</span>
              <button
                type="button"
                className={[
                  "story-slot",
                  piece !== null ? "is-filled" : "",
                  selected !== null && piece === null ? "is-ready" : "",
                  wrongSlot === i ? "is-wrong" : "",
                  justPlaced === i ? "is-new" : "",
                ].join(" ")}
                data-drop={`story-slot-${i}`}
                onClick={() => selected !== null && place(selected, i)}
                aria-disabled={piece !== null || selected === null}
                aria-label={labels[i]}
              >
                {piece !== null ? (
                  <>
                    <StoryArt id={story.id} step={piece} />
                    <span className="story-check" aria-hidden="true"><IconCheck size={18} /></span>
                  </>
                ) : (
                  <span className="story-empty" aria-hidden="true"><i>?</i></span>
                )}
              </button>
              <span className="story-order-label">{labels[i]}</span>
            </div>
          ))}
        </div>

        <div className="story-tray">
          {tray.map((piece) => (
            <button
              key={piece}
              type="button"
              className={`story-tray-card${selected === piece ? " is-selected" : ""}`}
              {...dragProps(piece, {
                onTap: select,
                onDrop: (p, dropId) => {
                  if (dropId?.startsWith("story-slot-")) place(p, Number(dropId.split("-").pop() ?? -1));
                },
              })}
              aria-label={`${t.games.storySteps.title} ${piece + 1}`}
              aria-pressed={selected === piece}
            >
              <StoryArt id={story.id} step={piece} />
              {selected === piece && <span className="story-picked"><IconCheck size={18} /></span>}
            </button>
          ))}
        </div>
      </div>
      {pause && <CozyPause onDone={() => startRound(roundIndex + 1)} />}
    </GameShell>
  );
};

export default StoryStepsGame;
