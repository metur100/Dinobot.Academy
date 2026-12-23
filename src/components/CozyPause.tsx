import React, { useEffect, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import { IconPlay } from "./Icons";
import { TalaMascot } from "./art/Mascots";

const PAUSE_MS = 5200;

/** A short, five-second breathing break. No long text; it never blocks for long. */
const CozyPause: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { t, lang } = useLang();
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
    }, 200);
    return () => {
      window.clearInterval(timer);
      sounds.stopVoice();
    };
  }, [lang]);

  return (
    <div className="cozy-pause" role="dialog" aria-modal="true" aria-labelledby="pause-title">
      <div className="cozy-pause-card">
        <h2 id="pause-title">{t.pause.title}</h2>
        <div className="breathing-friend" aria-hidden="true">
          <span className="breathing-ring breathing-ring--one" />
          <span className="breathing-ring breathing-ring--two" />
          <TalaMascot className="breathing-tala" />
        </div>
        <p className="cozy-pause-breath">{t.pause.breathing}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            sounds.stopVoice();
            onDoneRef.current();
          }}
        >
          <IconPlay size={22} /> {t.common.ready}
        </button>
        <div className="cozy-pause-timer" aria-hidden="true">
          <span style={{ width: `${((PAUSE_MS - left) / PAUSE_MS) * 100}%` }} />
        </div>
      </div>
    </div>
  );
};

export default CozyPause;
