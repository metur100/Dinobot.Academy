import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { IconCheck } from "../components/Icons";
import PlayIcon from "../components/PlayIcon";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";
import { ListenBuddy } from "../components/GameBits";
import { APP_TEXT } from "../data/appText";
import { RHYME_PAIRS } from "../data/speech";

type Mode = "word" | "shadow" | "initial" | "letter" | "odd" | "pattern" | "pair" | "rhyme" | "number";
interface Config { mode: Mode; items?: string[]; symbols?: string[]; groups?: string[][]; rounds?: number; options?: number; }
interface Round { target?: string; correct: string; options: string[]; seq?: string[]; }

function buildRounds(config: Config, lang: "en" | "de" | "bs", vocab: Record<string, Record<string, string>>): Round[] {
  const requested = config.rounds ?? 8;
  const itemCount = config.mode === "letter" ? config.symbols?.length ?? 8 : config.mode === "odd" ? config.groups?.length ?? 2 : config.items?.length ?? 0;
  const rounds = Math.min(requested, config.mode === "odd" ? requested : itemCount || requested);
  const optionCount = config.options ?? 3;
  const out: Round[] = [];

  if (config.mode === "pair" || config.mode === "rhyme") {
    const pairs = shuffle([...RHYME_PAIRS[lang]]);
    const count = Math.min(requested, pairs.length);
    for (let r = 0; r < count; r++) {
      const [x, y] = Math.random() < 0.5 ? pairs[r] : [pairs[r][1], pairs[r][0]];
      if (config.mode === "pair") {
        out.push({ target: x, correct: x, options: shuffle([x, y]) });
      } else {
        const others = shuffle(pairs.filter((_, i) => i !== r).flat()).slice(0, 2);
        out.push({ target: x, correct: y, options: shuffle([y, ...others]) });
      }
    }
    return out;
  }
  if (config.mode === "letter") {
    const symbols = config.symbols ?? ["A", "B", "C", "D", "E", "F", "G", "H"];
    const order = shuffle([...symbols]);
    for (let r = 0; r < rounds; r++) {
      const target = order[r % order.length];
      const others = shuffle(symbols.filter((s) => s !== target)).slice(0, optionCount - 1);
      out.push({ target, correct: target, options: shuffle([target, ...others]) });
    }
    return out;
  }
  if (config.mode === "odd") {
    const groups = config.groups ?? [];
    for (let r = 0; r < rounds; r++) {
      const base = groups[r % groups.length];
      const other = groups[(r + 1 + Math.floor(r / groups.length)) % groups.length];
      const keep = shuffle(base).slice(0, optionCount - 1);
      const odd = shuffle(other)[0];
      out.push({ correct: odd, options: shuffle([...keep, odd]) });
    }
    return out;
  }
  if (config.mode === "pattern") {
    const items = config.items ?? [];
    for (let r = 0; r < rounds; r++) {
      const unitSize = r % 2 === 0 ? 2 : 3;
      const unit = shuffle(items).slice(0, unitSize);
      if (unit.length < 2) break;
      const pattern = Array.from({ length: 6 }, (_, i) => unit[i % unit.length]);
      const seq = pattern.slice(0, 5);
      const correct = pattern[5 % unit.length];
      const others = shuffle(items.filter((i) => i !== correct)).slice(0, optionCount - 1);
      out.push({ correct, options: shuffle([correct, ...others]), seq });
    }
    return out;
  }

  const items = config.items ?? [];
  const targets = shuffle([...items]).slice(0, rounds);
  for (let r = 0; r < targets.length; r++) {
    const target = targets[r];
    let correct: string;
    if (config.mode === "initial") {
      const word = vocab[target]?.[lang] ?? target;
      correct = Array.from(word.trim().toUpperCase())[0] ?? "A";
    } else {
      correct = target;
    }
    let others: string[];
    if (config.mode === "initial") {
      const letters = new Set<string>();
      for (const item of shuffle(items)) {
        const letter = Array.from((vocab[item]?.[lang] ?? item).trim().toUpperCase())[0] ?? "";
        if (letter && letter !== correct) letters.add(letter);
        if (letters.size >= optionCount + 2) break;
      }
      for (const f of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") if (!letters.has(f) && f !== correct) letters.add(f);
      others = [...letters].slice(0, optionCount - 1);
      out.push({ target, correct, options: shuffle([correct, ...others]) });
    } else {
      others = shuffle(items.filter((i) => i !== target)).slice(0, optionCount - 1);
      out.push({ target, correct, options: shuffle([correct, ...others]) });
    }
  }
  return out;
}

const QuizGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { t, lang } = useLang();
  const a = APP_TEXT[lang];
  const config = mission.config as Config;
  const vocab = useLangVocab();
  const rounds = useMemo(() => buildRounds(config, lang, vocab), [config, lang, vocab]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [correct, setCorrect] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const timers = useRef<number[]>([]);
  const round = rounds[roundIndex];
  const mode = config.mode;
  const textOptions = mode === "initial" || mode === "letter" || mode === "number";
  const voiceKey = (id: string) => (mode === "number" ? `number.${id}` : `word.${id}`);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  useEffect(() => { setRoundIndex(0); setWrong(null); setCorrect(null); setLocked(false); }, [lang]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => {
    if (!round || (mode !== "word" && mode !== "initial" && mode !== "pair" && mode !== "rhyme" && mode !== "number") || !round.target) return;
    const id = window.setTimeout(() => sounds.cue(voiceKey(round.target!), lang), 470);
    return () => window.clearTimeout(id);
  }, [roundIndex, mode, lang, round]);

  if (!round) return null;

  const replay = () => {
    if (round.target) { sounds.play("tap"); sounds.say(voiceKey(round.target), lang); }
  };

  const answer = (option: string) => {
    if (locked) return;
    if (option !== round.correct) {
      sounds.play("soft");
      setWrong(option);
      setLocked(true);
      later(() => { setWrong(null); setLocked(false); }, 480);
      return;
    }
    setLocked(true);
    setCorrect(option);
    sounds.play("success");
    if (mode === "rhyme") later(() => sounds.cueKeys([`word.${round.target}`, `word.${option}`], lang, 250), 250);
    sounds.play("sparkle");
    const nextIndex = roundIndex + 1;
    if (nextIndex >= rounds.length) {
      later(() => onComplete(3), 760);
      return;
    }
    const third = Math.ceil(rounds.length / 3);
    const twoThird = Math.ceil((2 * rounds.length) / 3);
    if (nextIndex === third) onComplete(1, { silent: true });
    if (nextIndex === twoThird) onComplete(2, { silent: true });
    later(() => { setRoundIndex(nextIndex); setCorrect(null); setWrong(null); setLocked(false); }, 720);
  };

  const renderPrompt = () => {
    if (mode === "word" || mode === "pair" || mode === "number") {
      return (
        <div className="bb-quiz-ask">
          <ListenBuddy onClick={replay} label={t.generic.listen} />
          {mode === "pair" && <span className="bb-quiz-ask-text">{a.game.whichHeard}</span>}
        </div>
      );
    }
    if (mode === "rhyme") {
      return (
        <div className="bb-quiz-ask bb-quiz-ask--rhyme">
          <span className="quiz-target-picture"><Picto id={round.target} /></span>
          <div className="bb-quiz-ask-side">
            <ListenBuddy onClick={replay} label={t.generic.listen} small />
            <span className="bb-quiz-ask-text">{a.game.whichRhymes}</span>
          </div>
        </div>
      );
    }
    if (mode === "initial") {
      return (
        <div className="quiz-initial-prompt">
          <span className="quiz-target-picture"><Picto id={round.target} /></span>
          <button type="button" className="quiz-listen quiz-listen--small" onClick={replay} aria-label={t.generic.listen}><PlayIcon name="speaker-high-volume" /></button>
        </div>
      );
    }
    if (mode === "shadow") return <span className="quiz-target-picture quiz-silhouette"><Picto id={round.target} /></span>;
    if (mode === "letter") return <span className="quiz-target-symbol">{round.target}</span>;
    if (mode === "odd") return <span className="quiz-prompt-text">{t.generic.different}</span>;
    return (
      <div className="quiz-pattern">
        {round.seq?.map((item, i) => <span key={`${item}-${i}`} className="quiz-pattern-cell"><Picto id={item} /></span>)}
        <span className="quiz-pattern-cell quiz-pattern-q">?</span>
      </div>
    );
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={rounds.length} onBack={onBack} introKey={mode === "pair" ? "ins.pair" : mode === "rhyme" ? "ins.rhyme" : undefined}>
      <div className={`quiz-stage quiz-stage--${mode}`}>
        <div className="quiz-prompt">{renderPrompt()}</div>
        <div className={`quiz-options quiz-options--${textOptions ? "text" : "picture"} quiz-options--count-${round.options.length}`}>
          {round.options.map((option, i) => (
            <button
              key={`${option}-${i}`}
              type="button"
              className={["quiz-option", correct === option ? "is-correct" : "", wrong === option ? "is-wrong" : ""].join(" ")}
              style={{ "--delay": `${i * 0.06}s` } as React.CSSProperties}
              onClick={() => answer(option)}
              aria-label={textOptions ? option : (vocab[option]?.[lang] ?? option)}
            >
              {textOptions ? <span className="quiz-option-text">{option}</span> : <Picto id={option} />}
              {correct === option && <span className="quiz-check"><IconCheck size={24} /></span>}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

// Small helper so this engine uses the same voice vocabulary as the rest of the app.
import { vocabulary } from "../data/LangContext";
function useLangVocab() {
  return vocabulary;
}

export default QuizGame;
