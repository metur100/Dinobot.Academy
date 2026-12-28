import React, { useCallback, useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import { BeeMascot } from "../components/art/Bee";
import Icon from "../components/Icon";
import { IconArrow, IconPlay, IconStar } from "../components/Icons";
import { HOP_SCENE_SECONDS, HOP_WORLDS, MISSIONS } from "../data/content";
import { APP_TEXT } from "../data/appText";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "cloudHop")!;
const LANES = 3;
const HEARTS = 3;
/** After a hit Bibi blinks and cannot be hit again for a moment. */
const SAFE_MS = 1300;
/** The lane line where items meet Bibi. */
const HIT_Y = 0.83;

interface HopItem {
  id: number;
  lane: number;
  y: number;
  kind: "star" | "storm";
  done: boolean;
  taken?: boolean;
}

/** A grumpy grey storm cloud: the thing to dodge. */
const StormCloud: React.FC = () => (
  <svg viewBox="0 0 64 56" aria-hidden="true">
    <path d="M30 37 L24 50 L31 48 L28 56 L39 41 L32 43 L36 37 Z" fill="#F6C945" stroke="#5A3E2E" strokeWidth="2.2" strokeLinejoin="round" />
    <path
      d="M14 38 C6 38 3 32 5 27 C7 22 12 21 15 22 C16 14 23 9 31 10 C38 11 42 15 44 20 C51 18 58 22 59 29 C60 35 55 39 49 38 Z"
      fill="#9AA3B5" stroke="#5A3E2E" strokeWidth="2.6" strokeLinejoin="round"
    />
    <path d="M16 27 C20 25 24 25 27 27" fill="none" stroke="#B9C0CE" strokeWidth="3" strokeLinecap="round" />
    <path d="M23 26 L28 28 M41 28 L46 26" stroke="#5A3E2E" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="26" cy="31" r="2.2" fill="#5A3E2E" />
    <circle cx="43" cy="31" r="2.2" fill="#5A3E2E" />
    <path d="M30 35 C33 33 37 33 40 35" fill="none" stroke="#5A3E2E" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const CloudHopGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const [sceneIndex, setSceneIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [pause, setPause] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const [lane, setLane] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(HEARTS);
  const [hurt, setHurt] = useState(false);
  const [items, setItems] = useState<HopItem[]>([]);

  const laneRef = useRef(1);
  const itemsRef = useRef<HopItem[]>([]);
  const heartsRef = useRef(HEARTS);
  const safeUntil = useRef(0);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const swipeRef = useRef<{ id: number; x: number } | null>(null);
  const fieldRef = useRef<HTMLDivElement>(null);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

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
    let spawnIn = 0.2;
    let finished = false;
    const lift = (level - 1) * 0.035;
    const fallSpeed = 0.42 + sceneIndex * 0.07 + lift;
    const spawnEvery = Math.max(0.5, 0.82 - sceneIndex * 0.06 - lift);
    const stormShare = Math.min(0.55, 0.32 + sceneIndex * 0.06 + lift);

    const spawn = () => {
      // Never fill all three lanes with storms at the same height: there is always a way through.
      const recentStorms = itemsRef.current.filter((it) => it.kind === "storm" && it.y < 0.12).map((it) => it.lane);
      let kind: HopItem["kind"] = Math.random() < stormShare ? "storm" : "star";
      let laneFor = Math.floor(Math.random() * LANES);
      if (kind === "storm" && recentStorms.length >= LANES - 1) kind = "star";
      if (kind === "storm" && recentStorms.includes(laneFor)) laneFor = [0, 1, 2].find((l) => !recentStorms.includes(l)) ?? laneFor;
      itemsRef.current.push({ id: nextId.current++, lane: laneFor, y: -0.14, kind, done: false });
    };

    const hit = () => {
      const now = performance.now();
      if (now < safeUntil.current) return;
      safeUntil.current = now + SAFE_MS;
      heartsRef.current -= 1;
      setHearts(heartsRef.current);
      sounds.play("bump");
      setHurt(true);
      later(() => setHurt(false), SAFE_MS);
      const field = fieldRef.current;
      if (field) {
        field.classList.remove("bb-shake");
        void field.offsetWidth;
        field.classList.add("bb-shake");
      }
      if (heartsRef.current <= 0) {
        finished = true;
        setRunning(false);
        later(() => {
          sounds.play("soft");
          setOver(true);
        }, 450);
      }
    };

    const endScene = () => {
      if (finished) return;
      finished = true;
      setRunning(false);
      sounds.play("whoosh");
      if (sceneIndex >= HOP_WORLDS.length - 1) {
        later(() => onComplete(3), 700);
      } else {
        if (sceneIndex === 0) onComplete(1, { silent: true });
        if (sceneIndex === 1 || sceneIndex === 2) onComplete(2, { silent: true });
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
        spawnIn = spawnEvery * (0.8 + Math.random() * 0.4);
      }
      const kept: HopItem[] = [];
      for (const item of itemsRef.current) {
        item.y += fallSpeed * dt;
        if (!item.done && item.y >= HIT_Y - 0.06 && item.y <= HIT_Y + 0.05 && item.lane === laneRef.current) {
          item.done = true;
          if (item.kind === "star") {
            item.taken = true;
            setScore((s) => s + 1);
            sounds.play("star");
          } else {
            hit();
          }
        }
        if (!item.done && item.y > HIT_Y + 0.05) item.done = true;
        if (item.y < 1.08) kept.push(item);
      }
      itemsRef.current = kept;
      setItems(kept.map((it) => ({ ...it })));
      setElapsed(Math.min(HOP_SCENE_SECONDS, localElapsed));
      if (finished) return;
      if (localElapsed >= HOP_SCENE_SECONDS) {
        endScene();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, pause, sceneIndex, level]);

  const beginScene = (index: number) => {
    itemsRef.current = [];
    heartsRef.current = HEARTS;
    safeUntil.current = 0;
    setItems([]);
    setElapsed(0);
    setScore(0);
    setHearts(HEARTS);
    setHurt(false);
    setOver(false);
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
      <div ref={fieldRef} className={`hop-playfield hop-playfield--${sceneIndex}`}>
        <div className="hop-hud">
          <span className="hop-hearts" aria-label={`${hearts} / ${HEARTS}`}>
            {Array.from({ length: HEARTS }, (_, i) => (
              <span key={i} className={`hop-heart${i < hearts ? "" : " is-lost"}`}><Icon name="heart" /></span>
            ))}
          </span>
          <span className="hop-world-dots" aria-hidden="true">
            {HOP_WORLDS.map((_, i) => <i key={i} className={i === sceneIndex ? "is-on" : i < sceneIndex ? "is-done" : ""} />)}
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
                  className={`hop-item hop-item--${it.kind}${it.taken ? " is-taken" : ""}`}
                  style={{ top: `${it.y * 100}%` }}
                >
                  {it.kind === "star" ? <IconStar size={46} /> : <StormCloud />}
                </span>
              ))}
              {lane === laneIndex && (
                <div className={`hop-tiko${hurt ? " is-hurt" : ""}`}>
                  <BeeMascot mood={hearts <= 0 ? "sleep" : hurt ? "think" : "happy"} />
                </div>
              )}
            </div>
          ))}
        </div>

        {!started && (
          <div className="hop-intro">
            <div className="hop-intro-legend" aria-hidden="true">
              <span className="hop-legend-good"><IconStar size={40} /></span>
              <span className="hop-legend-bad"><StormCloud /></span>
            </div>
            <p className="hop-intro-tip">{a.game.hopTip}</p>
            <button type="button" className="btn btn-primary btn-large" onClick={() => { sounds.play("tap"); beginScene(0); }}>
              <IconPlay size={26} />
            </button>
          </div>
        )}

        {over && (
          <div className="hop-over" role="dialog" aria-live="assertive">
            <BeeMascot className="hop-over-bee" mood="sleep" />
            <p>{a.game.hopOver}</p>
            <span className="hop-over-score"><IconStar size={26} /> {score}</span>
            <button type="button" className="bb-next-btn hop-retry" onClick={() => { sounds.play("tap"); beginScene(sceneIndex); }}>
              <Icon name="replay" /> {a.game.tryAgain}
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
