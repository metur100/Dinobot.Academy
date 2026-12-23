import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import ObjectIcon from "../components/art/ObjectIcon";
import { IconCheck, IconSparkle } from "../components/Icons";
import { answerChoices, MATH_PLANETS, MISSIONS, type MathQuestion } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { dragProps } from "../utils/drag";

const mission = MISSIONS.find((m) => m.id === "mathRocket")!;
const QUESTIONS_PER_PLANET = 5;
const PLANET_COLORS: [string, string][] = [["#79C7B4", "#F4BE58"], ["#EC8FB0", "#7BAEEB"], ["#F4B15C", "#B79BE0"], ["#7FA7E8", "#F4C16B"]];

const MathRocketGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, lang } = useLang();
  const [planetIndex, setPlanetIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);
  const planet = MATH_PLANETS[planetIndex];
  const question: MathQuestion = planet[questionIndex];
  const choices = useMemo(() => answerChoices(question.answer, planetIndex * QUESTIONS_PER_PLANET + questionIndex), [question.answer, planetIndex, questionIndex]);
  const [dotColor, secondColor] = PLANET_COLORS[planetIndex];
  const fuel = questionIndex + (selected === question.answer ? 1 : 0);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const questionKeys = () => [
    `number.${question.a}`,
    question.op === "+" ? "math.plus" : "math.minus",
    `number.${question.b}`,
    "math.howMany",
  ];

  // One compact number question per round, never praise or "try again" chatter.
  useEffect(() => {
    if (pause || launching) return;
    const id = window.setTimeout(() => sounds.sayKeys(questionKeys(), lang, 45), 480);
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
    setPause(false);
  };

  const beginLaunch = () => {
    setLaunching(true);
    sounds.play("lift");
    later(() => {
      sounds.play("rocket");
      sounds.play("sparkle");
    }, 550);
    later(() => {
      const nextPlanet = planetIndex + 1;
      if (nextPlanet >= MATH_PLANETS.length) {
        onComplete(3);
        return;
      }
      if (nextPlanet === 1) onComplete(1, { silent: true });
      if (nextPlanet === 2) onComplete(2, { silent: true });
      if (nextPlanet === 3) onComplete(2, { silent: true });
      setLaunching(false);
      setPause(true);
    }, 1450);
  };

  const answer = (value: number) => {
    if (locked || pause || launching) return;
    if (value === question.answer) {
      setLocked(true);
      setSelected(value);
      setWrong(null);
      sounds.play("success");
      sounds.play("sparkle");
      if (questionIndex === QUESTIONS_PER_PLANET - 1) {
        later(() => beginLaunch(), 850);
      } else {
        later(() => {
          setQuestionIndex((i) => i + 1);
          setSelected(null);
          setLocked(false);
          setWrong(null);
        }, 820);
      }
    } else {
      setWrong(value);
      sounds.play("soft");
      later(() => setWrong(null), 650);
      later(() => sounds.sayKeys(questionKeys(), lang, 45), 900);
    }
  };

  const dots = Array.from({ length: question.a + (question.op === "+" ? question.b : 0) }, (_, i) => {
    if (question.op === "+") return i < question.a ? dotColor : secondColor;
    return i < question.a - question.b ? dotColor : "transparent";
  });

  return (
    <GameShell mission={mission} current={planetIndex * QUESTIONS_PER_PLANET + questionIndex + 1} total={MATH_PLANETS.length * QUESTIONS_PER_PLANET} onBack={onBack} introKey="game.math">
      <div className="math-stage">
        <div className={`math-rocket-side${launching ? " is-launching" : ""}`} aria-hidden="true">
          <span className="rocket-orbit rocket-orbit--a" />
          <span className="rocket-orbit rocket-orbit--b" />
          <ObjectIcon name="rocket" className="rocket-art" />
          <div className="rocket-exhaust"><i /><i /><i /></div>
          <span className="rocket-planet" />
          {launching && <IconSparkle className="rocket-sparkle" size={36} />}
        </div>

        <div className="math-question-card" data-drop="math-answer">
          <div className="math-planet-row">
            <span className="math-planet-orb" style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${dotColor})` }} aria-hidden="true" />
            <strong>{t.games.mathRocket.planetNames[planetIndex]}</strong>
            <div className="math-fuel" aria-hidden="true">
              {Array.from({ length: QUESTIONS_PER_PLANET }, (_, i) => <i key={i} className={i < fuel ? "is-on" : ""} style={{ background: i < fuel ? secondColor : undefined }} />)}
            </div>
          </div>

          <div className="math-equation" aria-label={`${question.a} ${question.op} ${question.b}`}>
            <b style={{ color: dotColor }}>{question.a}</b>
            <em>{question.op}</em>
            <b style={{ color: secondColor }}>{question.b}</b>
            <i>=</i>
            <strong className={selected === question.answer ? "is-answered" : ""}>{selected === question.answer ? question.answer : "?"}</strong>
          </div>

          <div className="math-dots" aria-hidden="true">
            {dots.map((color, i) => (
              <span key={i} style={{ background: color }} className={question.op === "-" && i >= question.a - question.b ? "is-crossed" : ""} />
            ))}
          </div>

          <div className="math-options">
            {choices.map((value, i) => (
              <button
                key={`${question.a}-${question.b}-${value}`}
                type="button"
                className={["math-option", wrong === value ? "is-wrong" : "", selected === value ? "is-correct" : ""].join(" ")}
                style={{ "--delay": `${i * 0.07}s` } as React.CSSProperties}
                {...dragProps(value, {
                  onTap: answer,
                  onDrop: (v, dropId) => {
                    if (dropId === "math-answer") answer(v);
                  },
                })}
                aria-label={String(value)}
              >
                <b>{value}</b>
                {selected === value && <IconCheck size={20} />}
              </button>
            ))}
          </div>
        </div>
      </div>
      {pause && <CozyPause onDone={() => startPlanet(planetIndex + 1)} />}
    </GameShell>
  );
};

export default MathRocketGame;
