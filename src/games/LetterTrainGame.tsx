import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import ObjectIcon from "../components/art/ObjectIcon";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import { IconCheck } from "../components/Icons";
import PlayIcon from "../components/PlayIcon";
import { LETTER_DISTRACTORS, MISSIONS, getLetterTrains } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { dragProps } from "../utils/drag";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "letterTrain")!;

const LetterTrainGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, lang, word } = useLang();
  const trains = getLetterTrains(lang);
  const all = trains.flat();
  const total = all.length;
  const [roundIndex, setRoundIndex] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [correct, setCorrect] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);

  const current = all[roundIndex];
  const trainIndex = Math.floor(roundIndex / 5);
  const placeInTrain = roundIndex % 5;
  const train = trains[trainIndex];
  const options = React.useMemo(() => {
    const others = shuffle(LETTER_DISTRACTORS[lang].filter((l) => l !== current.letter)).slice(0, 2);
    return shuffle([current.letter, ...others]);
  }, [current, lang]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  // Only the target word is spoken, once. There is no repeated sentence or "Yes!".
  useEffect(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    const id = window.setTimeout(() => sounds.cue(`word.${current.vocab}`, lang), 520);
    return () => window.clearTimeout(id);
  }, [roundIndex, current.vocab, lang]);

  const startRound = (index: number) => {
    setRoundIndex(index);
    setWrong(null);
    setCorrect(null);
    setLocked(false);
    setPause(false);
  };

  const replayWord = () => {
    sounds.play("tap");
    sounds.say(`word.${current.vocab}`, lang);
  };

  const answer = (letter: string) => {
    if (locked || pause) return;
    if (letter !== current.letter) {
      setWrong(letter);
      setLocked(true);
      sounds.play("soft");
      later(() => {
        setWrong(null);
        setLocked(false);
      }, 520);
      return;
    }
    setLocked(true);
    setCorrect(letter);
    sounds.play("success");
    sounds.play("sparkle");
    const nextIndex = roundIndex + 1;
    if (nextIndex >= total) {
      later(() => onComplete(3), 720);
      return;
    }
    if (nextIndex === 5) onComplete(1, { silent: true });
    if (nextIndex === 10) onComplete(2, { silent: true });
    if (nextIndex === 15) onComplete(2, { silent: true });
    if (nextIndex % 5 === 0) {
      later(() => setPause(true), 720);
    } else {
      later(() => startRound(nextIndex), 720);
    }
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={total} onBack={onBack} introKey="game.letters">
      <div className="train-stage">
        <div className="train-row" aria-hidden="true">
          <div className="train-engine">
            <span className="train-puff train-puff--a" />
            <span className="train-puff train-puff--b" />
            <span className="train-engine-cabin"><b>S</b><i /></span>
            <span className="train-engine-boiler" />
            <span className="train-engine-chimney" />
            <span className="train-engine-wheel" /><span className="train-engine-wheel train-engine-wheel--b" />
          </div>
          <div className="train-wagons" data-drop="train-wagon">
            {train.map((w, i) => (
              <span
                key={`${i}-${w.vocab}`}
                className={`train-wagon${i < placeInTrain ? " is-filled" : ""}${i === placeInTrain ? " is-current" : ""}${correct && i === placeInTrain ? " is-correct" : ""}`}
              >
                {i < placeInTrain ? w.letter : i === placeInTrain ? (correct ?? "?") : "·"}
              </span>
            ))}
          </div>
        </div>

        <button type="button" className="train-word-card" onClick={replayWord} aria-label={t.games.letterTrain.listen}>
          <span className="train-word-art"><ObjectIcon name={current.vocab as any} /></span>
          <span className="train-word-copy">
            <strong>{word(current.vocab)}</strong>
            <span className="train-word-speaker"><PlayIcon name="speaker-high-volume" size={20} /> {t.games.letterTrain.listen}</span>
          </span>
        </button>

        <div className="letter-options">
          {options.map((letter, i) => (
            <button
              key={`${roundIndex}-${letter}`}
              type="button"
              className={[
                "letter-option",
                correct === letter ? "is-correct" : "",
                wrong === letter ? "is-wrong" : "",
              ].join(" ")}
              style={{ "--delay": `${i * 0.06}s` } as React.CSSProperties}
              {...dragProps(letter, {
                onTap: answer,
                onDrop: (value, dropId) => {
                  if (dropId === "train-wagon") answer(value);
                },
              })}
              aria-label={letter}
            >
              {letter}
              {correct === letter && <span className="letter-check"><IconCheck size={22} /></span>}
            </button>
          ))}
        </div>
      </div>
      {pause && <CozyPause onDone={() => startRound(roundIndex + 1)} />}
    </GameShell>
  );
};

export default LetterTrainGame;
