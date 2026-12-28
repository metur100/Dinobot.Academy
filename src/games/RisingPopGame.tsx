import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { BALLOON_COLORS, type Mission } from "../data/content";

type Variant = "balloons" | "bubbles" | "items";
interface Config { variant: Variant; items?: string[]; rounds: number; perRound: number; scenes?: string[]; }
interface Rising { uid: string; item?: string; color: string; left: number; delay: number; dur: number; tilt: number; }
interface Burst { uid: string; x: number; y: number; color: string; }

/** Everything floats upward, pops with a burst, then disappears. Nothing is left behind. */
const RisingPopGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const config = mission.config as Config;
  const [roundIndex, setRoundIndex] = useState(0);
  const [active, setActive] = useState<Rising[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [locked, setLocked] = useState(false);
  const playfieldRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const rounds = config.rounds;
  const perRound = config.perRound;
  const scenes = config.scenes ?? ["meadow", "rainbow", "space"];

  const makeItems = (index: number): Rising[] => Array.from({ length: perRound }, (_, i) => ({
    uid: `${index}-${i}`,
    item: config.variant === "items" ? config.items?.[i % (config.items?.length || 1)] ?? "star" : undefined,
    color: BALLOON_COLORS[(i + index * 2) % BALLOON_COLORS.length],
    left: 8 + ((i * 37 + index * 19) % 84),
    delay: i * 0.34,
    dur: 6.5 + ((i * 7 + index) % 3) * 0.5,
    tilt: ((i % 5) - 2) * 4,
  }));

  const startRound = (index: number) => {
    setRoundIndex(index);
    setActive(makeItems(index));
    setBursts([]);
    setLocked(false);
  };

  useEffect(() => {
    setActive(makeItems(0));
    return () => timers.current.forEach((id) => window.clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pop = (it: Rising, event: React.MouseEvent<HTMLButtonElement>) => {
    if (locked || !active.some((a) => a.uid === it.uid)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const plane = playfieldRef.current?.getBoundingClientRect();
    const pointX = (event.clientX || rect.left + rect.width / 2) - (plane?.left ?? 0);
    const pointY = (event.clientY || rect.top + rect.height / 2) - (plane?.top ?? 0);
    const x = plane ? Math.max(4, Math.min(96, (pointX / plane.width) * 100)) : it.left;
    const y = plane ? Math.max(4, Math.min(96, (pointY / plane.height) * 100)) : 50;
    const burst: Burst = { uid: `${it.uid}-burst-${Date.now()}`, x, y, color: it.color };
    sounds.play("pop");
    sounds.play("sparkle");
    setBursts((prev) => [...prev.slice(-5), burst]);
    later(() => setBursts((prev) => prev.filter((b) => b.uid !== burst.uid)), 550);
    const nextActive = active.filter((a) => a.uid !== it.uid);
    setActive(nextActive);
    if (nextActive.length === 0) {
      setLocked(true);
      sounds.play("success");
      const nextIndex = roundIndex + 1;
      if (nextIndex >= rounds) { later(() => onComplete(3), 700); return; }
      const third = Math.ceil(rounds / 3);
      const twoThird = Math.ceil((2 * rounds) / 3);
      if (nextIndex === third) onComplete(1, { silent: true });
      if (nextIndex === twoThird) onComplete(2, { silent: true });
      later(() => startRound(nextIndex), 780);
    }
  };

  const scene = scenes[roundIndex % scenes.length];
  const popped = perRound - active.length;
  return (
    <GameShell mission={mission} current={Math.min(roundIndex * perRound + popped + 1, rounds * perRound)} total={rounds * perRound} onBack={onBack}>
      <div ref={playfieldRef} className={`pop-playfield pop-playfield--${scene}`}>
        <div className="pop-sky" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div className="pop-hud pop-hud--labels" aria-hidden="true">
          {Array.from({ length: rounds }, (_, i) => <i key={i} className={i === roundIndex ? "is-on" : ""} />)}
        </div>
        {active.map((it) => (
          <button
            key={it.uid}
            type="button"
            className={`pop-item pop-item--${config.variant}`}
            style={{ "--left": `${it.left}%`, "--delay": `${it.delay}s`, "--dur": `${it.dur}s`, "--color": it.color, "--tilt": `${it.tilt}deg` } as React.CSSProperties}
            onClick={(e) => pop(it, e)}
            aria-label={it.item ? it.item : config.variant === "balloons" ? "balloon" : "bubble"}
          >
            {config.variant === "balloons" ? (
              <span className="pop-balloon"><i /><b /></span>
            ) : config.variant === "bubbles" ? (
              <span className="pop-bubble"><i /><b /></span>
            ) : (
              <span className="pop-picto"><Picto id={it.item} /></span>
            )}
          </button>
        ))}
        {bursts.map((b) => (
          <span key={b.uid} className="pop-burst" style={{ left: `${b.x}%`, top: `${b.y}%`, "--color": b.color } as React.CSSProperties} aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ "--a": `${i * 36}deg`, "--d": `${40 + (i % 3) * 16}px` } as React.CSSProperties} />)}
          </span>
        ))}
        <div className="pop-progress" aria-hidden="true">
          {Array.from({ length: perRound }, (_, i) => <b key={i} className={i < popped ? "is-on" : ""} />)}
        </div>
      </div>
    </GameShell>
  );
};

export default RisingPopGame;
