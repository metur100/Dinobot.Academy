import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import { TalaMascot } from "./art/Mascots";

const PAUSE_MS = 9000;

/**
 * A soft, screen-wide breathing break. It can be skipped at any moment and
 * never punishes a child for taking longer (or for moving on).
 */
const CozyPause: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { t, vt, lang } = useLang();
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const [left, setLeft] = useState(PAUSE_MS);

  useEffect(() => {
    sounds.play("soft");
    sounds.say("pause.body", lang);
    const started = Date.now();
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, PAUSE_MS - (Date.now() - started));
      setLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        onDoneRef.current();
      }
    }, 250);
    return () => {
      window.clearInterval(timer);
      sounds.stopVoice();
    };
  }, [lang]);

  return (
    <div className="cozy-pause" role="dialog" aria-modal="true" aria-labelledby="pause-title">
      <div className="cozy-pause-card">
        <span className="cozy-pause-eyebrow">{t.pause.eyebrow}</span>
        <h2 id="pause-title">{t.pause.title}</h2>
        <div className="breathing-friend" aria-hidden="true">
          <span className="breathing-ring breathing-ring--one" />
          <span className="breathing-ring breathing-ring--two" />
          <TalaMascot className="breathing-tala" />
        </div>
        <p className="cozy-pause-breath">{t.pause.breathing}</p>
        <p className="cozy-pause-body">{vt("pause.body")}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            sounds.stopVoice();
            onDoneRef.current();
          }}
        >
          {t.pause.ready}
        </button>
        <p className="cozy-pause-note">{t.pause.note}</p>
        <div className="cozy-pause-timer" aria-hidden="true">
          <span style={{ width: `${((PAUSE_MS - left) / PAUSE_MS) * 100}%` }} />
        </div>
      </div>
    </div>
  );
};

export default CozyPause;
