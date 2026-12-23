import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import ObjectIcon from "../components/art/ObjectIcon";
import { PipMascot } from "../components/art/Mascots";
import { IconArrow, IconBulb, IconPlay, IconRefresh, IconSparkle } from "../components/Icons";
import { DIR_DELTA, MISSIONS, ROBO_LEVELS, shortestRobotPath, type RobotDir } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { dragProps } from "../utils/drag";

const mission = MISSIONS.find((m) => m.id === "roboCode")!;
const isWall = (levelIndex: number, x: number, y: number) =>
  ROBO_LEVELS[levelIndex].walls.some(([wx, wy]) => wx === x && wy === y);

const RoboCodeGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t } = useLang();
  const [levelIndex, setLevelIndex] = useState(0);
  const currentLevel = ROBO_LEVELS[levelIndex];
  const [steps, setSteps] = useState<RobotDir[]>([]);
  const [robot, setRobot] = useState<{ x: number; y: number }>({ x: currentLevel.start[0], y: currentLevel.start[1] });
  const [running, setRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [success, setSuccess] = useState(false);
  const [bumping, setBumping] = useState(false);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);
  const runningRef = useRef(false);

  const grid = currentLevel.grid;
  const canEdit = !running && !success;

  const stopTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => stopTimers(), []);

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
    setPause(false);
  };

  const finishLevel = () => {
    const next = levelIndex + 1;
    if (next >= ROBO_LEVELS.length) {
      later(() => onComplete(3), 1100);
      return;
    }
    if (next === 3) onComplete(1, { silent: true });
    if (next === 6) onComplete(2, { silent: true });
    if (next === 9) onComplete(2, { silent: true });
    if (next % 3 === 0) {
      later(() => setPause(true), 1100);
    } else {
      later(() => startLevel(next), 1100);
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
        later(() => resetRobot(), 650);
        return;
      }
      const dir = path[i];
      const [dx, dy] = DIR_DELTA[dir];
      const nx = x + dx;
      const ny = y + dy;
      i++;
      setCurrentStep(i - 1);
      const outside = nx < 0 || ny < 0 || nx >= grid || ny >= grid;
      if (outside || isWall(levelIndex, nx, ny)) {
        runningRef.current = false;
        setRunning(false);
        setBumping(true);
        setCurrentStep(-1);
        sounds.play("bump");
        later(() => {
          setBumping(false);
          resetRobot();
        }, 900);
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
        sounds.play("success");
        sounds.play("sparkle");
        finishLevel();
        return;
      }
      if (i >= path.length) {
        runningRef.current = false;
        setRunning(false);
        setCurrentStep(-1);
        later(() => resetRobot(), 650);
        return;
      }
      later(stepForward, 390);
    };
    later(stepForward, 340);
  };

  const addStep = (dir: RobotDir) => {
    if (!canEdit || steps.length >= currentLevel.maxSteps) return;
    sounds.play("tap");
    setSteps((prev) => [...prev, dir]);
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
  };

  const showHint = () => {
    if (!canEdit) return;
    setSteps(shortestRobotPath(currentLevel));
    resetRobot();
    setBumping(false);
    sounds.play("hint");
  };

  const cells = useMemo(() => Array.from({ length: grid * grid }, (_, i) => ({ x: i % grid, y: Math.floor(i / grid) })), [grid]);
  const goalIsFree = useMemo(
    () => !currentLevel.walls.some(([x, y]) => x === currentLevel.goal[0] && y === currentLevel.goal[1]),
    [currentLevel]
  );

  return (
    <GameShell mission={mission} current={levelIndex + 1} total={ROBO_LEVELS.length} onBack={onBack} introKey="game.robo">
      <div className="robo-stage">
        <div className="robo-board-wrap">
          <div
            className={`robo-board${bumping ? " is-bumping" : ""}`}
            style={{ "--grid": grid } as React.CSSProperties}
            role="img"
            aria-label={t.games.roboCode.title}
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
          {success && <span className="robo-success-label" aria-hidden="true"><IconSparkle size={22} /></span>}
        </div>

        <div className="robo-side">
          <div className="robo-program" data-drop="robo-program" aria-live="polite">
            {steps.length === 0 ? (
              <span className="robo-program-empty" aria-hidden="true"><i /><i /><i /></span>
            ) : (
              steps.map((dir, i) => (
                <button
                  key={`${i}-${dir}`}
                  type="button"
                  className={`robo-step${i === currentStep ? " is-running" : ""}`}
                  onClick={() => removeStep(i)}
                  disabled={!canEdit}
                  aria-label={`${t.games.roboCode[dir]} ${i + 1}`}
                >
                  <i>{i + 1}</i>
                  <IconArrow dir={dir} size={21} />
                </button>
              ))
            )}
          </div>

          <div className="robo-controls">
            <div className="robo-dpad" role="group" aria-label={t.games.roboCode.title}>
              {(["up", "left", "right", "down"] as RobotDir[]).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  className={`robo-dir robo-dir--${dir}`}
                  {...dragProps(dir, {
                    onTap: addStep,
                    onDrop: (value, dropId) => {
                      if (dropId === "robo-program") addStep(value);
                    },
                  })}
                  aria-label={t.games.roboCode[dir]}
                  aria-disabled={!canEdit || steps.length >= currentLevel.maxSteps}
                >
                  <IconArrow dir={dir} size={31} />
                </button>
              ))}
              <span className="robo-dpad-center" aria-hidden="true"><PipMascot /></span>
            </div>

            <div className="robo-actions">
              <button type="button" className="robo-tool-btn" onClick={clearPath} aria-label={t.games.roboCode.clear} title={t.games.roboCode.clear} aria-disabled={!canEdit || steps.length === 0}>
                <IconRefresh size={22} />
              </button>
              <button type="button" className="robo-tool-btn" onClick={showHint} aria-label={t.games.roboCode.hint} title={t.games.roboCode.hint} aria-disabled={!canEdit}>
                <IconBulb size={22} />
              </button>
              <button type="button" className="btn btn-primary robo-go" onClick={() => runPath(steps)} aria-disabled={!canEdit || steps.length === 0}>
                <IconPlay size={24} /> {t.games.roboCode.go}
              </button>
            </div>
          </div>
        </div>
      </div>
      {pause && <CozyPause onDone={() => startLevel(levelIndex + 1)} />}
    </GameShell>
  );
};

export default RoboCodeGame;
