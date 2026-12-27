import React, { useCallback, useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import { micSupported, startMic, type MicSession } from "../audio/mic";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import Icon from "../components/Icon";
import { BeeMascot } from "../components/art/Bee";
import { MISSIONS } from "../data/content";
import { APP_TEXT } from "../data/appText";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "beeFlight")!;
const FLIGHTS = 3;
const FLIGHT_SECONDS = 22;
const BEE_X = 0.24;
const FLOWERS = ["flower", "rose", "honey", "cherries", "strawberry"];

interface Flower { id: number; x: number; y: number; pic: string; got: boolean }

/**
 * Sing & fly: a long voiced sound (aaaa, mmmm, ooo) lifts Bibi, silence lets her
 * glide down. Trains steady voice and breath, the base of clear speech.
 * Without a microphone the big button does the same job.
 */
const BeeFlightGame: React.FC<GameProps & { level?: number }> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const [flight, setFlight] = useState(0);
  const [running, setRunning] = useState(false);
  const [between, setBetween] = useState(false);
  const [beeY, setBeeY] = useState(0.7);
  const [voice, setVoice] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [got, setGot] = useState(0);
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [mic, setMic] = useState<MicSession | null>(null);
  const [usingMic, setUsingMic] = useState(false);

  const holding = useRef(false);
  const yRef = useRef(0.7);
  const vRef = useRef(0);
  const flowersRef = useRef<Flower[]>([]);
  const gotRef = useRef(0);
  const totalRef = useRef(0);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  useEffect(() => () => { void mic?.stop(); }, [mic]);

  const begin = useCallback(async (index: number) => {
    sounds.play("tap");
    flowersRef.current = [];
    gotRef.current = 0;
    totalRef.current = 0;
    yRef.current = 0.7;
    vRef.current = 0;
    setFlowers([]);
    setGot(0);
    setElapsed(0);
    setBeeY(0.7);
    setFlight(index);
    setBetween(false);
    if (!mic && micSupported()) {
      const s = await startMic({ record: false });
      if (s) { setMic(s); setUsingMic(true); }
    }
    setRunning(true);
  }, [mic]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let spawnIn = 0.6;
    const scroll = 0.16 + flight * 0.02 + (level - 1) * 0.012;
    // Higher flights and levels put more flowers up high: a longer, stronger sound.
    const highShare = 0.35 + flight * 0.12 + (level - 1) * 0.05;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      const lvl = mic ? mic.level() : 0;
      const sing = Math.max(holding.current ? 0.8 : 0, lvl > 0.12 ? Math.min(1, (lvl - 0.12) * 2.2) : 0);
      setVoice(sing);
      // Lift while singing, glide down gently when quiet.
      vRef.current += (sing > 0 ? -1.25 * (0.6 + sing * 0.6) : 0.55) * dt;
      vRef.current = Math.max(-0.42, Math.min(0.3, vRef.current));
      yRef.current = Math.max(0.1, Math.min(0.86, yRef.current + vRef.current * dt));
      if (yRef.current >= 0.86 || yRef.current <= 0.1) vRef.current *= 0.4;
      setBeeY(yRef.current);

      spawnIn -= dt;
      if (spawnIn <= 0 && t < FLIGHT_SECONDS - 3) {
        const high = Math.random() < highShare;
        flowersRef.current.push({ id: nextId.current++, x: 1.08, y: high ? 0.14 + Math.random() * 0.26 : 0.45 + Math.random() * 0.36, pic: FLOWERS[Math.floor(Math.random() * FLOWERS.length)], got: false });
        totalRef.current += 1;
        spawnIn = 1.25 + Math.random() * 0.9;
      }
      for (const f of flowersRef.current) {
        f.x -= scroll * dt;
        if (!f.got && Math.abs(f.x - BEE_X) < 0.06 && Math.abs(f.y - yRef.current) < 0.1) {
          f.got = true;
          gotRef.current += 1;
          setGot(gotRef.current);
          sounds.play("star");
        }
      }
      flowersRef.current = flowersRef.current.filter((f) => f.x > -0.1);
      setFlowers(flowersRef.current.map((f) => ({ ...f })));
      setElapsed(Math.min(FLIGHT_SECONDS, t));

      if (t >= FLIGHT_SECONDS) {
        setRunning(false);
        setVoice(0);
        sounds.play("whoosh");
        const share = totalRef.current ? gotRef.current / totalRef.current : 1;
        const stars = share >= 0.6 ? 3 : share >= 0.3 ? 2 : 1;
        if (flight >= FLIGHTS - 1) later(() => onComplete(stars, { practice: { blows: FLIGHTS } }), 700);
        else {
          onComplete(Math.min(stars, flight + 1), { silent: true });
          later(() => setBetween(true), 600);
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, flight, mic, level]);

  const press = (down: boolean) => { holding.current = down; };
  const started = running || between || elapsed > 0;

  return (
    <GameShell mission={mission} current={flight + 1} total={FLIGHTS} onBack={onBack} introKey="ins.fly">
      <div className={`bb-fly bb-fly--${flight}`}>
        <div className="bb-fly-sky" aria-hidden="true">
          <span className="bb-fly-cloud bb-fly-cloud--a" />
          <span className="bb-fly-cloud bb-fly-cloud--b" />
          <span className="bb-fly-hills" />
        </div>
        <div className="bb-fly-hud">
          <span className="hop-score-pill"><Picto id="flower" className="bb-fly-hud-pic" /> {got}</span>
          <span className="bb-fly-time"><i style={{ width: `${(elapsed / FLIGHT_SECONDS) * 100}%` }} /></span>
        </div>
        {flowers.map((f) => (
          <span key={f.id} className={`bb-fly-flower${f.got ? " is-got" : ""}`} style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%` }}>
            <Picto id={f.pic} />
          </span>
        ))}
        <div className={`bb-fly-bee${voice > 0 ? " is-up" : ""}`} style={{ left: `${BEE_X * 100}%`, top: `${beeY * 100}%` }}>
          <BeeMascot mood={voice > 0 ? "talk" : "happy"} />
        </div>
        <div className="bb-fly-voice" aria-hidden="true">
          <span className="bb-fly-voice-bar"><i style={{ height: `${Math.round(voice * 100)}%` }} /></span>
          <Icon name="mic" />
        </div>

        {running && (
          <button
            type="button"
            className={`bb-fly-hold${voice > 0 ? " is-on" : ""}`}
            onPointerDown={() => press(true)}
            onPointerUp={() => press(false)}
            onPointerLeave={() => press(false)}
            onPointerCancel={() => press(false)}
          >
            {usingMic ? a.game.flyListen : a.game.flyHold}
          </button>
        )}

        {!started && (
          <div className="bb-fly-intro">
            <BeeMascot className="bb-fly-intro-bee" mood="talk" />
            <p>{a.game.flyTip}</p>
            <button type="button" className="bb-next-btn" onClick={() => void begin(0)}>{a.game.go}</button>
          </div>
        )}
        {between && (
          <div className="bb-fly-intro">
            <p className="bb-fly-got"><Picto id="flower" className="bb-fly-hud-pic" /> {got}</p>
            <button type="button" className="bb-next-btn" onClick={() => void begin(flight + 1)}>
              {a.game.next} <Icon name="next" />
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
};

export default BeeFlightGame;
