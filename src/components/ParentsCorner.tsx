import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { findMission, type Mission } from "../data/content";
import { soundMissionId } from "../data/catalog";
import { CUE_PICTURE, SPEECH_SOUNDS } from "../data/speech";
import { lastWeek, liveStreak, soundMastery, type Progress } from "../data/progress";
import Picto from "./Picto";
import PlayIcon from "./PlayIcon";

const WEEKDAY: Record<string, string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  de: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"],
  bs: ["Ned", "Pon", "Uto", "Sri", "Čet", "Pet", "Sub"],
};

/** Hold-to-open gate: easy for a grown-up, not something a toddler does by accident. */
const Gate: React.FC<{ onOpen: () => void }> = ({ onOpen }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const [held, setHeld] = useState(0);
  const timer = useRef<number | null>(null);
  const stop = () => { if (timer.current) window.clearInterval(timer.current); timer.current = null; setHeld(0); };
  const start = () => {
    stop();
    const t0 = Date.now();
    timer.current = window.setInterval(() => {
      const r = Math.min(1, (Date.now() - t0) / 3000);
      setHeld(r);
      if (r >= 1) { stop(); sounds.play("success"); onOpen(); }
    }, 50);
  };
  useEffect(() => stop, []);
  return (
    <main className="bb-screen bb-gate">
      <span className="bb-gate-icon"><Picto token="f:locked" /></span>
      <h1>{a.parents.gate}</h1>
      <button
        type="button"
        className="bb-gate-btn"
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        style={{ "--held": held } as React.CSSProperties}
      >
        <span className="bb-gate-ring" aria-hidden="true" />
        <PlayIcon name="check-mark-button" />
      </button>
      <p>{a.parents.gateHint}</p>
    </main>
  );
};

const ParentsCorner: React.FC<{ progress: Progress; onReset: () => void; onOpenSettings: () => void; onSelect: (m: Mission) => void }> = ({ progress, onReset, onOpenSettings, onSelect }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  if (!open) return <Gate onOpen={() => setOpen(true)} />;

  const finished = Object.values(progress.plays).reduce((s, n) => s + n, 0);
  const soundRows = SPEECH_SOUNDS[lang].map((s) => ({ s, m: soundMastery(progress, lang, s.id) }));
  const suggestion = [...soundRows].sort((x, y) => x.m - y.m)[0];
  const suggestMission = suggestion && findMission(soundMissionId(lang, suggestion.s.id, suggestion.m === 0 ? "say" : suggestion.m < 4 ? "hunt" : "spot"));

  return (
    <main className="bb-screen bb-parents">
      <header className="bb-screen-head">
        <h1>{a.parents.title}</h1>
        <button type="button" className="icon-button" onClick={() => { sounds.play("tap"); onOpenSettings(); }} aria-label="Settings"><PlayIcon name="gear" /></button>
      </header>
      <div className="bb-parents-scroll">
        <section className="bb-panel">
          <h2>{a.parents.week}</h2>
          <div className="bb-week bb-week--wide">
            {lastWeek(progress).map((d) => <span key={d.key} className={d.played ? "is-on" : ""}>{WEEKDAY[lang][d.weekday]}</span>)}
          </div>
          <div className="bb-kpis">
            <div><b>{liveStreak(progress)}</b><small>{a.parents.streak}</small></div>
            <div><b>{progress.bestStreak}</b><small>{a.parents.best}</small></div>
            <div><b>{progress.wordsSaid}</b><small>{a.parents.words}</small></div>
            <div><b>{finished}</b><small>{a.parents.games}</small></div>
          </div>
        </section>

        <section className="bb-panel">
          <h2>{a.parents.soundsTitle}</h2>
          <p className="bb-muted">{a.parents.soundsHint}</p>
          <ul className="bb-sound-rows">
            {soundRows.map(({ s, m }) => (
              <li key={s.id} style={{ "--accent": s.color } as React.CSSProperties}>
                <span className="bb-sound-chip">{s.label}</span>
                <span className="bb-sound-row-cue"><Picto token={CUE_PICTURE[s.cue] ?? s.cue} /></span>
                <span className="bb-sound-row-bar"><i style={{ width: `${(m / 9) * 100}%` }} /></span>
                <b>{m}/9</b>
              </li>
            ))}
          </ul>
          {suggestMission && (
            <button type="button" className="btn btn-primary bb-suggest" onClick={() => { sounds.play("tap"); onSelect(suggestMission); }}>
              <PlayIcon name="play-button" /> {a.parents.suggest}: {suggestMission.title[lang]}
            </button>
          )}
        </section>

        <section className="bb-panel">
          <h2>{a.parents.tipsTitle}</h2>
          <ul className="bb-tips">{a.parents.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
          <p className="bb-disclaimer">{a.parents.disclaimer}</p>
        </section>

        <section className="bb-panel bb-panel--quiet">
          {!confirm ? (
            <button type="button" className="btn btn-soft" onClick={() => setConfirm(true)}>{a.parents.reset}</button>
          ) : (
            <div className="bb-confirm">
              <p>{a.parents.resetConfirm}</p>
              <button type="button" className="btn btn-soft" onClick={() => setConfirm(false)}>{a.parents.no}</button>
              <button type="button" className="btn btn-primary" onClick={() => { onReset(); setConfirm(false); }}>{a.parents.yes}</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default ParentsCorner;
