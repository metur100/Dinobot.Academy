import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import BuddyFace, { type BuddyId } from "../components/art/BuddyFace";
import ObjectIcon from "../components/art/ObjectIcon";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import { IconCheck, IconPlay } from "../components/Icons";
import PlayIcon from "../components/PlayIcon";
import { ANIMALS, ANIMAL_QUIZ_LENGTH, MISSIONS, type AnimalId } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "animals")!;
const OBJECT_ANIMALS = new Set<AnimalId>(["bird", "elephant", "rooster"]);
const AnimalArt: React.FC<{ id: AnimalId }> = ({ id }) =>
  OBJECT_ANIMALS.has(id) ? <ObjectIcon name={id as any} /> : <BuddyFace type={id as BuddyId} />;

interface QuizRound {
  target: AnimalId;
  options: AnimalId[];
}

const AnimalSoundsGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, word } = useLang();
  const [phase, setPhase] = useState<"meet" | "quiz">("meet");
  const [visited, setVisited] = useState<AnimalId[]>([]);
  const [talking, setTalking] = useState<AnimalId | null>(null);
  const [quiz, setQuiz] = useState<QuizRound[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [wrong, setWrong] = useState<AnimalId | null>(null);
  const [correct, setCorrect] = useState<AnimalId | null>(null);
  const [locked, setLocked] = useState(false);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);

  const current = quiz[roundIndex];
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  // One animal call per question, never a spoken sentence or repeated prompt.
  useEffect(() => {
    if (phase !== "quiz" || !current || pause) return;
    const id = window.setTimeout(() => sounds.animal(current.target), 420);
    return () => window.clearTimeout(id);
  }, [phase, roundIndex, pause, current]);

  const tapAnimal = (id: AnimalId) => {
    sounds.animal(id);
    setTalking(id);
    setVisited((prev) => (prev.includes(id) ? prev : [...prev, id]));
    later(() => setTalking((cur) => (cur === id ? null : cur)), 650);
  };

  const startQuiz = () => {
    sounds.play("whoosh");
    const targets = shuffle(ANIMALS.map((a) => a.id)).slice(0, ANIMAL_QUIZ_LENGTH);
    const rounds: QuizRound[] = targets.map((target) => ({
      target,
      options: shuffle([target, ...shuffle(ANIMALS.map((a) => a.id).filter((id) => id !== target)).slice(0, 2)]),
    }));
    setQuiz(rounds);
    setRoundIndex(0);
    setPhase("quiz");
    setLocked(false);
    setCorrect(null);
    setWrong(null);
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const answer = (option: AnimalId) => {
    if (locked || !current) return;
    if (option !== current.target) {
      setWrong(option);
      setLocked(true);
      sounds.play("soft");
      later(() => {
        setWrong(null);
        setLocked(false);
        sounds.animal(current.target);
      }, 720);
      return;
    }
    setLocked(true);
    setCorrect(option);
    sounds.play("success");
    sounds.play("sparkle");
    const nextIndex = roundIndex + 1;
    if (nextIndex >= ANIMAL_QUIZ_LENGTH) {
      later(() => onComplete(3), 760);
      return;
    }
    if (nextIndex === 3) onComplete(1, { silent: true });
    if (nextIndex === 6) onComplete(2, { silent: true });
    if (nextIndex === 4) {
      later(() => setPause(true), 760);
    } else {
      later(() => {
        setRoundIndex(nextIndex);
        setCorrect(null);
        setWrong(null);
        setLocked(false);
      }, 760);
    }
  };

  const animalCard = (id: AnimalId, color: string) => (
    <button
      key={id}
      type="button"
      className={`animal-card${talking === id ? " is-talking" : ""}${visited.includes(id) ? " is-visited" : ""}`}
      style={{ "--card-color": color } as React.CSSProperties}
      onClick={() => tapAnimal(id)}
      aria-label={word(id)}
    >
      <span className="animal-face"><AnimalArt id={id} /></span>
      <span className="animal-name">{word(id)}</span>
    </button>
  );

  return (
    <GameShell mission={mission} current={phase === "meet" ? 1 : 2 + roundIndex} total={2 + ANIMAL_QUIZ_LENGTH} onBack={onBack} introKey="game.animals">
      {phase === "meet" ? (
        <div className="animals-stage">
          <div className="animals-meet-grid">
            {ANIMALS.map((a) => animalCard(a.id, a.color))}
          </div>
          <button type="button" className="btn btn-primary btn-large activity-go" onClick={startQuiz}>
            <IconPlay size={25} /> {t.games.animals.play}
          </button>
        </div>
      ) : (
        current && (
          <div className="animals-stage animals-stage--quiz">
            <button
              type="button"
              className="animal-call-button"
              onClick={() => sounds.animal(current.target)}
              aria-label={t.games.animals.play}
            >
              <span className="animal-call-ring" aria-hidden="true"><i /><i /><i /></span>
              <PlayIcon name="speaker-high-volume" size={52} />
            </button>
            <div className="animal-quiz-grid">
              {current.options.map((id, i) => {
                const info = ANIMALS.find((a) => a.id === id)!;
                return (
                  <button
                    key={id}
                    type="button"
                    className={[
                      "animal-quiz-card",
                      correct === id ? "is-correct" : "",
                      wrong === id ? "is-wrong" : "",
                    ].join(" ")}
                    style={{ "--card-color": info.color, "--delay": `${i * 0.05}s` } as React.CSSProperties}
                    onClick={() => answer(id)}
                    aria-label={word(id)}
                  >
                    <span className="animal-quiz-face"><AnimalArt id={info.id} /></span>
                    <span>{word(id)}</span>
                    {correct === id && <b className="answer-mark"><IconCheck size={22} /></b>}
                  </button>
                );
              })}
            </div>
          </div>
        )
      )}
      {pause && (
        <CozyPause
          onDone={() => {
            setRoundIndex(4);
            setPause(false);
            setCorrect(null);
            setWrong(null);
            setLocked(false);
          }}
        />
      )}
    </GameShell>
  );
};

export default AnimalSoundsGame;
