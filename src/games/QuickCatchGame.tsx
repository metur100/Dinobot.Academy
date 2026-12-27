import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang, vocabulary } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { CUE_PICTURE, findSound, soundPools } from "../data/speech";
import { shuffle } from "../utils/shuffle";

const HOLES = 9;
const GOAL = 8;

interface Pop {
  key: number;
  hole: number;
  id: string;
  hit: boolean;
  /** When it ducks back down (ms timestamp). */
  until: number;
  state: "up" | "caught" | "wrong";
}

/**
 * Quick catch: pictures pop out of holes in the meadow. Tap only the ones with the
 * sound, before they hide again. Every tap says the word out loud.
 */
const QuickCatchGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const cfg = mission.config as { sound: string; speed?: number; goal?: number };
  const speed = cfg.speed ?? 1;
  const goal = cfg.goal ?? GOAL;
  const sound = findSound(lang, cfg.sound);
  const pools = useMemo(() => (sound ? soundPools(lang, sound) : { hits: [], misses: [], byStart: false }), [lang, sound]);

  const [started, setStarted] = useState(false);
  const [caught, setCaught] = useState(0);
  const [pops, setPops] = useState<Pop[]>([]);
  const popsRef = useRef<Pop[]>([]);
  const caughtRef = useRef(0);
  const mistakes = useRef(0);
  const nextKey = useRef(1);
  const bag = useRef<{ hits: string[]; misses: string[] }>({ hits: [], misses: [] });
  const finished = useRef(false);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const draw = (hit: boolean) => {
    const key = hit ? "hits" : "misses";
    if (bag.current[key].length === 0) bag.current[key] = shuffle([...pools[key]]);
    return bag.current[key].pop() ?? pools.hits[0];
  };

  // Game loop: pop pictures up and let them hide again.
  useEffect(() => {
    if (!started || !sound) return;
    let spawnAt = performance.now() + 500;
    const upMs = 1900 / speed;
    const everyMs = 820 / speed;
    const id = window.setInterval(() => {
      if (finished.current) return;
      const now = performance.now();
      let list = popsRef.current.filter((p) => (p.state === "up" ? p.until > now : p.until + 450 > now));
      if (now >= spawnAt && list.filter((p) => p.state === "up").length < 3) {
        const busy = new Set(list.map((p) => p.hole));
        const free = Array.from({ length: HOLES }, (_, i) => i).filter((i) => !busy.has(i));
        if (free.length) {
          // A fair mix: a little more than half are the sound.
          const hit = Math.random() < 0.55;
          list = [...list, { key: nextKey.current++, hole: free[Math.floor(Math.random() * free.length)], id: draw(hit), hit, until: now + upMs * (0.85 + Math.random() * 0.3), state: "up" }];
        }
        spawnAt = now + everyMs * (0.75 + Math.random() * 0.5);
      }
      popsRef.current = list;
      setPops(list);
    }, 60);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, sound, speed]);

  if (!sound) return null;

  const tap = (pop: Pop) => {
    if (pop.state !== "up" || finished.current) return;
    sounds.say(`word.${pop.id}`, lang);
    const now = performance.now();
    popsRef.current = popsRef.current.map((p) => (p.key === pop.key ? { ...p, state: pop.hit ? "caught" : "wrong", until: now } : p));
    setPops(popsRef.current);
    if (!pop.hit) {
      sounds.play("soft");
      mistakes.current += 1;
      return;
    }
    sounds.play("success");
    caughtRef.current += 1;
    setCaught(caughtRef.current);
    if (caughtRef.current === Math.ceil(goal / 3)) onComplete(1, { silent: true });
    if (caughtRef.current === Math.ceil((2 * goal) / 3)) onComplete(2, { silent: true });
    if (caughtRef.current >= goal) {
      finished.current = true;
      sounds.play("sparkle");
      later(() => onComplete(mistakes.current <= 2 ? 3 : mistakes.current <= 5 ? 2 : 1), 1000);
    }
  };

  return (
    <GameShell mission={mission} current={Math.min(goal, caught + 1)} total={goal} onBack={onBack} introKey="ins.catch">
      <div className="bb-catch" style={{ "--accent": sound.color } as React.CSSProperties}>
        <button type="button" className="bb-hunt-head bb-catch-head" onClick={() => { sounds.play("tap"); sounds.say(`snd.${lang}.${sound.id}`, lang); }}>
          <span className="bb-say-sound">{sound.label}</span>
          <span className="bb-hunt-cue"><Picto token={CUE_PICTURE[sound.cue] ?? sound.cue} /></span>
          <span className="bb-hunt-copy">
            <b>{pools.byStart ? a.game.catchStart : a.game.catchWith} {sound.label}</b>
            <span className="bb-catch-meter"><i style={{ width: `${(caught / goal) * 100}%` }} /></span>
          </span>
        </button>

        <div className="bb-catch-field">
          {Array.from({ length: HOLES }, (_, hole) => {
            const pop = pops.find((p) => p.hole === hole);
            return (
              <div key={hole} className="bb-catch-hole">
                <span className="bb-catch-pit" aria-hidden="true" />
                {pop && (
                  <button
                    key={pop.key}
                    type="button"
                    className={`bb-catch-pop is-${pop.state}`}
                    onPointerDown={() => tap(pop)}
                    aria-label={vocabulary[pop.id]?.[lang] ?? pop.id}
                  >
                    <Picto id={pop.id} />
                  </button>
                )}
                <span className="bb-catch-lip" aria-hidden="true" />
              </div>
            );
          })}
        </div>

        {!started && (
          <div className="bb-catch-start">
            <button type="button" className="bb-next-btn" onClick={() => { sounds.play("tap"); setStarted(true); }}>
              {a.game.go}
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
};

export default QuickCatchGame;
