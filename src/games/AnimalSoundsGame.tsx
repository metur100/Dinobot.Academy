import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import BuddyFace from "../components/art/BuddyFace";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import { IconArrow, IconCheck, IconSound } from "../components/Icons";
import { ANIMALS, MISSIONS, type AnimalId } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "animals")!;
const QUIZ_LENGTH = 6;

interface QuizRound {
  target: AnimalId;
  options: AnimalId[];
}

const AnimalSoundsGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang, word } = useLang();
  const [phase, setPhase] = useState<"meet" | "quiz">("meet");
  const [visited, setVisited] = useState<AnimalId[]>([]);
  const [talking, setTalking] = useState<AnimalId | null>(null);
  const [promptKey, setPromptKey] = useState("animals.welcome");
  const [quiz, setQuiz] = useState<QuizRound[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [wrong, setWrong] = useState<AnimalId | null>(null);
  const [correct, setCorrect] = useState<AnimalId | null>(null);
  const [locked, setLocked] = useState(false);
  const [pause, setPause] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  const current = quiz[roundIndex];
  const quizProgress = (roundIndex + 1) / QUIZ_LENGTH;

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // Give each stage a calm, single spoken cue.
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (phase === "meet") sounds.say("animals.welcome", lang);
    }, 420);
    return () => window.clearTimeout(id);
  }, [phase, lang]);

  useEffect(() => {
    if (phase !== "quiz" || !current || pause) return;
    const id = window.setTimeout(() => sounds.say(`animal.${current.target}.call`, lang), 520);
    return () => window.clearTimeout(id);
  }, [phase, roundIndex, pause, lang, current]);

  const tapAnimal = (id: AnimalId) => {
    sounds.play("tap");
    setTalking(id);
    setPromptKey("animals.say");
    sounds.say(`animal.${id}.sentence`, lang);
    setVisited((prev) => (prev.includes(id) ? prev : [...prev, id]));
    later(() => setTalking((cur) => (cur === id ? null : cur)), 1800);
  };

  const startQuiz = () => {
    sounds.play("whoosh");
    const targets = shuffle(ANIMALS.map((a) => a.id)).slice(0, QUIZ_LENGTH);
    const rounds: QuizRound[] = targets.map((target) => {
      const distractors = shuffle(ANIMALS.map((a) => a.id).filter((id) => id !== target)).slice(0, 2);
      return { target, options: shuffle([target, ...distractors]) };
    });
    setQuiz(rounds);
    setRoundIndex(0);
    setPhase("quiz");
    setPromptKey("animals.quiz");
    setLocked(false);
    setCorrect(null);
    setWrong(null);
  };

  const beginPause = (nextIndex: number) => {
    setPendingNext(nextIndex);
    setPause(true);
  };

  const answer = (option: AnimalId) => {
    if (locked || !current) return;
    if (option === current.target) {
      setLocked(true);
      setCorrect(option);
      sounds.play("success");
      sounds.play("sparkle");
      sounds.say("animals.correct", lang);
      const nextIndex = roundIndex + 1;
      if (nextIndex >= QUIZ_LENGTH) {
        later(() => onComplete(3), 1100);
        return;
      }
      if (nextIndex === 2 || nextIndex === 4) {
        onComplete(nextIndex === 2 ? 1 : 2, { silent: true });
        later(() => beginPause(nextIndex), 1150);
      } else {
        later(() => {
          setRoundIndex(nextIndex);
          setCorrect(null);
          setLocked(false);
          setWrong(null);
        }, 1100);
      }
    } else {
      setWrong(option);
      setLocked(true);
      sounds.play("soft");
      setPromptKey("animals.almost");
      later(() => {
        setWrong(null);
        setLocked(false);
        setPromptKey("animals.quiz");
        sounds.sayKeys([`animal.${current.target}.call`, "animals.quiz"], lang, 350);
      }, 1100);
    }
  };

  const repeatPrompt = () => {
    if (phase === "quiz" && current) {
      sounds.play("tap");
      sounds.sayKeys([`animal.${current.target}.call`, "animals.quiz"], lang, 320);
    } else {
      sounds.play("tap");
      sounds.say(promptKey, lang);
    }
  };

  const farm = ANIMALS.filter((a) => a.scene === "farm");
  const cozy = ANIMALS.filter((a) => a.scene === "cozy");

  const animalCard = (id: AnimalId, color: string, index: number) => {
    const info = ANIMALS.find((a) => a.id === id)!;
    return (
      <button
        key={id}
        type="button"
        className={`animal-card${talking === id ? " is-talking" : ""}${visited.includes(id) ? " is-visited" : ""}`}
        style={{ "--card-color": color, "--delay": `${index * 0.06}s` } as React.CSSProperties}
        onClick={() => tapAnimal(id)}
        aria-label={`${word(id)}. ${vt("animals.learn")}`}
      >
        <span className="animal-face"><BuddyFace type={info.id} /></span>
        <span className="animal-name">{word(id)}</span>
        <span className="animal-speaker" aria-hidden="true"><IconSound on size={18} /></span>
        {talking === id && <span className="animal-ripple" aria-hidden="true" />}
      </button>
    );
  };

  return (
    <GameShell
      mission={mission}
      current={phase === "meet" ? 1 : 2 + roundIndex}
      total={2 + QUIZ_LENGTH}
      onBack={onBack}
      wide
    >
      <div className="activity animals-activity">
        <PromptBubble
          text={phase === "quiz" ? vt("animals.quiz") : vt(promptKey === "animals.say" ? "animals.say" : "animals.welcome")}
          onRepeat={repeatPrompt}
          mascot="tala"
        />

        {phase === "meet" && (
          <>
            <div className="phase-heading">
              <div>
                <span className="eyebrow">{t.games.animals.meet}</span>
                <h2>{vt("animals.learn")}</h2>
              </div>
              <span className="phase-badge">{t.games.animals.farm}</span>
            </div>
            <div className="animal-grid">
              {farm.map((a, i) => animalCard(a.id, a.color, i))}
            </div>
            <div className="phase-heading phase-heading--small">
              <div>
                <h2>{t.games.animals.cozy}</h2>
              </div>
            </div>
            <div className="animal-grid animal-grid--two">
              {cozy.map((a, i) => animalCard(a.id, a.color, i + farm.length))}
            </div>
            <div className="activity-cta">
              <button type="button" className="btn btn-primary btn-large" onClick={startQuiz}>
                {t.games.animals.listen} <IconArrow dir="right" size={22} />
              </button>
              <span className="activity-cta-note">{visited.length} / {ANIMALS.length} · {t.games.animals.tapToHear}</span>
            </div>
          </>
        )}

        {phase === "quiz" && current && (
          <>
            <div className="quiz-progress-row">
              <span className="eyebrow">{t.games.animals.quizProgress}</span>
              <div className="dots-progress" aria-hidden="true">
                {Array.from({ length: QUIZ_LENGTH }, (_, i) => (
                  <i key={i} className={i < roundIndex ? "is-done" : i === roundIndex ? "is-now" : ""} />
                ))}
              </div>
              <span className="quiz-count">{roundIndex + 1} / {QUIZ_LENGTH}</span>
            </div>

            <div className="animal-listen-card">
              <span className="listen-waves" aria-hidden="true"><i /><i /><i /></span>
              <button
                type="button"
                className="animal-listen-button"
                onClick={() => {
                  sounds.play("tap");
                  sounds.say(`animal.${current.target}.call`, lang);
                }}
                aria-label={vt("animals.learn")}
              >
                <IconSound on size={34} />
                <span>{t.games.animals.listenButton}</span>
              </button>
              <span className="listen-hint">{t.games.animals.who}</span>
            </div>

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
                    style={{ "--card-color": info.color, "--delay": `${i * 0.07}s` } as React.CSSProperties}
                    onClick={() => answer(id)}
                    disabled={locked && correct !== null}
                    aria-label={word(id)}
                  >
                    <span className="animal-quiz-face"><BuddyFace type={info.id} /></span>
                    <span>{word(id)}</span>
                    {correct === id && <b className="answer-mark"><IconCheck size={22} /></b>}
                  </button>
                );
              })}
            </div>
            <div className="quiz-progress-bar" aria-hidden="true">
              <i style={{ width: `${quizProgress * 100}%` }} />
            </div>
            <span className="sr-only">{t.games.animals.sayPrompt}</span>
          </>
        )}
      </div>

      {pause && pendingNext !== null && (
        <CozyPause
          onDone={() => {
            setRoundIndex(pendingNext);
            setPendingNext(null);
            setPause(false);
            setCorrect(null);
            setWrong(null);
            setLocked(false);
            setPromptKey("animals.quiz");
          }}
        />
      )}
    </GameShell>
  );
};

export default AnimalSoundsGame;
