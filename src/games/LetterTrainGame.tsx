import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import ObjectIcon from "../components/art/ObjectIcon";
import { IconArrow, IconSparkle, IconSound } from "../components/Icons";
import { getLetterTrains, LETTER_DISTRACTORS, MISSIONS, type TrainWord } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "letterTrain")!;

const optionsFor = (lang: "en" | "de" | "bs", target: string, salt: number): string[] => {
  const pool = LETTER_DISTRACTORS[lang].filter((l) => l !== target);
  const picked = shuffle(pool).slice(0, 2);
  const all = [target, ...picked];
  return [...all.slice(salt % 3), ...all.slice(0, salt % 3)];
};

const TrainStage: React.FC<{ words: TrainWord[]; wagonIndex: number; completed: string[] }> = ({ words, wagonIndex, completed }) => (
  <div className="sound-train" aria-hidden="true">
    <div className="sound-train-puffs"><i /><i /><i /></div>
    <div className="train-engine">
      <span className="train-chimney" />
      <span className="train-cab"><i>♪</i></span>
      <span className="train-boiler"><i /></span>
      <span className="train-cowcatcher" />
      <span className="train-wheel train-wheel--a" />
      <span className="train-wheel train-wheel--b" />
      <span className="train-wheel train-wheel--c" />
    </div>
    <div className="train-couplers" aria-hidden="true"><i /><i /><i /></div>
    <div className="train-wagons">
      {words.map((word, i) => {
        const done = i < wagonIndex || (i === wagonIndex && completed.length > i);
        const isNow = i === wagonIndex && !done;
        return (
          <div key={word.vocab} className={`train-wagon${done ? " is-done" : ""}${isNow ? " is-now" : ""}`}>
            <span className="train-wagon-box">
              {done ? <b>{completed[i] ?? word.letter}</b> : <i>{i + 1}</i>}
            </span>
            <span className="train-wagon-wheel" />
          </div>
        );
      })}
    </div>
  </div>
);

const LetterTrainGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang, word } = useLang();
  const trains = useMemo(() => getLetterTrains(lang), [lang]);
  const [trainIndex, setTrainIndex] = useState(0);
  const [wagonIndex, setWagonIndex] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [options, setOptions] = useState<string[]>(() =>
    optionsFor(lang, getLetterTrains(lang)[0][0].letter, 0)
  );
  const [wrong, setWrong] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [pause, setPause] = useState(false);
  const [pendingTrain, setPendingTrain] = useState<number | null>(null);
  const [promptKey, setPromptKey] = useState("letters.welcome");
  const timers = useRef<number[]>([]);

  const train = trains[trainIndex];
  const item = train[wagonIndex];
  const wordText = word(item.vocab);
  const maskedWord = `${"?"}${wordText.slice(1)}`;
  const doneCount = completed.length;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  // Language is changed from the home screen, so initial options can use it safely.
  useEffect(() => {
    setOptions(optionsFor(lang, trains[0][0].letter, 0));
  }, [lang, trains]);

  // Read the target word and ask the question when a new wagon starts.
  useEffect(() => {
    if (pause) return;
    const keys = trainIndex === 0 && wagonIndex === 0
      ? ["letters.welcome", `word.${item.vocab}`, "letters.prompt"]
      : [`word.${item.vocab}`, "letters.prompt"];
    const id = window.setTimeout(() => sounds.sayKeys(keys, lang, 270), 460);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trainIndex, wagonIndex, lang, pause]);

  const startTrain = (index: number) => {
    const first = trains[index][0];
    setTrainIndex(index);
    setWagonIndex(0);
    setCompleted([]);
    setOptions(optionsFor(lang, first.letter, 1));
    setWrong(null);
    setLocked(false);
    setPendingTrain(null);
    setPause(false);
    setPromptKey("letters.prompt");
  };

  const answer = (letter: string) => {
    if (locked || pause) return;
    if (letter === item.letter) {
      setLocked(true);
      setWrong(null);
      const nextCompleted = [...completed];
      nextCompleted[wagonIndex] = letter;
      setCompleted(nextCompleted);
      setPromptKey("letters.correct");
      sounds.play("success");

      const isLastWagon = wagonIndex === train.length - 1;
      if (isLastWagon) {
        sounds.play("whistle");
        sounds.say("letters.correct", lang);
        const nextTrain = trainIndex + 1;
        if (nextTrain >= trains.length) {
          later(() => onComplete(3), 1450);
          return;
        }
        onComplete(Math.min(2, nextTrain), { silent: true });
        later(() => {
          setPendingTrain(nextTrain);
          setPause(true);
        }, 1500);
      } else {
        sounds.say("letters.correct", lang);
        later(() => {
          const nextWagon = wagonIndex + 1;
          setWagonIndex(nextWagon);
          setCompleted((prev) => {
            const copy = [...prev];
            copy[wagonIndex] = letter;
            return copy;
          });
          setOptions(optionsFor(lang, train[nextWagon].letter, nextWagon + trainIndex));
          setLocked(false);
          setWrong(null);
          setPromptKey("letters.prompt");
        }, 1200);
      }
    } else {
      setWrong(letter);
      setLocked(true);
      sounds.play("soft");
      setPromptKey("letters.almost");
      sounds.say("letters.almost", lang);
      later(() => {
        setWrong(null);
        setLocked(false);
      }, 1000);
      later(() => {
        if (!pause) sounds.say(`word.${item.vocab}`, lang);
      }, 1500);
    }
  };

  const repeat = () => {
    sounds.play("tap");
    if (promptKey === "letters.correct" || promptKey === "letters.almost") sounds.say(promptKey, lang);
    else sounds.sayKeys([`word.${item.vocab}`, "letters.prompt"], lang, 270);
  };

  return (
    <GameShell mission={mission} current={wagonIndex + 1} total={train.length} onBack={onBack} wide>
      <div className="activity letters-activity">
        <PromptBubble text={vt(promptKey)} onRepeat={repeat} mascot="tala" tone={promptKey === "letters.correct" ? "good" : "plain"} />

        <TrainStage words={train} wagonIndex={wagonIndex} completed={completed} />

        <div className="letters-stage">
          <div className="letter-word-card">
            <span className="eyebrow">{t.games.letters.listenWord}</span>
            <div className="letter-word-main">
              <div className="letter-word-picture">
                <ObjectIcon name={item.vocab as any} className="letter-word-icon" title={wordText} />
              </div>
              <div className="letter-word-text">
                <strong>{wordText}</strong>
                <span className="letter-word-mask" aria-hidden="true">{maskedWord}</span>
              </div>
            </div>
            <button
              type="button"
              className="letter-hear-button"
              onClick={() => {
                sounds.play("tap");
                sounds.sayKeys([`word.${item.vocab}`, "letters.prompt"], lang, 270);
              }}
            >
              <IconSound on size={21} /> {t.common.listen}
            </button>
          </div>

          <div className="letter-choice-panel">
            <span className="eyebrow">{t.games.letters.firstLetter}</span>
            <h2>{vt("letters.prompt")}</h2>
            <div className="letter-options">
              {options.map((letter, i) => (
                <button
                  key={letter}
                  type="button"
                  className={[
                    "letter-option",
                    wrong === letter ? "is-wrong" : "",
                    locked && letter === item.letter ? "is-correct" : "",
                  ].join(" ")}
                  style={{ "--delay": `${i * 0.07}s` } as React.CSSProperties}
                  onClick={() => answer(letter)}
                  disabled={locked}
                  aria-label={letter}
                >
                  <b>{letter}</b>
                  <span aria-hidden="true"><IconArrow dir="right" size={18} /></span>
                </button>
              ))}
            </div>
            <div className="train-dots" aria-hidden="true">
              {train.map((w, i) => (
                <span key={w.vocab} className={i < doneCount || (i === wagonIndex && promptKey === "letters.correct") ? "is-done" : ""}>
                  {i < doneCount || (i === wagonIndex && promptKey === "letters.correct") ? <IconSparkle size={17} /> : <i />}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {pause && pendingTrain !== null && <CozyPause onDone={() => startTrain(pendingTrain)} />}
    </GameShell>
  );
};

export default LetterTrainGame;
