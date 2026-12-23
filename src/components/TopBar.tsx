import React from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import { BrandMark } from "./art/Mascots";
import { IconSettings, IconSound } from "./Icons";

interface Props {
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
}

const TopBar: React.FC<Props> = ({ soundOn, onToggleSound, onOpenSettings }) => {
  const { t } = useLang();
  return (
    <header className="topbar">
      <div className="brand" aria-label={`${t.brand.name} — ${t.brand.tagline}`}>
        <BrandMark className="brand-mark" />
        <div className="brand-copy">
          <span className="brand-name">{t.brand.name}</span>
          <span className="brand-tagline">{t.brand.tagline}</span>
        </div>
      </div>
      <div className="topbar-actions">
        <button
          type="button"
          className={`icon-button sound-toggle ${soundOn ? "is-on" : "is-off"}`}
          onClick={onToggleSound}
          aria-label={soundOn ? t.topbar.soundOn : t.topbar.soundOff}
          aria-pressed={soundOn}
          title={soundOn ? t.topbar.soundOn : t.topbar.soundOff}
        >
          <IconSound on={soundOn} size={23} />
        </button>
        <button
          type="button"
          className="icon-button icon-button--settings"
          onClick={() => { sounds.play("tap"); onOpenSettings(); }}
          aria-label={t.topbar.settings}
          title={t.topbar.settings}
        >
          <IconSettings size={24} />
        </button>
      </div>
    </header>
  );
};

export default TopBar;
