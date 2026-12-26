import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import type { Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import PlayIcon from "./PlayIcon";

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

/** Compact, icon-first frame shared by all games. It fits one display and never scrolls. */
const GameShell: React.FC<Props> = ({ mission, current, total, onBack, children, introKey }) => {
  const { t, lang } = useLang();
  const chrome = useContext(GameChromeContext);
  const title = mission.title[lang];
  const [confirmExit, setConfirmExit] = useState(false);
  const lastSignal = useRef(chrome.backSignal);

  useEffect(() => {
    return () => sounds.stopVoice();
  }, []);

  useEffect(() => {
    if (chrome.backSignal !== lastSignal.current) {
      lastSignal.current = chrome.backSignal;
      sounds.stopVoice();
      setConfirmExit(true);
    }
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
      <header className="game-top">
        <button
          type="button"
          className="game-icon-btn game-home"
          onClick={() => {
            sounds.play("tap");
            setConfirmExit(true);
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
          {introKey && (
            <button type="button" className="game-icon-btn game-help" onClick={replayIntro} aria-label={t.common.help} title={t.common.help}>
              <PlayIcon name="speaking-head" />
            </button>
          )}
          <button type="button" className="game-icon-btn" onClick={() => { sounds.play("tap"); chrome.openSettings(); }} aria-label={t.common.settings} title={t.common.settings}>
            <PlayIcon name="gear" />
          </button>
        </div>
      </header>

      <main className="game-main">{children}</main>

      {confirmExit && (
        <div className="exit-modal" role="dialog" aria-modal="true" aria-labelledby="exit-title">
          <div className="exit-card">
            <div className="exit-faces" aria-hidden="true"><span>?</span></div>
            <h2 id="exit-title">{t.common.pauseTitle}</h2>
            <p>{t.common.pauseText}</p>
            <div className="exit-actions">
              <button type="button" className="btn btn-green btn-large" onClick={() => setConfirmExit(false)} autoFocus>
                <span className="exit-play-glyph" aria-hidden="true">▶</span> {t.common.keepPlaying}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-large"
                onClick={() => {
                  sounds.play("tap");
                  setConfirmExit(false);
                  onBack();
                }}
              >
                <PlayIcon name="left-arrow" /> {t.common.leave}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameShell;
