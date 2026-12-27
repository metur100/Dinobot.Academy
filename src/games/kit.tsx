/**
 * Small shared pieces for the mini games: timers that clean up, hearts, the
 * start and "try again" overlays, and a tiny localized-text helper.
 */
import React, { useCallback, useEffect, useRef } from "react";
import { sounds } from "../audio/sound";
import { BeeMascot } from "../components/art/Bee";
import Icon from "../components/Icon";
import { IconStar } from "../components/Icons";
import { APP_TEXT } from "../data/appText";
import type { Lang } from "../data/i18n";
import { MISSIONS, type Mission } from "../data/content";

export type Tx = { en: string; de: string; bs: string };
export const tx = (en: string, de: string, bs: string): Tx => ({ en, de, bs });

export const missionById = (id: string): Mission => MISSIONS.find((m) => m.id === id)!;

export const rand = (min: number, max: number) => min + Math.random() * (max - min);
export const pickOne = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** setTimeout that is cleared when the game unmounts. */
export function useLater() {
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
}

/** requestAnimationFrame loop with the time step in seconds (capped so a stall never teleports things). */
export function useFrame(run: boolean, step: (dt: number, now: number) => void) {
  const ref = useRef(step);
  ref.current = step;
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ref.current(dt, now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
}

export const Hearts: React.FC<{ left: number; total?: number }> = ({ left, total = 3 }) => (
  <span className="hop-hearts" aria-label={`${left} / ${total}`}>
    {Array.from({ length: total }, (_, i) => (
      <span key={i} className={`hop-heart${i < left ? "" : " is-lost"}`}><Icon name="heart" /></span>
    ))}
  </span>
);

/** Big friendly start button over the playfield, with an optional legend. */
export const StartOverlay: React.FC<{ lang: Lang; tip?: string; legend?: React.ReactNode; onStart: () => void }> = ({ lang, tip, legend, onStart }) => (
  <div className="kit-start">
    {legend && <div className="kit-legend" aria-hidden="true">{legend}</div>}
    {tip && <p className="kit-tip">{tip}</p>}
    <button type="button" className="bb-next-btn" onClick={() => { sounds.play("tap"); onStart(); }}>
      {APP_TEXT[lang].game.go}
    </button>
  </div>
);

export const OverOverlay: React.FC<{ lang: Lang; text: string; score?: number; onRetry: () => void }> = ({ lang, text, score, onRetry }) => (
  <div className="hop-over" role="dialog" aria-live="assertive">
    <BeeMascot className="hop-over-bee" mood="sleep" />
    <p>{text}</p>
    {score != null && <span className="hop-over-score"><IconStar size={26} /> {score}</span>}
    <button type="button" className="bb-next-btn hop-retry" onClick={() => { sounds.play("tap"); onRetry(); }}>
      <Icon name="replay" /> {APP_TEXT[lang].game.tryAgain}
    </button>
  </div>
);

/** Stars from a mistake count: few mistakes, more stars. */
export const starsFor = (mistakes: number, ok = 2, fine = 5) => (mistakes <= ok ? 3 : mistakes <= fine ? 2 : 1);
