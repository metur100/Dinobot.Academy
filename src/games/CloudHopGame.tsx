import React, { useCallback, useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import ObjectIcon from "../components/art/ObjectIcon";
import { TikoMascot } from "../components/art/Mascots";
import { IconArrow, IconPlay, IconSparkle, IconStar } from "../components/Icons";
import { HOP_SCENE_SECONDS, HOP_WORLDS, MISSIONS } from "../data/content";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "cloudHop")!;
const LANES = 3;

interface HopItem {
  id: number;
  lane: number;
  y: number;
  kind: "star" | "cloud";
  scored: boolean;
}

const CloudHopGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [running, setRunning] = useState(false);
  const [pause, setPause] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const [lane, setLane] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [score, setScore] = useState(0);
  const [items, setItems] = useState<HopItem[]>([]);
  const [flash, setFlash] = useState<"star" | "splash" | null>(null);

  const laneRef = useRef(1);
  const itemsRef = useRef<HopItem[]>([]);
  const nextId = useRef(1);
  const flashTimer = useRef<number | null>(null);
  const timers = useRef<number[]>([]);
  const swipeRef = useRef<{ id: number; x: number } | null>(null);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
  }, []);

  const move = useCallback((delta: number) => {
    if (!running || pause) return;
    const next = Math.max(0, Math.min(LANES - 1, laneRef.current + delta));
    if (next === laneRef.current) return;
    laneRef.current = next;
    setLane(next);
    sounds.play("tap");
  }, [running, pause]);

  useEffect(() => {
    if (!running || pause) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        e.preventDefault();
        move(-1);
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        e.preventDefault();
        move(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, pause, move]);

  useEffect(() => {
    if (!running || pause) return;
    let raf = 0;
    let last = performance.now();
    let localElapsed = 0;
    let spawnIn = 0.15;
    let finished = false;
    const fallSpeed = 0.4 + sceneIndex * 0.06;
    const spawnEvery = 0.88 - sceneIndex * 0.045;

    const spawn = () => {
      itemsRef.current.push({
        id: nextId.current++,
        lane: Math.floor(Math.random() * LANES),
        y: -0.12,
        kind: Math.random() < 0.75 ? "star" : "cloud",
        scored: false,
      });
    };

    const showFlash = (kind: "star" | "splash") => {
      setFlash(kind);
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setFlash(null), 650);
    };

    const endScene = () => {
      if (finished) return;
      finished = true;
      setRunning(false);
      setFlash(null);
      sounds.play("whoosh");
      if (sceneIndex >= HOP_WORLDS.length - 1) {
        later(() => onComplete(3), 700);
      } else {
        if (sceneIndex === 0) onComplete(1, { silent: true });
        if (sceneIndex === 1) onComplete(2, { silent: true });
        if (sceneIndex === 2) onComplete(2, { silent: true });
        later(() => {
          setPendingNext(sceneIndex + 1);
          setPause(true);
        }, 700);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      localElapsed += dt;
      spawnIn -= dt;
      if (spawnIn <= 0) {
        spawn();
        spawnIn = spawnEvery * (0.82 + Math.random() * 0.42);
      }
      const kept: HopItem[] = [];
      for (const item of itemsRef.current) {
        item.y += fallSpeed * dt;
        if (!item.scored && item.y >= 0.83) {
          item.scored = true;
          if (item.lane === laneRef.current) {
            if (item.kind === "star") {
              setScore((s) => s + 1);
              sounds.play("star");
              showFlash("star");
            } else {
              sounds.play("bump");
              showFlash("splash");
            }
          }
        }
        if (item.y < 1.06) kept.push(item);
      }
      itemsRef.current = kept;
      setItems(kept.map((it) => ({ ...it })));
      setElapsed(Math.min(HOP_SCENE_SECONDS, localElapsed));
      if (localElapsed >= HOP_SCENE_SECONDS) {
        endScene();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, pause, sceneIndex]);

  const beginScene = (index: number) => {
    itemsRef.current = [];
    setItems([]);
    setElapsed(0);
    setScore(0);
    setFlash(null);
    setPendingNext(null);
    setPause(false);
    setSceneIndex(index);
    setStarted(true);
    setRunning(true);
    laneRef.current = 1;
    setLane(1);
  };

  return (
    <GameShell mission={mission} current={sceneIndex + 1} total={HOP_WORLDS.length} onBack={onBack} introKey="game.hop">
      <div className={`hop-playfield hop-playfield--${sceneIndex}`}>
        <div className="hop-hud">
          <span className="hop-world-dots" aria-hidden="true">
            {HOP_WORLDS.map((_, i) => <i key={i} className={i === sceneIndex ? "is-on" : ""} />)}
          </span>
          <span className="hop-score-pill"><IconStar size={24} /> {score}</span>
        </div>
        <div className="hop-time" aria-hidden="true"><i style={{ width: `${(elapsed / HOP_SCENE_SECONDS) * 100}%` }} /></div>

        <div
          className="hop-lanes"
          aria-hidden={!started}
          onPointerDown={(e) => {
            if (!running) return;
            swipeRef.current = { id: e.pointerId, x: e.clientX };
          }}
          onPointerMove={(e) => {
            const s = swipeRef.current;
            if (!s || s.id !== e.pointerId || !running || pause) return;
            const dx = e.clientX - s.x;
            if (Math.abs(dx) > 32) {
              move(dx > 0 ? 1 : -1);
              swipeRef.current = { id: e.pointerId, x: e.clientX };
            }
          }}
          onPointerUp={() => { swipeRef.current = null; }}
          onPointerCancel={() => { swipeRef.current = null; }}
        >
          {Array.from({ length: LANES }, (_, laneIndex) => (
            <div key={laneIndex} className="hop-lane">
              {items.filter((it) => it.lane === laneIndex).map((it) => (
                <span
                  key={it.id}
                  className={`hop-item hop-item--${it.kind}${it.scored && it.kind === "star" ? " is-taken" : ""}`}
                  style={{ top: `${it.y * 100}%` }}
                >
                  {it.kind === "star" ? <IconStar size={46} /> : <ObjectIcon name="cloud" />}
                </span>
              ))}
              {lane === laneIndex && (
                <div className="hop-tiko"><TikoMascot /></div>
              )}
            </div>
          ))}
        </div>

        {flash && (
          <span className={`hop-flash hop-flash--${flash}`} aria-live="polite">
            {flash === "star" ? <IconSparkle size={28} /> : <span className="hop-splash">◇</span>}
          </span>
        )}

        {!started && (
          <div className="hop-intro">
            <IconSparkle size={30} />
            <button type="button" className="btn btn-primary btn-large" onClick={() => { sounds.play("tap"); beginScene(0); }}>
              <IconPlay size={26} />
            </button>
          </div>
        )}

        <div className="hop-controls">
          <button type="button" className="hop-move-button" onClick={() => move(-1)} disabled={!running || lane === 0} aria-label="left">
            <IconArrow dir="left" size={38} />
          </button>
          <span className="hop-lane-dots" aria-hidden="true">
            {Array.from({ length: LANES }, (_, i) => <i key={i} className={i === lane ? "is-on" : ""} />)}
          </span>
          <button type="button" className="hop-move-button" onClick={() => move(1)} disabled={!running || lane === LANES - 1} aria-label="right">
            <IconArrow dir="right" size={38} />
          </button>
        </div>
      </div>
      {pause && pendingNext !== null && <CozyPause onDone={() => beginScene(pendingNext)} />}
    </GameShell>
  );
};

export default CloudHopGame;
