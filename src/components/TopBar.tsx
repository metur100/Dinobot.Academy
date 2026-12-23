import React from "react";
import { sounds } from "../audio/sound";
import { LANGUAGES, type Lang } from "../data/i18n";
import { useLang } from "../data/LangContext";
import { BrandMark } from "./art/Mascots";
import { IconChevron, IconSound } from "./Icons";

interface Props {
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenParent: () => void;
}

const TopBar: React.FC<Props> = ({ soundOn, onToggleSound, onOpenParent }) => {
  const { lang, setLang, t } = useLang();

  const changeLanguage = (value: Lang) => {
    if (value === lang) return;
    sounds.play("tap");
    setLang(value);
    window.setTimeout(() => sounds.say("hello", value), 250);
  };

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
        <button type="button" className="top-link top-link--grownups" onClick={onOpenParent} aria-label={t.topbar.grownups}>
          <span className="top-help" aria-hidden="true">?</span>
          <span className="top-link-label">{t.topbar.grownups}</span>
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={onToggleSound}
          aria-label={soundOn ? t.topbar.soundOn : t.topbar.soundOff}
          aria-pressed={soundOn}
          title={soundOn ? t.topbar.soundOff : t.topbar.soundOn}
        >
          <IconSound on={soundOn} size={23} />
        </button>
        <label className="language-select">
          <span className="sr-only">{t.topbar.language}</span>
          <span className="language-short" aria-hidden="true">{LANGUAGES.find((l) => l.code === lang)?.short}</span>
          <select
            value={lang}
            onChange={(e) => changeLanguage(e.target.value as Lang)}
            aria-label={t.topbar.language}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <IconChevron size={18} />
        </label>
      </div>
    </header>
  );
};

export default TopBar;
