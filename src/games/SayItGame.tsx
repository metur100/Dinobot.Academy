import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import PlayIcon from "../components/PlayIcon";
import { ListenBuddy, MicButton, WordLabel, playRecording, useVoiceTry } from "../components/GameBits";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang, vocabulary } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { findSound } from "../data/speech";
import { shuffle } from "../utils/shuffle";

type Phase = "model" | "ready" | "listening" | "praise";

/**
 * Say it: articulation practice (hear the word, then say it) or naming
 * practice (say what you see, then hear the model). The microphone only
 * checks that the child spoke; every honest try counts.
 */
const SayItGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const cfg = mission.config as { lang?: string; sound?: string; words?: string[]; rounds?: number };
  const sound = cfg.sound ? findSound(lang, cfg.sound) : null;
  const naming = !sound;
  const words = useMemo(() => {
    const pool = sound ? sound.words : cfg.words ?? [];
    return shuffle([...pool]).slice(0, Math.min(cfg.rounds ?? 10, pool.length));
  }, [sound, cfg.words, cfg.rounds]);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>(naming ? "ready" : "model");
  const [recording, setRecording] = useState<string | null>(null);
  const [said, setSaid] = useState(0);
  const [misses, setMisses] = useState(0);
  const voice = useVoiceTry();
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const id = words[index];
  const word = vocabulary[id]?.[lang] ?? id;

  // Articulation: play the model word first, then it is the child's turn.
  useEffect(() => {
    if (!id) return;
    setRecording(null);
    setMisses(0);
    if (naming) { setPhase("ready"); return; }
    setPhase("model");
    const t1 = window.setTimeout(() => sounds.say(`word.${id}`, lang), 380);
    const t2 = window.setTimeout(() => setPhase((p) => (p === "model" ? "ready" : p)), 1500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [id, lang, naming]);

  if (!id) return null;

  const praise = (rec: string | null) => {
    setRecording(rec);
    setPhase("praise");
    setSaid((n) => n + 1);
    sounds.play("success");
    sounds.play("sparkle");
    if (naming) later(() => sounds.say(`word.${id}`, lang), 450);
  };

  const tryNow = async () => {
    if (phase === "listening") return;
    sounds.stopVoice();
    if (!voice.hasMic) { praise(null); return; }
    setPhase("listening");
    const result = await voice.listen({ maxMs: 4200 });
    if (!result) { setPhase("ready"); return; } // mic refused: button becomes "I said it!"
    if (result.voiced) praise(result.recording);
    else { sounds.play("hint"); setMisses((n) => n + 1); setPhase("ready"); }
  };

  const next = () => {
    sounds.play("tap");
    const n = index + 1;
    if (n >= words.length) { onComplete(3, { practice: { words: said } }); return; }
    if (n === Math.ceil(words.length / 3)) onComplete(1, { silent: true });
    if (n === Math.ceil((2 * words.length) / 3)) onComplete(2, { silent: true });
    setIndex(n);
  };

  const hearModel = () => { sounds.play("tap"); sounds.say(`word.${id}`, lang); };

  return (
    <GameShell mission={mission} current={index + 1} total={words.length} onBack={onBack} introKey={naming ? "ins.name" : "ins.say"}>
      <div className={`bb-say bb-say--${phase}`} style={{ "--accent": sound?.color ?? mission.color } as React.CSSProperties}>
        <div className="bb-say-card" key={id}>
          {sound && <span className="bb-say-sound">{sound.label}</span>}
          <span className="bb-say-picture"><Picto id={id} alt={word} /></span>
          {(!naming || phase === "praise") && <WordLabel lang={lang} sound={sound} id={id} word={word} className="bb-say-word" />}
          {naming && phase !== "praise" && <span className="bb-say-word bb-say-word--q">?</span>}
        </div>

        <div className="bb-say-controls">
          {!naming && <ListenBuddy onClick={hearModel} label={a.game.listenAgain} talking={phase === "model"} small />}
          {phase !== "praise" ? (
            <MicButton
              level={voice.level}
              listening={phase === "listening"}
              hasMic={voice.hasMic}
              onClick={tryNow}
              disabled={phase === "model"}
              label={phase === "listening" ? a.game.listening : voice.hasMic ? a.game.yourTurn : a.game.iSaidIt}
            />
          ) : (
            <div className="bb-say-praise">
              <strong>{a.game.great}</strong>
              <div className="bb-say-praise-actions">
                {recording && (
                  <button type="button" className="bb-round-btn bb-round-btn--soft" onClick={() => playRecording(recording)} aria-label={a.game.hearMe}>
                    <img src={`${import.meta.env.BASE_URL}icons/fluent/ear.svg`} alt="" /><span>{a.game.hearMe}</span>
                  </button>
                )}
                <button type="button" className="bb-round-btn bb-round-btn--go" onClick={next} aria-label={a.game.next} autoFocus>
                  <PlayIcon name="right-arrow" /><span>{a.game.next}</span>
                </button>
              </div>
            </div>
          )}
          {naming && phase !== "praise" && <ListenBuddy onClick={hearModel} label={a.game.listenAgain} small />}
        </div>
        {!voice.hasMic && phase === "ready" && <p className="bb-say-note">{a.game.micOff}</p>}
        {voice.hasMic && misses >= 2 && phase === "ready" && (
          <button type="button" className="bb-say-fallback" onClick={() => praise(null)}>{a.game.iSaidIt}</button>
        )}
      </div>
    </GameShell>
  );
};

export default SayItGame;
