import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import ObjectIcon from "../components/art/ObjectIcon";
import { IconClap, IconSound, IconSparkle } from "../components/Icons";
import { MISSIONS, SYLLABLE_ORDER } from "../data/content";
import { syllableSets, useLang } from "../data/LangContext";
import type { GameProps } from "../App";

const mission = MISSIONS.find((m) => m.id === "syllable")!;
const SyllableGardenGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang, word } = useLang();
  const rounds = useMemo(() => {
    const all = syllableSets[lang];
    return SYLLABLE_ORDER[lang]
      .map((id) => all.find((s) => s.id === id))
      .filter((item): item is (typeof all)[number] => Boolean(item));
  }, [lang]);
  const total = rounds.length;

  const [roundIndex, setRoundIndex] = useState(0);
  const [claps, setClaps] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [pause, setPause] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const [promptKey, setPromptKey] = useState("syllable.welcome");
  const timers = useRef<number[]>([]);
  const item = rounds[roundIndex];
  const beatCount = item?.parts.length ?? 1;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  // Auto-read the current word, just like a grown-up would.
  useEffect(() => {
    if (!item || pause) return;
    const keys = roundIndex === 0 ? ["syllable.welcome", `syllable.word.${item.id}`, "syllable.howMany"] : [`syllable.word.${item.id}`, "syllable.howMany"];
    const id = window.setTimeout(() => sounds.sayKeys(keys, lang, 250), 480);
    return () => window.clearTimeout(id);
  }, [roundIndex, lang, pause, item]);

  const startRound = (index: number) => {
    setRoundIndex(index);
    setClaps(0);
    setWrong(null);
    setSolved(false);
    setPendingNext(null);
    setPause(false);
    setPromptKey("syllable.clap");
  };

  const clap = () => {
    if (pause || solved) return;
    sounds.play("clap");
    setClaps((n) => Math.min(8, n + 1));
  };

  const listenWord = () => {
    if (!item) return;
    sounds.play("tap");
    sounds.say(`syllable.word.${item.id}`, lang);
  };

  const answer = (n: number) => {
    if (pause || solved || !item) return;
    if (n === beatCount) {
      setSolved(true);
      setWrong(null);
      setPromptKey("syllable.correct");
      sounds.play("success");
      sounds.play("sparkle");
      sounds.say("syllable.correct", lang);
      later(() => sounds.say(`syllable.parts.${item.id}`, lang), 950);

      const nextIndex = roundIndex + 1;
      if (nextIndex >= total) {
        later(() => onComplete(3), 1700);
        return;
      }
      if (nextIndex === 4) onComplete(1, { silent: true });
      if (nextIndex === 6) onComplete(2, { silent: true });
      if (nextIndex === 4 || nextIndex === 6) {
        later(() => {
          setPendingNext(nextIndex);
          setPause(true);
        }, 1700);
      } else {
        later(() => startRound(nextIndex), 1700);
      }
    } else {
      setWrong(n);
      sounds.play("soft");
      setPromptKey("syllable.almost");
      // Model the syllables with a short, clear spoken rhythm.
      later(() => sounds.say("syllable.almost", lang), 120);
      later(() => sounds.say(`syllable.parts.${item.id}`, lang), 1450);
      later(() => setWrong(null), 900);
    }
  };

  const repeatPrompt = () => {
    if (!item) return;
    sounds.play("tap");
    if (promptKey === "syllable.correct") sounds.say(`syllable.parts.${item.id}`, lang);
    else if (promptKey === "syllable.almost") sounds.sayKeys(["syllable.almost", `syllable.parts.${item.id}`], lang, 280);
    else sounds.sayKeys([`syllable.word.${item.id}`, "syllable.howMany"], lang, 250);
  };

  if (!item) return null;

  return (
    <GameShell mission={mission} current={Math.min(roundIndex + 1, total)} total={total} onBack={onBack} wide>
      <div className="activity syllable-activity">
        <PromptBubble
          text={
            promptKey === "syllable.clap"
              ? `${t.games.syllable.clap}: ${word(item.vocab)}`
              : vt(promptKey)
          }
          onRepeat={repeatPrompt}
          mascot="tala"
          tone={solved ? "good" : "plain"}
        />

        <div className="garden-strip" aria-hidden="true">
          {rounds.map((r, i) => (
            <div key={r.id} className={`garden-pot${i < roundIndex ? " is-grown" : ""}${i === roundIndex ? " is-now" : ""}`}>
              {i < roundIndex || (i === roundIndex && solved) ? (
                <ObjectIcon name={r.vocab as any} className="garden-bloom" />
              ) : (
                <span className="garden-sprout">·</span>
              )}
              <i className="garden-soil" />
            </div>
          ))}
        </div>

        <div className="syllable-stage">
          <div className="syllable-card" data-round={item.id} data-beats={beatCount}>
            <div className="syllable-picture" style={{ "--pl": roundIndex % 4 } as React.CSSProperties}>
              <ObjectIcon name={item.vocab as any} className="syllable-picture-icon" title={word(item.vocab)} />
            </div>
            <div className="syllable-word-wrap">
              <span className="eyebrow">{t.games.syllable.listen}</span>
              <strong className="syllable-word">{word(item.vocab)}</strong>
              <button type="button" className="syllable-listen" onClick={listenWord}>
                <IconSound on size={20} /> {t.common.listen}
              </button>
            </div>
            {solved && (
              <div className="syllable-parts" aria-label={`${beatCount} ${t.games.syllable.beats}`}>
                {item.parts.map((part, i) => (
                  <span key={i} style={{ "--p": i } as React.CSSProperties}>{part}</span>
                ))}
              </div>
            )}
          </div>

          <div className="syllable-practice">
            <div className="syllable-clap-head">
              <span className="eyebrow">{t.games.syllable.clap}</span>
              <h2>{t.games.syllable.howMany}</h2>
            </div>

            <div className="clap-zone">
              <button type="button" className="clap-button" onClick={clap} disabled={solved || pause} aria-label={vt("syllable.clap")}>
                <span className="clap-button-ring" aria-hidden="true" />
                <IconClap size={58} />
                <span>{vt("syllable.clap")}</span>
              </button>
              <div className="clap-dots" aria-hidden="true">
                {Array.from({ length: Math.max(claps, 1) }, (_, i) => (
                  <i key={i} className={i < claps ? "is-on" : ""} />
                ))}
              </div>
            </div>

            <div className="syllable-answers" aria-label={t.games.syllable.choose}>
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={[
                    "syllable-answer",
                    wrong === n ? "is-wrong" : "",
                    solved && n === beatCount ? "is-correct" : "",
                  ].join(" ")}
                  onClick={() => answer(n)}
                  disabled={solved || pause}
                  aria-label={`${n} ${n === 1 ? t.games.syllable.beat : t.games.syllable.beats}`}
                >
                  <b>{n}</b>
                  <span>{Array.from({ length: n }, (_, i) => <i key={i} />)}</span>
                </button>
              ))}
            </div>

            {solved && (
              <span className="syllable-yay"><IconSparkle size={18} /> {vt("syllable.correct")}</span>
            )}
          </div>
        </div>
      </div>

      {pause && pendingNext !== null && (
        <CozyPause onDone={() => startRound(pendingNext)} />
      )}
    </GameShell>
  );
};

export default SyllableGardenGame;
