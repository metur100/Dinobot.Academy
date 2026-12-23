import React, { useCallback, useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import ObjectIcon from "../components/art/ObjectIcon";
import { TikoMascot } from "../components/art/Mascots";
import { IconArrow, IconPlay, IconSparkle, IconStar } from "../components/Icons";
import { MISSIONS } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "cloudHop")!;
const WORLD_KEYS = ["sceneMeadow", "sceneSeaside", "sceneNight"] as const;
const SCENE_SECONDS = 18;
const LANES = 3;

interface HopItem {
  id: number;
  lane: number;
  y: number;
  kind: "star" | "cloud";
  scored: boolean;
}

const CloudHopGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang } = useLang();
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
  const worldKey = WORLD_KEYS[sceneIndex];
  const worldName = t.games.hop[worldKey];

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
  }, []);

  // Gentle first greeting; later scene prompts are spoken as the scene opens.
  useEffect(() => {
    const id = window.setTimeout(() => sounds.say("hop.welcome", lang), 500);
    return () => window.clearTimeout(id);
  }, [lang]);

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

  // Main play loop: objects drift down, Tiko collects whichever lane she is in.
  useEffect(() => {
    if (!running || pause) return;
    let raf = 0;
    let last = performance.now();
    let localElapsed = 0;
    let spawnIn = 0.15;
    let finished = false;
    const fallSpeed = 0.4 + sceneIndex * 0.075;
    const spawnEvery = 0.88 - sceneIndex * 0.06;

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
      if (sceneIndex >= WORLD_KEYS.length - 1) {
        later(() => onComplete(3), 700);
      } else {
        onComplete(sceneIndex + 1, { silent: true });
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
      setElapsed(Math.min(SCENE_SECONDS, localElapsed));

      if (localElapsed >= SCENE_SECONDS) {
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
    setFlash(null);
    setPendingNext(null);
    setPause(false);
    setSceneIndex(index);
    setStarted(true);
    setRunning(true);
    sounds.sayKeys(["hop.next", "hop.ready"], lang, 260);
  };

  const startFirst = () => {
    sounds.play("tap");
    itemsRef.current = [];
    setItems([]);
    setElapsed(0);
    setPendingNext(null);
    setPause(false);
    setStarted(true);
    setRunning(true);
    sounds.say("hop.ready", lang);
  };

  const repeatPrompt = () => {
    sounds.play("tap");
    if (!started) sounds.say("hop.welcome", lang);
    else sounds.say(running ? "hop.ready" : "hop.next", lang);
  };

  const promptText = !started ? vt("hop.welcome") : `${t.games.hop.scene} ${sceneIndex + 1}: ${worldName}`;

  return (
    <GameShell mission={mission} current={sceneIndex + 1} total={WORLD_KEYS.length} onBack={onBack} wide>
      <div className="activity hop-activity">
        <PromptBubble text={promptText} onRepeat={repeatPrompt} mascot="tiko" />

        <div className={`hop-playfield hop-playfield--${sceneIndex}`}>
          <div className="hop-hud">
            <span className="hop-world-pill">{t.games.hop.scene} {sceneIndex + 1} · {worldName}</span>
            <span className="hop-score-pill"><IconStar size={24} /> {score}</span>
          </div>
          <div className="hop-time" aria-hidden="true"><i style={{ width: `${(elapsed / SCENE_SECONDS) * 100}%` }} /></div>

          <span className="hop-deco hop-deco--a" aria-hidden="true" />
          <span className="hop-deco hop-deco--b" aria-hidden="true" />
          <span className="hop-deco hop-deco--c" aria-hidden="true" />

          <div className="hop-lanes" aria-hidden={started ? undefined : true}>
            {Array.from({ length: LANES }, (_, laneIndex) => (
              <div key={laneIndex} className="hop-lane">
                {items.filter((it) => it.lane === laneIndex).map((it) => (
                  <span
                    key={it.id}
                    className={`hop-item hop-item--${it.kind}${it.scored && it.kind === "star" ? " is-taken" : ""}`}
                    style={{ top: `${it.y * 100}%` }}
                  >
                    {it.kind === "star" ? <IconStar size={48} /> : <ObjectIcon name="cloud" />}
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
              {flash === "star" ? <><IconSparkle size={20} /> {t.games.hop.collected}</> : t.games.hop.splash}
            </span>
          )}

          {!started && (
            <div className="hop-intro">
              <span className="hop-intro-eyebrow"><IconSparkle size={18} /> {t.games.hop.title}</span>
              <h2>{t.games.hop.tip}</h2>
              <p>{vt("hop.welcome")}</p>
              <button type="button" className="btn btn-primary btn-large" onClick={startFirst}>
                <IconPlay size={22} /> {t.games.hop.start}
              </button>
            </div>
          )}
        </div>

        <div className="hop-controls">
          <button type="button" className="hop-move-button" onClick={() => move(-1)} disabled={!running || lane === 0} aria-label={t.games.hop.left}>
            <IconArrow dir="left" size={40} />
          </button>
          <span className="hop-control-tip">{t.games.hop.tip}</span>
          <button type="button" className="hop-move-button" onClick={() => move(1)} disabled={!running || lane === LANES - 1} aria-label={t.games.hop.right}>
            <IconArrow dir="right" size={40} />
          </button>
        </div>
      </div>

      {pause && pendingNext !== null && <CozyPause onDone={() => beginScene(pendingNext)} />}
    </GameShell>
  );
};

export default CloudHopGame;
