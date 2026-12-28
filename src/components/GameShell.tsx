import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { ToucanMascot, type ToucanMood } from "./art/Toucan";
import { sounds } from "../audio/sound";
import type { Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import PlayIcon from "./PlayIcon";
import { pictoSrc } from "./Picto";

export interface GameChrome {
  onRestart: () => void;
  openSettings: () => void;
  backSignal: number;
}

export const GameChromeContext = createContext<GameChrome>({
  onRestart: () => {},
  openSettings: () => {},
  backSignal: 0,
});

interface Props {
  mission: Mission;
  current: number;
  total: number;
  onBack: () => void;
  children: React.ReactNode;
  introKey?: string;
  wide?: boolean;
}

/**
 * Tiko in the game header: blinks and looks around, talks while the voice plays,
 * cheers on a right answer and shakes his head on a miss. Tapping him repeats the instructions.
 */
const GameBuddy: React.FC<{ onTap?: () => void; label: string }> = ({ onTap, label }) => {
  const [mood, setMood] = useState<ToucanMood>("happy");
  const [fx, setFx] = useState<{ cls: string; id: number }>({ cls: "", id: 0 });
  const busyUntil = useRef(0);
  useEffect(() => {
    let n = 0;
    const react = (m: ToucanMood, cls: string, ms: number) => {
      busyUntil.current = Date.now() + ms;
      setMood(m);
      setFx({ cls, id: ++n });
    };
    const onFeedback = (e: Event) => {
      const name = (e as CustomEvent<{ name?: string }>).detail?.name;
      if (name === "success" || name === "star" || name === "finish") react("cheer", "tk-jump", 1300);
      else if (name === "soft" || name === "bump") react("think", "tk-no", 1100);
      else if (name === "pop" || name === "clap" || name === "sparkle") react("cheer", "tk-hop", 700);
    };
    const tick = window.setInterval(() => {
      if (Date.now() < busyUntil.current) return;
      setFx((f) => (f.cls ? { cls: "", id: f.id } : f));
      setMood(sounds.isSpeaking() ? "talk" : "happy");
    }, 200);
    window.addEventListener("tala:feedback", onFeedback);
    // a little hello when the game opens
    const hello = window.setTimeout(() => react("cheer", "tk-jump", 1300), 450);
    return () => { window.clearTimeout(hello); window.clearInterval(tick); window.removeEventListener("tala:feedback", onFeedback); };
  }, []);
  const face = <ToucanMascot key={fx.id} mood={mood} className={fx.cls} />;
  return onTap ? (
    <button type="button" className="game-icon-btn game-help game-buddy" onClick={onTap} aria-label={label} title={label}>{face}</button>
  ) : (
    <span className="game-icon-btn game-buddy" aria-hidden="true">{face}</span>
  );
};

/** Soft shapes drifting behind the board, and a butterfly that flutters past now and then. */
const GameDeco: React.FC = React.memo(() => {
  const fly = pictoSrc("butterfly");
  return (
    <>
    <div className="game-deco" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          className={`gd gd--${i % 4}`}
          style={{ "--x": `${(i * 37 + 6) % 94}%`, "--y": `${(i * 53 + 14) % 86}%`, "--d": `${-(i % 5) * 1.3}s`, "--t": `${5.5 + (i % 4) * 1.6}s`, "--s": `${12 + (i % 3) * 7}px` } as React.CSSProperties}
        />
      ))}
    </div>
    {fly && <span className="gd-fly" aria-hidden="true"><img src={fly} alt="" draggable={false} /></span>}
    </>
  );
});

/** Compact, icon-first frame shared by all games. It fits one display and never scrolls. */
const GameShell: React.FC<Props> = ({ mission, current, total, onBack, children, introKey }) => {
  const { t, lang } = useLang();
  const chrome = useContext(GameChromeContext);
  const title = mission.title[lang];
  const lastSignal = useRef(chrome.backSignal);
  const leave = () => {
    sounds.stopVoice();
    onBack();
  };

  useEffect(() => {
    return () => sounds.stopVoice();
  }, []);

  useEffect(() => {
    if (chrome.backSignal !== lastSignal.current) {
      lastSignal.current = chrome.backSignal;
      leave();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chrome.backSignal]);

  const replayIntro = () => {
    sounds.play("tap");
    if (introKey) sounds.say(introKey, lang);
  };

  return (
    <div
      className={`game-shell game-shell--${mission.id}`}
      style={{ "--accent": mission.color, "--tint": mission.tint } as React.CSSProperties}
    >
      <GameDeco />
      <header className="game-top">
        <button
          type="button"
          className="game-icon-btn game-home"
          onClick={() => {
            sounds.play("tap");
            leave();
          }}
          aria-label={t.topbar.home}
          title={t.common.home}
        >
          <PlayIcon name="left-arrow" />
        </button>
        <div className="game-heading">
          <h1>{title}</h1>
          <div
            className="game-progress-track"
            role="progressbar"
            aria-label={`${t.common.next} ${current} / ${total}`}
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={current}
          >
            <i style={{ width: `${Math.min(100, Math.max(4, (current / total) * 100))}%` }} />
          </div>
        </div>
        <div className="game-actions">
          <button type="button" className="game-icon-btn" onClick={() => { sounds.play("tap"); chrome.onRestart(); }} aria-label={t.common.restart} title={t.common.restart}>
            <PlayIcon name="counterclockwise-arrows-button" />
          </button>
          <GameBuddy onTap={introKey ? replayIntro : undefined} label={t.common.help} />
          <button type="button" className="game-icon-btn" onClick={() => { sounds.play("tap"); chrome.openSettings(); }} aria-label={t.common.settings} title={t.common.settings}>
            <PlayIcon name="gear" />
          </button>
        </div>
      </header>

      <main className="game-main">{children}</main>

    </div>
  );
};

export default GameShell;
