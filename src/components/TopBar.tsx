import React from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import PlayIcon from "./PlayIcon";
import Picto from "./Picto";

interface Props {
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  streak?: number;
}

const BASE = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

/** Tikitoo logo: Tiko the toucan on the app-icon tile. */
export const BrandBee: React.FC<{ className?: string }> = ({ className }) => (
  <span className={`bb-brand-mark bb-brand-toucan ${className ?? ""}`} aria-hidden="true"><img src={`${BASE}icons/icon.svg`} alt="" draggable={false} /></span>
);

const TopBar: React.FC<Props> = ({ soundOn, onToggleSound, onOpenSettings, streak }) => {
  const { t, lang } = useLang();
  const a = APP_TEXT[lang];
  return (
    <header className="topbar bb-topbar">
      <div className="brand" aria-label={`${a.brand.name} — ${a.brand.tagline}`}>
        <BrandBee />
        <div className="brand-copy">
          <span className="brand-name">{a.brand.name}</span>
          <span className="brand-tagline">{a.brand.tagline}</span>
        </div>
      </div>
      <div className="topbar-actions">
        {streak !== undefined && (
          <span className={`bb-streak${streak > 0 ? " is-on" : ""}`} aria-label={streak > 0 ? `${streak} ${a.home.streak}` : a.home.streakStart} title={streak > 0 ? `${streak} ${a.home.streak}` : a.home.streakStart}>
            <Picto token="i:flame" /> <b>{streak}</b>
          </span>
        )}
        <button
          type="button"
          className={`icon-button sound-toggle ${soundOn ? "is-on" : "is-off"}`}
          onClick={onToggleSound}
          aria-label={soundOn ? t.topbar.soundOn : t.topbar.soundOff}
          aria-pressed={soundOn}
          title={soundOn ? t.topbar.soundOn : t.topbar.soundOff}
        >
          <PlayIcon name={soundOn ? "speaker-high-volume" : "muted-speaker"} />
        </button>
        <button
          type="button"
          className="icon-button icon-button--settings"
          onClick={() => { sounds.play("tap"); onOpenSettings(); }}
          aria-label={t.topbar.settings}
          title={t.topbar.settings}
        >
          <PlayIcon name="gear" />
        </button>
      </div>
    </header>
  );
};

export default TopBar;
