import React, { useEffect, useRef } from "react";
import { useLang } from "../data/LangContext";
import { IconCheck, IconSparkle } from "./Icons";
import { BrandMark } from "./art/Mascots";

interface Props {
  onClose: () => void;
  slowVoice: boolean;
  onToggleSlowVoice: () => void;
}

/** Parent notes: clear, short, and never in the way of play. */
const ParentPanel: React.FC<Props> = ({ onClose, slowVoice, onToggleSlowVoice }) => {
  const { t } = useLang();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="panel-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="parent-panel" role="dialog" aria-modal="true" aria-labelledby="parent-title">
        <button type="button" className="panel-close" onClick={onClose} aria-label={t.common.close}>
          ×
        </button>
        <div className="parent-heading">
          <BrandMark className="parent-mark" />
          <div>
            <span className="eyebrow">{t.parent.demoNote}</span>
            <h2 id="parent-title">{t.parent.title}</h2>
          </div>
        </div>
        <p className="parent-intro">{t.parent.intro}</p>

        <div className="parent-grid">
          <article className="parent-card">
            <h3><IconSparkle size={22} /> {t.parent.tipsTitle}</h3>
            <ul className="parent-tips">
              {t.parent.tips.map((tip) => (
                <li key={tip}><span><IconCheck size={16} /></span>{tip}</li>
              ))}
            </ul>
          </article>

          <article className="parent-card parent-card--warm">
            <h3>{t.parent.skillsTitle}</h3>
            <p>{t.parent.skills}</p>
            <h3 className="parent-subhead">{t.parent.settingsTitle}</h3>
            <button
              type="button"
              role="switch"
              aria-checked={slowVoice}
              className={`toggle-row${slowVoice ? " is-on" : ""}`}
              onClick={onToggleSlowVoice}
            >
              <span>
                <strong>{t.parent.slowVoice}</strong>
                <em>{t.parent.slowVoiceNote}</em>
              </span>
              <i aria-hidden="true"><b /></i>
            </button>
          </article>
        </div>

        <div className="parent-privacy">
          <h3>{t.parent.privacyTitle}</h3>
          <p>{t.parent.privacy}</p>
          <p className="parent-credits">{t.parent.credits}</p>
          <a className="parent-policy-link" href="./privacy.html" target="_blank" rel="noopener noreferrer">
            {t.parent.privacyLink} <span aria-hidden="true">↗</span>
          </a>
        </div>

        <button ref={closeRef} type="button" className="btn btn-primary parent-back" onClick={onClose}>
          {t.parent.close}
        </button>
      </section>
    </div>
  );
};

export default ParentPanel;
