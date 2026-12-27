import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import { hearMode, hearWord, type HearSession } from "../audio/recognize";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import Icon from "../components/Icon";
import { ListenBuddy, MicButton, WordLabel, playRecording } from "../components/GameBits";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang, vocabulary } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { findSound } from "../data/speech";
import { shuffle } from "../utils/shuffle";

type Phase = "model" | "ready" | "listening" | "praise" | "retry" | "silent";

const PRAISE_MS = 1700;
const MAX_TRIES = 3;

/**
 * Say it: articulation practice (hear the word, then say it) or naming
 * practice (say what you see). The word is checked by speech recognition when
 * the device has it; a correct word moves on by itself.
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
  const [tries, setTries] = useState(0);
  const [heard, setHeard] = useState("");
  const [level, setLevel] = useState(0);
  const [held, setHeld] = useState(false);
  const [mode] = useState(hearMode);
  const said = useRef(0);
  const session = useRef<HearSession | null>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => { clearTimers(); session.current?.cancel(); }, []);

  const id = words[index];
  const word = vocabulary[id]?.[lang] ?? id;
  const hasMic = mode !== "none";

  // Articulation: play the model word first, then it is the child's turn.
  useEffect(() => {
    if (!id) return;
    setRecording(null);
    setTries(0);
    setHeard("");
    setHeld(false);
    if (naming) { setPhase("ready"); return; }
    setPhase("model");
    let live = true;
    const t = window.setTimeout(() => {
      void sounds.sayAsync(`word.${id}`, lang).then(() => { if (live) setPhase((p) => (p === "model" ? "ready" : p)); });
    }, 380);
    const safety = window.setTimeout(() => setPhase((p) => (p === "model" ? "ready" : p)), 3200);
    return () => { live = false; clearTimeout(t); clearTimeout(safety); };
  }, [id, lang, naming]);

  if (!id) return null;

  const goNext = (counted: boolean) => {
    clearTimers();
    if (counted) said.current += 1;
    const n = index + 1;
    if (n >= words.length) { onComplete(3, { practice: { words: said.current } }); return; }
    if (n === Math.ceil(words.length / 3)) onComplete(1, { silent: true });
    if (n === Math.ceil((2 * words.length) / 3)) onComplete(2, { silent: true });
    setIndex(n);
  };

  const praise = (rec: string | null) => {
    setRecording(rec);
    setPhase("praise");
    sounds.play("success");
    if (naming) later(() => sounds.say(`word.${id}`, lang), 380);
    later(() => goNext(true), naming ? PRAISE_MS + 900 : PRAISE_MS);
  };

  const tryNow = async () => {
    if (phase === "listening" || phase === "praise") return;
    sounds.stopVoice();
    if (!hasMic) { praise(null); return; }
    setPhase("listening");
    setHeard("");
    const s = hearWord({ lang, targets: [word], onLevel: setLevel });
    session.current = s;
    const r = await s.result;
    if (session.current !== s) return;
    session.current = null;
    if (r.outcome === "match") { praise(r.recording); return; }
    if (r.outcome === "unavailable") { setPhase("ready"); praise(null); return; }
    setTries((n) => n + 1);
    if (r.outcome === "nomatch") {
      setHeard(r.heard);
      setPhase("retry");
      sounds.play("soft");
      // Hear the model again, then try again.
      later(() => void sounds.sayAsync(`word.${id}`, lang).then(() => setPhase((p) => (p === "retry" ? "ready" : p))), 650);
    } else {
      setPhase("silent");
      sounds.play("hint");
      later(() => setPhase((p) => (p === "silent" ? "ready" : p)), 1600);
    }
  };

  const hearModel = () => { if (phase === "listening") return; sounds.play("tap"); sounds.say(`word.${id}`, lang); };

  const hearMe = () => {
    if (!recording) return;
    clearTimers();
    setHeld(true);
    playRecording(recording);
  };

  const status =
    phase === "listening" ? a.game.listening
      : phase === "retry" ? a.game.almost
        : phase === "silent" ? a.game.notHeard
          : hasMic ? a.game.yourTurn : a.game.iSaidIt;

  return (
    <GameShell mission={mission} current={index + 1} total={words.length} onBack={onBack} introKey={naming ? "ins.name" : "ins.say"}>
      <div className={`bb-say bb-say--${phase}`} style={{ "--accent": sound?.color ?? mission.color } as React.CSSProperties}>
        <div className={`bb-say-card${phase === "retry" ? " bb-shake" : ""}${phase === "praise" ? " bb-cheer" : ""}`} key={id}>
          {sound && <span className="bb-say-sound">{sound.label}</span>}
          <span className="bb-say-picture"><Picto id={id} alt={word} /></span>
          {(!naming || phase === "praise") && <WordLabel lang={lang} sound={sound} id={id} word={word} className="bb-say-word" />}
          {naming && phase !== "praise" && <span className="bb-say-word bb-say-word--q">?</span>}
          {phase === "praise" && <span className="bb-say-stamp" aria-hidden="true"><Icon name="check" /></span>}
        </div>

        <div className="bb-say-controls">
          {!naming && <ListenBuddy onClick={hearModel} label={a.game.listenAgain} talking={phase === "model" || phase === "retry"} small />}
          {phase !== "praise" ? (
            <MicButton
              level={level}
              listening={phase === "listening"}
              hasMic={hasMic}
              onClick={tryNow}
              disabled={phase === "model" || phase === "retry"}
              label={status}
            />
          ) : (
            <div className="bb-say-praise">
              <strong>{a.game.great}</strong>
              <div className="bb-say-praise-actions">
                {recording && (
                  <button type="button" className="bb-round-btn bb-round-btn--soft" onClick={hearMe} aria-label={a.game.hearMe}>
                    <Icon name="ear" /><span>{a.game.hearMe}</span>
                  </button>
                )}
                {held && (
                  <button type="button" className="bb-round-btn bb-round-btn--go" onClick={() => goNext(true)} aria-label={a.game.next}>
                    <Icon name="next" /><span>{a.game.next}</span>
                  </button>
                )}
              </div>
            </div>
          )}
          {naming && phase !== "praise" && <ListenBuddy onClick={hearModel} label={a.game.listenAgain} small />}
        </div>
        {phase === "retry" && heard && <p className="bb-say-heard">{a.game.heard}: „{heard}“</p>}
        {!hasMic && phase === "ready" && <p className="bb-say-note">{a.game.micOff}</p>}
        {hasMic && tries >= MAX_TRIES && (phase === "ready" || phase === "silent") && (
          <button type="button" className="bb-say-fallback" onClick={() => { sounds.play("tap"); goNext(false); }}>
            {a.game.skip} <Icon name="next" />
          </button>
        )}
      </div>
    </GameShell>
  );
};

export default SayItGame;
