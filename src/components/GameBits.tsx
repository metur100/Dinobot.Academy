import React, { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "../data/i18n";
import { highlightParts, type SpeechSound } from "../data/speech";
import { micSupported, startMic, type MicSession } from "../audio/mic";
import { TalaMascot } from "./art/Mascots";
import PlayIcon from "./PlayIcon";

/** Tala with a speaker: tap to hear the word again. Replaces the old emoji face. */
export const ListenBuddy: React.FC<{ onClick: () => void; label: string; talking?: boolean; small?: boolean }> = ({ onClick, label, talking, small }) => (
  <button type="button" className={`bb-listen${talking ? " is-talking" : ""}${small ? " bb-listen--small" : ""}`} onClick={onClick} aria-label={label}>
    <TalaMascot className="bb-listen-mascot" />
    <span className="bb-listen-speaker"><PlayIcon name="speaker-high-volume" /></span>
  </button>
);

/** The written word with the practised sound highlighted. */
export const WordLabel: React.FC<{ lang: Lang; sound: SpeechSound | null; id: string; word: string; className?: string }> = ({ lang, sound, id, word, className }) => (
  <span className={`bb-word ${className ?? ""}`}>
    {highlightParts(lang, sound, id, word).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
  </span>
);

export type VoiceResult = { voiced: boolean; recording: string | null };

/**
 * Listens for a spoken word: done when the child has spoken for a moment and
 * paused, or after a few seconds. Exposes a live level for the meter.
 */
export function useVoiceTry() {
  const [level, setLevel] = useState(0);
  const [listening, setListening] = useState(false);
  const session = useRef<MicSession | null>(null);
  const raf = useRef(0);
  const [hasMic, setHasMic] = useState(micSupported());

  const cancel = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const s = session.current;
    session.current = null;
    setListening(false);
    setLevel(0);
    if (s) void s.stop();
  }, []);

  useEffect(() => cancel, [cancel]);

  const listen = useCallback(async (opts: { maxMs?: number; record?: boolean; minVoicedMs?: number } = {}): Promise<VoiceResult | null> => {
    const s = await startMic({ record: opts.record ?? true });
    if (!s) { setHasMic(false); return null; }
    session.current = s;
    setListening(true);
    const maxMs = opts.maxMs ?? 4000;
    const minVoiced = opts.minVoicedMs ?? 300;
    return new Promise((resolve) => {
      const t0 = performance.now();
      let last = t0;
      let voiced = 0;
      let quietAfter = 0;
      const tick = () => {
        if (session.current !== s) return resolve({ voiced: false, recording: null });
        const now = performance.now();
        const dt = now - last;
        last = now;
        const lvl = s.level();
        setLevel(lvl);
        if (lvl > 0.18) { voiced += dt; quietAfter = 0; } else if (voiced > 0) quietAfter += dt;
        const finished = now - t0 > maxMs || (voiced >= minVoiced && quietAfter > 650);
        if (!finished) { raf.current = requestAnimationFrame(tick); return; }
        session.current = null;
        setListening(false);
        setLevel(0);
        void s.stop().then((recording) => resolve({ voiced: voiced >= minVoiced, recording }));
      };
      raf.current = requestAnimationFrame(tick);
    });
  }, []);

  return { level, listening, hasMic, listen, cancel };
}

/** A big round mic button with a live loudness ring. */
export const MicButton: React.FC<{ level: number; listening: boolean; hasMic: boolean; onClick: () => void; label: string; disabled?: boolean }> = ({ level, listening, hasMic, onClick, label, disabled }) => (
  <button
    type="button"
    className={`bb-mic${listening ? " is-listening" : ""}${hasMic ? "" : " is-tap"}`}
    style={{ "--lvl": level } as React.CSSProperties}
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
  >
    <span className="bb-mic-ring" aria-hidden="true" />
    <span className="bb-mic-core">
      {hasMic ? <img src={`${import.meta.env.BASE_URL}icons/fluent/microphone.svg`} alt="" draggable={false} /> : <PlayIcon name="check-mark-button" className="play-icon--keep" />}
    </span>
    <span className="bb-mic-label">{label}</span>
  </button>
);

/** Plays a recording made by the child (kept in memory only). */
export function playRecording(url: string | null) {
  if (!url) return;
  try {
    const audio = new Audio(url);
    void audio.play();
  } catch {
    // ignore
  }
}
