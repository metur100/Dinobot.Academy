import React, { useEffect, useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import { GROUP_META, GROUP_ORDER, missionsFor, type GroupId, type Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { SPEECH_SOUNDS, CUE_PICTURE, alphabet, type SpeechSound } from "../data/speech";
import { SOUND_ACTS, SOUND_ACT_META, soundMissionId } from "../data/catalog";
import {
  dailyClaimed, dailyDoneIds, dailyPlan, levelInfo, liveStreak, soundMastery, type Progress,
  gameLevel,
} from "../data/progress";
import TopBar from "./TopBar";
import StarRating from "./StarRating";
import { MissionArt } from "./art";
import Picto from "./Picto";
import PlayIcon from "./PlayIcon";
import { BeeMascot } from "./art/Bee";

type Bridge = { postMessage: (msg: string) => void };
const nativeBridge = () => (window as unknown as { ReactNativeWebView?: Bridge }).ReactNativeWebView;

interface Props {
  progress: Progress;
  onSelect: (m: Mission) => void;
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  category: GroupId | null;
  onCategoryChange: (category: GroupId | null) => void;
  soundId: string | null;
  onSoundChange: (id: string | null) => void;
  onOpenGift: () => void;
}

const HomeScreen: React.FC<Props> = ({
  progress, onSelect, soundOn, onToggleSound, onOpenSettings, category, onCategoryChange, soundId, onSoundChange, onOpenGift,
}) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const missions = useMemo(() => missionsFor(lang), [lang]);
  const streak = liveStreak(progress);
  const [askExit, setAskExit] = useState(false);

  useEffect(() => {
    const onHomeBack = () => {
      if (soundId) onSoundChange(null);
      else if (category) onCategoryChange(null);
      else if (askExit) setAskExit(false);
      else if (nativeBridge()) setAskExit(true);
    };
    window.addEventListener("tala-home-back", onHomeBack);
    return () => window.removeEventListener("tala-home-back", onHomeBack);
  }, [category, onCategoryChange, soundId, onSoundChange, askExit]);

  const open = (m: Mission) => { sounds.play("tap"); onSelect(m); };
  const starsIn = (list: Mission[]) => list.reduce((s, m) => s + (progress.stars[m.id] ?? 0), 0);

  return (
    <div className="bb-home">
      <TopBar soundOn={soundOn} onToggleSound={onToggleSound} onOpenSettings={onOpenSettings} streak={streak} />
      {!category && <Hub progress={progress} missions={missions} onOpen={open} onWorld={(g) => { sounds.play("tap"); onCategoryChange(g); }} onOpenGift={onOpenGift} starsIn={starsIn} />}
      {category === "sounds" && !soundId && (
        <SoundGrid progress={progress} onBack={() => { sounds.play("tap"); onCategoryChange(null); }} onPick={(id) => { sounds.play("tap"); onSoundChange(id); }} />
      )}
      {category === "sounds" && soundId && (
        <SoundPage progress={progress} soundId={soundId} missions={missions} onOpen={open} onBack={() => { sounds.play("tap"); onSoundChange(null); }} />
      )}
      {category && category !== "sounds" && (
        <section className="bb-world" style={{ "--accent": GROUP_META[category].color, "--tint": GROUP_META[category].tint } as React.CSSProperties}>
          <header className="bb-section-head">
            <button type="button" className="bb-back" onClick={() => { sounds.play("tap"); onCategoryChange(null); }} aria-label={a.home.back}>
              <PlayIcon name="left-arrow" />
            </button>
            <span className="bb-section-icon"><Picto token={GROUP_META[category].icon} /></span>
            <div className="bb-section-copy">
              <h1>{GROUP_META[category].title[lang]}</h1>
              <p>{GROUP_META[category].blurb[lang]}</p>
            </div>
          </header>
          <div className="bb-card-grid">
            {missions.filter((m) => m.group === category).map((m, i) => (
              <GameCard key={m.id} mission={m} stars={progress.stars[m.id] ?? 0} onOpen={open} index={i} level={gameLevel(progress, m.id)} />
            ))}
          </div>
        </section>
      )}
      {askExit && (
        <div className="exit-modal bb-exit" role="dialog" aria-modal="true" aria-labelledby="bb-exit-title">
          <div className="exit-card">
            <BeeMascot className="bb-exit-bee" mood="sleep" />
            <h2 id="bb-exit-title">{a.home.exitTitle}</h2>
            <p>{a.home.exitText}</p>
            <div className="exit-actions">
              <button type="button" className="btn btn-large bb-exit-stay" onClick={() => { sounds.play("tap"); setAskExit(false); }} autoFocus>
                {a.home.exitStay}
              </button>
              <button type="button" className="btn btn-large bb-exit-go" onClick={() => { setAskExit(false); nativeBridge()?.postMessage("exit-app"); }}>
                {a.home.exitGo}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------ Hub ------------------------------------ */

const Hub: React.FC<{
  progress: Progress; missions: Mission[]; onOpen: (m: Mission) => void; onWorld: (g: GroupId) => void; onOpenGift: () => void; starsIn: (l: Mission[]) => number;
}> = ({ progress, missions, onOpen, onWorld, onOpenGift, starsIn }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const plan = dailyPlan(lang);
  const done = dailyDoneIds(progress);
  const allDone = plan.every((m) => done.includes(m.id));
  const claimed = dailyClaimed(progress);
  const lvl = levelInfo(progress.xp);

  return (
    <main className="bb-hub">
      <section className="bb-daily" aria-label={a.home.today}>
        <div className="bb-daily-head">
          <div>
            <h1>{claimed ? a.home.todayDone : a.home.today}</h1>
            <p>{a.home.hello}</p>
          </div>
          <div className="bb-level" aria-label={`${a.home.level} ${lvl.level}`}>
            <span className="bb-level-badge">{lvl.level}</span>
            <span className="bb-level-bar"><i style={{ width: `${Math.round(lvl.ratio * 100)}%` }} /></span>
          </div>
        </div>
        <ol className="bb-path">
          {plan.map((m, i) => {
            const isDone = done.includes(m.id);
            const isNext = !isDone && plan.findIndex((x) => !done.includes(x.id)) === i;
            return (
              <li key={m.id} className={`bb-step${isDone ? " is-done" : ""}${isNext ? " is-next" : ""}`}>
                <button type="button" onClick={() => onOpen(m)} aria-label={`${i + 1}. ${m.title[lang]}`} style={{ "--accent": m.color } as React.CSSProperties}>
                  <span className="bb-step-art">{m.engine ? <Picto id={m.icon} /> : <MissionArt game={m.id} fallback={m.icon} />}</span>
                  {isDone && <span className="bb-step-check"><PlayIcon name="check-mark-button" /></span>}
                </button>
                <span className="bb-step-label">{m.title[lang]}</span>
              </li>
            );
          })}
          <li className={`bb-step bb-step--gift${allDone && !claimed ? " is-ready" : ""}${claimed ? " is-done" : ""}`}>
            <button type="button" onClick={allDone && !claimed ? onOpenGift : undefined} disabled={!allDone || claimed} aria-label={allDone ? a.home.openGift : a.home.giftLocked}>
              <span className="bb-step-art"><Picto token="i:gift" /></span>
              {claimed && <span className="bb-step-check"><PlayIcon name="check-mark-button" /></span>}
            </button>
            <span className="bb-step-label">{allDone && !claimed ? a.home.openGift : `${done.filter((id) => plan.some((m) => m.id === id)).length}/${plan.length}`}</span>
          </li>
        </ol>
      </section>

      <div className="bb-worlds">
        {GROUP_ORDER.map((g, i) => {
          const meta = GROUP_META[g];
          const list = missions.filter((m) => m.group === g);
          const max = list.length * 3;
          const got = starsIn(list);
          return (
            <button
              key={g}
              type="button"
              className={`bb-world-tile bb-world-tile--${g}`}
              style={{ "--accent": meta.color, "--tint": meta.tint, "--i": i } as React.CSSProperties}
              onClick={() => onWorld(g)}
            >
              <span className="bb-world-art" aria-hidden="true">
                <span className="bb-world-main"><Picto token={meta.art[0]} /></span>
                <span className="bb-world-side bb-world-side--a"><Picto token={meta.art[1]} /></span>
                <span className="bb-world-side bb-world-side--b"><Picto token={meta.art[2]} /></span>
              </span>
              <span className="bb-world-copy">
                <strong>{meta.title[lang]}</strong>
                <small>{meta.blurb[lang]}</small>
              </span>
              <span className="bb-world-meter" aria-label={`${got}/${max}`}>
                <i style={{ width: `${max ? Math.max(4, (got / max) * 100) : 0}%` }} />
              </span>
            </button>
          );
        })}
      </div>
    </main>
  );
};

/* --------------------------------- Game card -------------------------------- */

export const GameCard: React.FC<{ mission: Mission; stars: number; onOpen: (m: Mission) => void; index?: number; label?: string; level?: number }> = ({ mission, stars, onOpen, index = 0, label, level = 1 }) => {
  const { lang } = useLang();
  return (
    <button
      type="button"
      className="bb-card"
      style={{ "--accent": mission.color, "--tint": mission.tint, "--i": index } as React.CSSProperties}
      onClick={() => onOpen(mission)}
      aria-label={`${label ?? mission.title[lang]}. ${stars} / 3`}
    >
      <span className="bb-card-art">
        {mission.engine ? <Picto id={mission.icon} /> : <MissionArt game={mission.id} fallback={mission.icon} />}
        {level > 1 && <span className="bb-card-level" aria-label={`Level ${level}`}>{level}</span>}
      </span>
      <span className="bb-card-copy">
        <strong>{label ?? mission.title[lang]}</strong>
        <small>{mission.skill[lang]}</small>
        <StarRating stars={stars} size={18} label={`${stars} / 3`} />
      </span>
    </button>
  );
};

/* -------------------------------- Sound studio ------------------------------- */

const SoundGrid: React.FC<{ progress: Progress; onBack: () => void; onPick: (id: string) => void }> = ({ progress, onBack, onPick }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const meta = GROUP_META.sounds;
  const tile = (s: SpeechSound, i: number, small = false) => {
    const mastery = soundMastery(progress, lang, s.id);
    return (
      <button key={s.id} type="button" className={`bb-sound-tile${small ? " bb-sound-tile--small" : ""}${mastery >= 9 ? " is-mastered" : ""}`} style={{ "--accent": s.color, "--i": i } as React.CSSProperties} onClick={() => onPick(s.id)}>
        <span className="bb-sound-letter">{s.label}</span>
        <span className="bb-sound-cue"><Picto token={CUE_PICTURE[s.cue] ?? s.cue} /></span>
        <span className="bb-sound-meter"><i style={{ width: `${(mastery / 9) * 100}%` }} /></span>
      </button>
    );
  };
  return (
    <section className="bb-world" style={{ "--accent": meta.color, "--tint": meta.tint } as React.CSSProperties}>
      <header className="bb-section-head">
        <button type="button" className="bb-back" onClick={onBack} aria-label={a.home.back}><PlayIcon name="left-arrow" /></button>
        <span className="bb-section-icon"><Picto token={meta.icon} /></span>
        <div className="bb-section-copy">
          <h1>{a.sounds.title}</h1>
          <p>{a.sounds.pick}</p>
        </div>
      </header>
      <div className="bb-sound-scroll">
      <h2 className="bb-sound-group">{a.sounds.tricky}</h2>
      <div className="bb-sound-grid">
        {SPEECH_SOUNDS[lang].filter((s) => s.core).map((s, i) => tile(s, i))}
      </div>
      <h2 className="bb-sound-group">{a.sounds.more}</h2>
      <div className="bb-sound-grid bb-sound-grid--letters">
        {alphabet(lang).filter((s) => !s.core).map((s, i) => tile(s, i, true))}
      </div>
      </div>
    </section>
  );
};

const SoundPage: React.FC<{ progress: Progress; soundId: string; missions: Mission[]; onOpen: (m: Mission) => void; onBack: () => void }> = ({ progress, soundId, missions, onOpen, onBack }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const sound = SPEECH_SOUNDS[lang].find((s) => s.id === soundId);
  if (!sound) return null;
  const mastery = soundMastery(progress, lang, sound.id);
  const hear = () => { sounds.play("tap"); sounds.say(`snd.${lang}.${sound.id}`, lang); };
  return (
    <section className="bb-world bb-sound-page" style={{ "--accent": sound.color, "--tint": "#FFF8F0" } as React.CSSProperties}>
      <header className="bb-section-head">
        <button type="button" className="bb-back" onClick={onBack} aria-label={a.sounds.title}><PlayIcon name="left-arrow" /></button>
        <div className="bb-section-copy">
          <h1>{a.sounds.title}: {sound.label}</h1>
          <p>{sound.words.length} {a.sounds.words}{mastery >= 9 ? ` · ${a.sounds.mastered}` : ""}</p>
        </div>
      </header>
      <button type="button" className="bb-sound-hero" onClick={hear} aria-label={a.sounds.hearCue}>
        <span className="bb-sound-hero-letter">{sound.label}</span>
        <span className="bb-sound-hero-cue"><Picto token={CUE_PICTURE[sound.cue] ?? sound.cue} /></span>
        <span className="bb-sound-hero-play"><PlayIcon name="speaker-high-volume" /> {a.sounds.hearCue}</span>
      </button>
      <div className="bb-word-peek" aria-hidden="true">
        {sound.words.slice(0, 6).map((w) => <span key={w}><Picto id={w} /></span>)}
      </div>
      <div className="bb-act-row">
        {SOUND_ACTS.map((act, i) => {
          const m = missions.find((x) => x.id === soundMissionId(lang, sound.id, act));
          if (!m) return null;
          return <GameCard key={act} mission={m} stars={progress.stars[m.id] ?? 0} onOpen={onOpen} index={i} label={SOUND_ACT_META[act].title[lang]} level={gameLevel(progress, m.id)} />;
        })}
      </div>
    </section>
  );
};

export default HomeScreen;
