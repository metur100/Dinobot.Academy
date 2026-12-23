import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import ObjectIcon from "../components/art/ObjectIcon";
import { PipMascot } from "../components/art/Mascots";
import { IconArrow, IconBulb, IconPlay, IconRefresh, IconSparkle } from "../components/Icons";
import { DIR_DELTA, MISSIONS, ROBO_LEVELS, shortestRobotPath, type RobotDir } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "roboCode")!;
const isWall = (levelIndex: number, x: number, y: number) =>
  ROBO_LEVELS[levelIndex].walls.some(([wx, wy]) => wx === x && wy === y);

const RoboCodeGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang } = useLang();
  const level = ROBO_LEVELS[0];
  const [levelIndex, setLevelIndex] = useState(0);
  const currentLevel = ROBO_LEVELS[levelIndex];
  const [steps, setSteps] = useState<RobotDir[]>([]);
  const [robot, setRobot] = useState<{ x: number; y: number }>({ x: level.start[0], y: level.start[1] });
  const [running, setRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [success, setSuccess] = useState(false);
  const [bumping, setBumping] = useState(false);
  const [pause, setPause] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const [promptKey, setPromptKey] = useState("robo.welcome");
  const timers = useRef<number[]>([]);
  const runningRef = useRef(false);

  const grid = currentLevel.grid;
  const canEdit = !running && !success;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const stopTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  useEffect(() => () => stopTimers(), []);

  // A soft spoken setup whenever a new level arrives.
  useEffect(() => {
    if (pause) return;
    const key = levelIndex === 0 ? "robo.welcome" : "robo.next";
    const id = window.setTimeout(() => sounds.say(key, lang), 500);
    return () => window.clearTimeout(id);
  }, [levelIndex, lang, pause]);

  const resetRobot = (levelNumber = levelIndex) => {
    const lv = ROBO_LEVELS[levelNumber];
    setRobot({ x: lv.start[0], y: lv.start[1] });
    setCurrentStep(-1);
  };

  const startLevel = (index: number) => {
    stopTimers();
    runningRef.current = false;
    setLevelIndex(index);
    setSteps([]);
    setRobot({ x: ROBO_LEVELS[index].start[0], y: ROBO_LEVELS[index].start[1] });
    setRunning(false);
    setCurrentStep(-1);
    setSuccess(false);
    setBumping(false);
    setPendingNext(null);
    setPause(false);
    setPromptKey("robo.next");
  };

  const finishLevel = () => {
    const next = levelIndex + 1;
    if (next >= ROBO_LEVELS.length) {
      later(() => onComplete(3), 1150);
      return;
    }
    if (next === 2) onComplete(1, { silent: true });
    if (next === 4) onComplete(2, { silent: true });
    if (next === 6) onComplete(2, { silent: true });
    if (next % 2 === 0) {
      later(() => {
        setPendingNext(next);
        setPause(true);
      }, 1300);
    } else {
      later(() => startLevel(next), 1250);
    }
  };

  const runPath = (path: RobotDir[]) => {
    if (runningRef.current || path.length === 0 || success) return;
    stopTimers();
    runningRef.current = true;
    setRunning(true);
    setSuccess(false);
    setBumping(false);
    setCurrentStep(-1);

    let x = currentLevel.start[0];
    let y = currentLevel.start[1];
    let i = 0;
    setRobot({ x, y });

    const stepForward = () => {
      if (i >= path.length) {
        runningRef.current = false;
        setRunning(false);
        setCurrentStep(-1);
        setPromptKey("robo.ready");
        sounds.play("soft");
        return;
      }
      const dir = path[i];
      const [dx, dy] = DIR_DELTA[dir];
      const nx = x + dx;
      const ny = y + dy;
      const stepNumber = i;
      i++;
      setCurrentStep(stepNumber);

      const outside = nx < 0 || ny < 0 || nx >= grid || ny >= grid;
      if (outside || isWall(levelIndex, nx, ny)) {
        runningRef.current = false;
        setRunning(false);
        setBumping(true);
        setCurrentStep(-1);
        setPromptKey("robo.bump");
        sounds.play("bump");
        sounds.say("robo.bump", lang);
        later(() => {
          setBumping(false);
          resetRobot();
        }, 950);
        return;
      }

      x = nx;
      y = ny;
      setRobot({ x, y });
      sounds.play("tap");

      if (x === currentLevel.goal[0] && y === currentLevel.goal[1]) {
        runningRef.current = false;
        setRunning(false);
        setCurrentStep(-1);
        setSuccess(true);
        setPromptKey("robo.success");
        sounds.play("success");
        sounds.play("sparkle");
        sounds.say("robo.success", lang);
        finishLevel();
        return;
      }

      if (i >= path.length) {
        runningRef.current = false;
        setRunning(false);
        setCurrentStep(-1);
        setPromptKey("robo.ready");
        sounds.play("soft");
        sounds.say("robo.ready", lang);
        later(() => resetRobot(), 650);
        return;
      }
      later(stepForward, 430);
    };

    later(stepForward, 320);
  };

  const addStep = (dir: RobotDir) => {
    if (!canEdit || steps.length >= currentLevel.maxSteps) return;
    sounds.play("tap");
    setSteps((prev) => [...prev, dir]);
    setPromptKey("robo.ready");
  };

  const removeStep = (index: number) => {
    if (!canEdit) return;
    sounds.play("tap");
    setSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const clearPath = () => {
    if (!canEdit) return;
    stopTimers();
    sounds.play("whoosh");
    setSteps([]);
    resetRobot();
    setBumping(false);
    setPromptKey("robo.welcome");
  };

  const showHint = () => {
    if (!canEdit) return;
    const path = shortestRobotPath(currentLevel);
    setSteps(path);
    resetRobot();
    setBumping(false);
    setPromptKey("robo.hint");
    sounds.play("hint");
    sounds.say("robo.hint", lang);
  };

  const repeatPrompt = () => {
    sounds.play("tap");
    if (promptKey === "robo.success" || promptKey === "robo.bump" || promptKey === "robo.hint" || promptKey === "robo.ready") {
      sounds.say(promptKey, lang);
    } else {
      sounds.say(levelIndex === 0 ? "robo.welcome" : "robo.next", lang);
    }
  };

  const cells = useMemo(() => Array.from({ length: grid * grid }, (_, i) => ({ x: i % grid, y: Math.floor(i / grid) })), [grid]);
  const goalIsFree = useMemo(
    () => !currentLevel.walls.some(([x, y]) => x === currentLevel.goal[0] && y === currentLevel.goal[1]),
    [currentLevel]
  );

  return (
    <GameShell mission={mission} current={levelIndex + 1} total={ROBO_LEVELS.length} onBack={onBack} wide>
      <div className="activity robo-activity">
        <PromptBubble
          text={vt(promptKey === "robo.next" || promptKey === "robo.welcome" ? "robo.welcome" : promptKey)}
          onRepeat={repeatPrompt}
          mascot="tiko"
          tone={promptKey === "robo.success" ? "good" : "plain"}
        />

        <div className="robo-stage">
          <div className="robo-board-wrap">
            <div
              className={`robo-board${bumping ? " is-bumping" : ""}`}
              style={{ "--grid": grid } as React.CSSProperties}
              role="img"
              aria-label={`${t.games.robo.title}. ${t.games.robo.program}: ${steps.length} ${t.games.robo.steps}`}
            >
              {cells.map(({ x, y }) => {
                const wall = isWall(levelIndex, x, y);
                const isGoal = goalIsFree && x === currentLevel.goal[0] && y === currentLevel.goal[1];
                const isStart = x === currentLevel.start[0] && y === currentLevel.start[1];
                return (
                  <div key={`${x}-${y}`} className={`robo-cell${wall ? " is-wall" : ""}${isGoal ? " is-goal" : ""}${isStart ? " is-start" : ""}`}>
                    {wall && <span className="robo-rock" aria-hidden="true"><i /><i /><i /></span>}
                    {isGoal && <ObjectIcon name="star" className="robo-goal-star" />}
                    {isStart && !wall && !isGoal && <span className="robo-start-dot" aria-hidden="true" />}
                  </div>
                );
              })}
              <div
                className={`robo-pip${success ? " is-happy" : ""}`}
                style={{ "--px": robot.x, "--py": robot.y, "--g": grid } as React.CSSProperties}
                aria-hidden="true"
              >
                <PipMascot />
              </div>
            </div>
            {bumping && <span className="robo-bump-label">{vt("robo.bump")}</span>}
            {success && <span className="robo-success-label"><IconSparkle size={20} /> {vt("robo.success")}</span>}
          </div>

          <div className="robo-side">
            <div className="robo-program-card">
              <div className="robo-card-head">
                <span className="eyebrow">{t.games.robo.program}</span>
                <span className="robo-step-count">{steps.length} / {currentLevel.maxSteps} {t.games.robo.steps}</span>
              </div>
              <div className="robo-program" aria-live="polite">
                {steps.length === 0 ? (
                  <span className="robo-program-empty">{t.games.robo.empty}</span>
                ) : (
                  steps.map((dir, i) => (
                    <button
                      key={`${i}-${dir}`}
                      type="button"
                      className={`robo-step${i === currentStep ? " is-running" : ""}`}
                      onClick={() => removeStep(i)}
                      disabled={!canEdit}
                      aria-label={`${t.games.robo[dir]} ${i + 1} — ${t.games.robo.tapToRemove}`}
                    >
                      <i>{i + 1}</i>
                      <IconArrow dir={dir} size={22} />
                    </button>
                  ))
                )}
              </div>
              <span className="robo-program-note">{t.games.robo.tapToRemove}</span>
            </div>

            <div className="robo-controls">
              <div className="robo-dpad" role="group" aria-label={t.games.robo.program}>
                <button type="button" className="robo-dir robo-dir--up" onClick={() => addStep("up")} disabled={!canEdit || steps.length >= currentLevel.maxSteps} aria-label={t.games.robo.up}><IconArrow dir="up" size={32} /></button>
                <button type="button" className="robo-dir robo-dir--left" onClick={() => addStep("left")} disabled={!canEdit || steps.length >= currentLevel.maxSteps} aria-label={t.games.robo.left}><IconArrow dir="left" size={32} /></button>
                <span className="robo-dpad-center" aria-hidden="true"><PipMascot /></span>
                <button type="button" className="robo-dir robo-dir--right" onClick={() => addStep("right")} disabled={!canEdit || steps.length >= currentLevel.maxSteps} aria-label={t.games.robo.right}><IconArrow dir="right" size={32} /></button>
                <button type="button" className="robo-dir robo-dir--down" onClick={() => addStep("down")} disabled={!canEdit || steps.length >= currentLevel.maxSteps} aria-label={t.games.robo.down}><IconArrow dir="down" size={32} /></button>
              </div>

              <div className="robo-action-row">
                <button type="button" className="btn btn-soft robo-small-btn" onClick={clearPath} disabled={!canEdit || steps.length === 0}>
                  <IconRefresh size={19} /> {t.games.robo.clear}
                </button>
                <button type="button" className="btn btn-soft robo-small-btn" onClick={showHint} disabled={!canEdit}>
                  <IconBulb size={19} /> {t.games.robo.hint}
                </button>
              </div>
              <button type="button" className="btn btn-primary btn-large robo-go" onClick={() => runPath(steps)} disabled={!canEdit || steps.length === 0}>
                <IconPlay size={22} /> {t.games.robo.go}
              </button>
            </div>
          </div>
        </div>
      </div>

      {pause && pendingNext !== null && <CozyPause onDone={() => startLevel(pendingNext)} />}
    </GameShell>
  );
};

export default RoboCodeGame;
