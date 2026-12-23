import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import ObjectIcon from "../components/art/ObjectIcon";
import { IconCheck, IconSparkle } from "../components/Icons";
import { answerChoices, MATH_PLANETS, MISSIONS, type MathQuestion } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "mathRocket")!;
const QUESTIONS_PER_PLANET = 4;

const MathRocketGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang } = useLang();
  const [planetIndex, setPlanetIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [pause, setPause] = useState(false);
  const [pendingPlanet, setPendingPlanet] = useState<number | null>(null);
  const [promptKey, setPromptKey] = useState("math.welcome");
  const timers = useRef<number[]>([]);

  const planet = MATH_PLANETS[planetIndex];
  const question: MathQuestion = planet[questionIndex];
  const choices = useMemo(
    () => answerChoices(question.answer, planetIndex * 4 + questionIndex),
    [question.answer, planetIndex, questionIndex]
  );
  const fuel = questionIndex + (selected === question.answer ? 1 : 0);
  const dotColor = ["#79C7B4", "#EC8FB0", "#F4B15C"][planetIndex];
  const secondColor = ["#F4BE58", "#7BAEEB", "#B79BE0"][planetIndex];

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const questionKeys = () => [
    `number.${question.a}`,
    question.op === "+" ? "math.plus" : "math.minus",
    `number.${question.b}`,
    "math.howMany",
  ];

  useEffect(() => {
    if (pause || launching) return;
    const keys = planetIndex === 0 && questionIndex === 0 ? ["math.welcome", ...questionKeys()] : questionKeys();
    const id = window.setTimeout(() => sounds.sayKeys(keys, lang, 260), 520);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planetIndex, questionIndex, lang, pause, launching]);

  const startPlanet = (index: number) => {
    setPlanetIndex(index);
    setQuestionIndex(0);
    setSelected(null);
    setWrong(null);
    setLocked(false);
    setLaunching(false);
    setPendingPlanet(null);
    setPause(false);
    setPromptKey("math.howMany");
  };

  const beginLaunch = () => {
    setLaunching(true);
    setPromptKey("math.readyToLaunch");
    sounds.play("lift");
    const keys = ["math.readyToLaunch", "number.3", "number.2", "number.1", "math.blastoff"];
    later(() => sounds.sayKeys(keys, lang, 300), 150);
    later(() => {
      sounds.play("rocket");
      sounds.play("sparkle");
    }, 2100);

    later(() => {
      const nextPlanet = planetIndex + 1;
      if (nextPlanet >= MATH_PLANETS.length) {
        onComplete(3);
        return;
      }
      onComplete(nextPlanet, { silent: true });
      setPendingPlanet(nextPlanet);
      setPause(true);
    }, 3900);
  };

  const answer = (value: number) => {
    if (locked || pause || launching) return;
    if (value === question.answer) {
      setLocked(true);
      setSelected(value);
      setWrong(null);
      setPromptKey("math.correct");
      sounds.play("success");
      sounds.play("sparkle");
      sounds.say("math.correct", lang);

      if (questionIndex === QUESTIONS_PER_PLANET - 1) {
        later(() => beginLaunch(), 1000);
      } else {
        later(() => {
          setQuestionIndex((i) => i + 1);
          setSelected(null);
          setLocked(false);
          setWrong(null);
          setPromptKey("math.howMany");
        }, 1050);
      }
    } else {
      setWrong(value);
      sounds.play("soft");
      setPromptKey("math.almost");
      sounds.say("math.almost", lang);
      later(() => sounds.sayKeys(questionKeys(), lang, 260), 1550);
      later(() => setWrong(null), 900);
    }
  };

  const repeat = () => {
    sounds.play("tap");
    if (promptKey === "math.correct" || promptKey === "math.almost" || promptKey === "math.readyToLaunch") sounds.say(promptKey, lang);
    else sounds.sayKeys(questionKeys(), lang, 260);
  };

  const dots = Array.from({ length: question.a + (question.op === "+" ? question.b : 0) }, (_, i) => {
    if (question.op === "+") return i < question.a ? dotColor : secondColor;
    return i < question.a - question.b ? dotColor : "#D8D0C2";
  });

  return (
    <GameShell mission={mission} current={planetIndex * QUESTIONS_PER_PLANET + questionIndex + 1} total={MATH_PLANETS.length * QUESTIONS_PER_PLANET} onBack={onBack} wide>
      <div className="activity math-activity">
        <PromptBubble
          text={vt(promptKey === "math.howMany" || promptKey === "math.welcome" ? "math.howMany" : promptKey)}
          onRepeat={repeat}
          mascot="tiko"
          tone={promptKey === "math.correct" ? "good" : "plain"}
        />

        <div className="math-planet-row">
          <div className="math-planet-name">
            <span className="math-planet-orb" aria-hidden="true" />
            <div>
              <span className="eyebrow">{t.games.math.planet} {planetIndex + 1}</span>
              <strong>{t.games.math.planetNames[planetIndex]}</strong>
            </div>
          </div>
          <div className="math-fuel" aria-label={`${t.games.math.fuel}: ${fuel} / ${QUESTIONS_PER_PLANET}`}>
            <span>{t.games.math.fuel}</span>
            <div className="math-fuel-bar">{Array.from({ length: QUESTIONS_PER_PLANET }, (_, i) => <i key={i} className={i < fuel ? "is-on" : ""} />)}</div>
          </div>
        </div>

        <div className="math-stage">
          <div className={`rocket-side${launching ? " is-launching" : ""}`}>
            <span className="rocket-orbit rocket-orbit--a" aria-hidden="true" />
            <span className="rocket-orbit rocket-orbit--b" aria-hidden="true" />
            <ObjectIcon name="rocket" className="rocket-art" />
            <div className="rocket-exhaust" aria-hidden="true"><i /><i /><i /></div>
            <span className="rocket-planet" aria-hidden="true" />
            {launching && <span className="rocket-blast-label">{vt("math.blastoff")}</span>}
          </div>

          <div className="math-question-card">
            <span className="eyebrow">{t.games.math.problem}</span>
            <div className="math-equation" aria-label={`${question.a} ${question.op} ${question.b}`}>
              <b style={{ color: dotColor }}>{question.a}</b>
              <em>{question.op}</em>
              <b style={{ color: secondColor }}>{question.b}</b>
              <i>=</i>
              <strong className={selected === question.answer ? "is-answered" : ""}>{selected === question.answer ? question.answer : "?"}</strong>
            </div>

            <div className="math-dots" aria-hidden="true">
              {dots.map((color, i) => <span key={i} style={{ background: color }} />)}
            </div>
            {question.op === "-" && (
              <span className="math-dot-note" aria-hidden="true">{question.a} − {question.b}</span>
            )}

            <div className="math-options">
              {choices.map((value, i) => (
                <button
                  key={value}
                  type="button"
                  className={[
                    "number-bubble math-option",
                    wrong === value ? "is-wrong" : "",
                    selected === value ? "is-correct" : "",
                  ].join(" ")}
                  style={{ "--delay": `${i * 0.07}s` } as React.CSSProperties}
                  onClick={() => answer(value)}
                  disabled={locked || launching}
                  aria-label={String(value)}
                >
                  <b>{value}</b>
                  {selected === value && <IconCheck size={20} />}
                </button>
              ))}
            </div>
            <span className="math-choose-hint">{t.games.math.chooseAnswer}</span>
          </div>
        </div>

        {launching && (
          <div className="launch-banner" role="status">
            <IconSparkle size={22} /> {t.games.math.ready} <IconSparkle size={22} />
          </div>
        )}
      </div>

      {pause && pendingPlanet !== null && <CozyPause onDone={() => startPlanet(pendingPlanet)} />}
    </GameShell>
  );
};

export default MathRocketGame;
