import React, { useCallback, useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import { startMic, micSupported, type MicSession } from "../audio/mic";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import PlayIcon from "../components/PlayIcon";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";

type Scene = "candles" | "boat" | "feather" | "bubbles";

/** Seconds of steady blowing a scene needs. Long, gentle breaths are the goal. */
const NEED: Record<Scene, number> = { candles: 1, boat: 3.2, feather: 3, bubbles: 2.8 };

/**
 * Breath control: blow into the microphone (or press and hold) to blow out
 * candles, sail a boat, lift a feather or make bubbles.
 */
const BlowGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const scenes = (mission.config as { scenes: Scene[] }).scenes;
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [mic, setMic] = useState<MicSession | null>(null);
  const [power, setPower] = useState(0); // 0..1 progress of this scene
  const [strength, setStrength] = useState(0); // live blow strength
  const [won, setWon] = useState(false);
  const holding = useRef(false);
  const raf = useRef(0);
  const progressRef = useRef(0);
  const blowsRef = useRef(0);
  const blowingRef = useRef(false);
  const scene = scenes[index];
  const candles = scene === "candles" ? 3 + index : 0;
  const need = scene === "candles" ? NEED.candles * candles : NEED[scene];

  const begin = useCallback(async () => {
    sounds.play("tap");
    setStarted(true);
    if (micSupported()) {
      const s = await startMic({ record: false });
      if (s) setMic(s);
    }
  }, []);

  useEffect(() => () => { cancelAnimationFrame(raf.current); void mic?.stop(); }, [mic]);

  // Main loop: blowing pushes progress; the feather drifts down when you stop.
  useEffect(() => {
    if (!started || won) return;
    let last = performance.now();
    const loop = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const micLvl = mic ? mic.level() : 0;
      const s = Math.max(holding.current ? 0.75 : 0, micLvl > 0.2 ? Math.min(1, micLvl * 1.4) : 0);
      setStrength(s);
      if (s > 0 && !blowingRef.current) { blowingRef.current = true; blowsRef.current += 1; }
      if (s === 0) blowingRef.current = false;
      let p = progressRef.current;
      if (s > 0) p += (dt * (0.55 + s * 0.6)) / need;
      else if (scene === "feather") p = Math.max(0, p - dt * 0.12);
      p = Math.min(1, p);
      if (Math.floor(p * 12) > Math.floor(progressRef.current * 12) && s > 0) sounds.play(scene === "bubbles" ? "pop" : "whoosh");
      progressRef.current = p;
      setPower(p);
      if (p >= 1) {
        setWon(true);
        setStrength(0);
        sounds.play("success");
        sounds.play("sparkle");
        return;
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [started, won, mic, scene, need]);

  const next = () => {
    sounds.play("tap");
    const n = index + 1;
    if (n >= scenes.length) { onComplete(3, { practice: { blows: Math.max(scenes.length, blowsRef.current) } }); return; }
    progressRef.current = 0;
    setPower(0);
    setWon(false);
    setIndex(n);
  };

  const hold = (on: boolean) => { holding.current = on; };
  const out = scene === "candles" ? Math.floor(power * candles + 0.0001) : 0;

  return (
    <GameShell mission={mission} current={index + 1} total={scenes.length} onBack={onBack} introKey="ins.blow">
      <div className={`bb-blow bb-blow--${scene}${strength > 0 ? " is-blowing" : ""}${won ? " is-won" : ""}`} style={{ "--p": power, "--s": strength } as React.CSSProperties}>
        <div className="bb-blow-scene">
          {scene === "candles" && (
            <div className="bb-cake">
              <div className="bb-candles">
                {Array.from({ length: candles }, (_, i) => (
                  <span key={i} className={`bb-candle${i < out ? " is-out" : ""}`} style={{ "--c": i } as React.CSSProperties}>
                    <i className="bb-flame" /><i className="bb-smoke" />
                  </span>
                ))}
              </div>
              <span className="bb-cake-art"><Picto id="cake" /></span>
            </div>
          )}
          {scene === "boat" && (
            <div className="bb-pond">
              <span className="bb-pond-flag"><Picto token="f:party-popper" /></span>
              <span className="bb-pond-boat"><Picto id="boat" /></span>
              <span className="bb-pond-waves" />
            </div>
          )}
          {scene === "feather" && (
            <div className="bb-sky">
              <span className="bb-sky-cloud"><Picto id="cloud" /></span>
              <span className="bb-sky-feather"><Picto id="feather" /></span>
            </div>
          )}
          {scene === "bubbles" && (
            <div className="bb-bubbles">
              {Array.from({ length: 14 }, (_, i) => (
                <span key={i} className={`bb-bubble${power * 14 > i ? " is-on" : ""}`} style={{ left: `${8 + ((i * 37) % 76)}%`, bottom: `${6 + ((i * 23) % 68)}%`, width: `${44 + ((i * 7) % 4) * 12}px` }}><Picto id="bubble" /></span>
              ))}
            </div>
          )}
          <span className="bb-blow-wind" aria-hidden="true"><Picto id="wind" /></span>
        </div>

        <div className="bb-blow-meter" aria-hidden="true"><i /></div>

        <div className="bb-blow-foot">
          {!started ? (
            <button type="button" className="bb-round-btn bb-round-btn--go bb-round-btn--wide" onClick={begin} autoFocus>
              <PlayIcon name="play-button" /><span>{a.game.blowLabel}</span>
            </button>
          ) : won ? (
            <button type="button" className="bb-round-btn bb-round-btn--go bb-round-btn--wide" onClick={next} autoFocus>
              <PlayIcon name="right-arrow" /><span>{a.game.next}</span>
            </button>
          ) : (
            <>
              {mic && <span className="bb-blow-hint"><Picto token="f:face-exhaling" /> {a.game.blowMic}</span>}
              <button
                type="button"
                className={`bb-hold${holding.current ? " is-down" : ""}`}
                onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); hold(true); }}
                onPointerUp={() => hold(false)}
                onPointerCancel={() => hold(false)}
                onContextMenu={(e) => e.preventDefault()}
              >
                <Picto id="wind" /> <span>{a.game.holdBlow}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </GameShell>
  );
};

export default BlowGame;
