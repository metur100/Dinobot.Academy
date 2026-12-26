import React, { useEffect, useState } from "react";
import { sounds } from "../audio/sound";
import { LANGUAGES } from "../data/i18n";
import { useLang } from "../data/LangContext";
import PlayIcon from "./PlayIcon";

interface Props {
  soundOn: boolean;
  onToggleSound: () => void;
  voiceSpeed: number;
  onChangeVoiceSpeed: (speed: number) => void;
  onClose: () => void;
}

const SPEEDS = [
  { value: 0.85, key: "slow" as const },
  { value: 1, key: "normal" as const },
  { value: 1.15, key: "fast" as const },
];

/** One-screen settings for grown-ups: language, sound and voice speed. */
const SettingsPanel: React.FC<Props> = ({ soundOn, onToggleSound, voiceSpeed, onChangeVoiceSpeed, onClose }) => {
  const { t, lang, setLang } = useLang();
  const [view, setView] = useState<"main" | "grownups">("main");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (view === "grownups") setView("main");
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, onClose]);

  const pickLanguage = (code: typeof lang) => {
    if (code === lang) return;
    sounds.play("tap");
    setLang(code);
    window.setTimeout(() => sounds.say("hello", code), 160);
  };

  return (
    <div className="settings-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section
        className={`settings-panel${view === "grownups" ? " settings-panel--info" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        {view === "main" ? (
          <>
            <header className="settings-head">
              <h2 id="settings-title">{t.common.settings}</h2>
              <button type="button" className="settings-close" onClick={onClose} aria-label={t.common.close}>
                ×
              </button>
            </header>

            <div className="settings-group">
              <span className="settings-label">{t.common.language}</span>
              <div className="settings-language" role="group" aria-label={t.common.language}>
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    className={`lang-pill${lang === l.code ? " is-active" : ""}`}
                    onClick={() => pickLanguage(l.code)}
                    aria-pressed={lang === l.code}
                  >
                    <b>{l.short}</b>
                    <span>{l.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="settings-row">
              <span className={`settings-icon${soundOn ? "" : " is-off"}`} aria-hidden="true"><PlayIcon name={soundOn ? "speaker-high-volume" : "muted-speaker"} /></span>
              <div className="settings-row-copy">
                <strong>{t.common.sound}</strong>
                <span>{soundOn ? t.common.on : t.common.off}</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={soundOn}
                aria-label={t.common.sound}
                className={`toggle-row${soundOn ? " is-on" : ""}`}
                onClick={onToggleSound}
              >
                <i aria-hidden="true"><b /></i>
              </button>
            </div>

            <div className="settings-group">
              <span className="settings-label">{t.common.voiceSpeed}</span>
              <div className="speed-pills" role="group" aria-label={t.common.voiceSpeed}>
                {SPEEDS.map((speed) => (
                  <button
                    key={speed.key}
                    type="button"
                    className={`speed-pill${Math.abs(voiceSpeed - speed.value) < 0.03 ? " is-active" : ""}`}
                    onClick={() => onChangeVoiceSpeed(speed.value)}
                    aria-pressed={Math.abs(voiceSpeed - speed.value) < 0.03}
                  >
                    <i className={`speed-bars speed-bars--${speed.key}`} aria-hidden="true"><b /><b /><b /></i>
                    {t.common[speed.key]}
                  </button>
                ))}
              </div>
            </div>

            <div className="settings-links">
              <button type="button" className="settings-link" onClick={() => { sounds.play("tap"); setView("grownups"); }}>
                <span><PlayIcon name="sparkles" /></span> {t.common.grownups}
              </button>
              <a className="settings-link" href="./privacy.html">
                <span>i</span> {t.common.privacyLink}
              </a>
            </div>
          </>
        ) : (
          <>
            <header className="settings-head">
              <button type="button" className="settings-back" onClick={() => setView("main")} aria-label={t.parent.close}>
                <PlayIcon name="left-arrow" />
              </button>
              <h2 id="settings-title">{t.parent.title}</h2>
              <button type="button" className="settings-close" onClick={onClose} aria-label={t.common.close}>×</button>
            </header>
            <div className="grownups-info">
              <p className="grownups-intro">{t.parent.intro}</p>
              <div className="grownups-block">
                <h3>{t.parent.tipsTitle}</h3>
                <ul>{t.parent.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
              </div>
              <div className="grownups-block grownups-block--warm">
                <h3>{t.parent.skillsTitle}</h3>
                <p>{t.parent.skills}</p>
              </div>
              <div className="grownups-block">
                <h3>{t.parent.privacyTitle}</h3>
                <p>{t.parent.privacy}</p>
                <a className="grownups-policy" href="./privacy.html">
                  {t.common.privacyLink} ↗
                </a>
              </div>
              <p className="grownups-credits">{t.parent.credits}</p>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default SettingsPanel;
