import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import PromptBubble from "../components/PromptBubble";
import ObjectIcon from "../components/art/ObjectIcon";
import { MunchMascot } from "../components/art/Mascots";
import { IconCheck, IconSparkle } from "../components/Icons";
import { FEED_ROUNDS, MISSIONS, type FoodId } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "feedDino")!;
const MEALS = ["breakfast", "lunch", "dinner"] as const;

const FeedDinoGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, vt, lang, word } = useLang();
  const [roundIndex, setRoundIndex] = useState(0);
  const [wrong, setWrong] = useState<FoodId | null>(null);
  const [chomp, setChomp] = useState(false);
  const [locked, setLocked] = useState(false);
  const [pause, setPause] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  const round = FEED_ROUNDS[roundIndex];
  const mealIndex = Math.floor(roundIndex / 4);
  const wantKey = `feed.want.${round.food}`;
  const options = useMemo(() => shuffle([round.food, ...round.distractors]), [round]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => {
    if (pause) return;
    const keys = roundIndex === 0 ? ["feed.welcome", wantKey] : [wantKey];
    const id = window.setTimeout(() => sounds.sayKeys(keys, lang, 260), 450);
    return () => window.clearTimeout(id);
  }, [roundIndex, lang, pause, wantKey]);

  const nextRound = (index: number) => {
    setRoundIndex(index);
    setWrong(null);
    setChomp(false);
    setLocked(false);
    setPendingNext(null);
    setPause(false);
  };

  const choose = (food: FoodId) => {
    if (locked || pause) return;
    if (food === round.food) {
      setLocked(true);
      setWrong(null);
      setChomp(true);
      sounds.play("chomp");
      later(() => {
        sounds.play("success");
        sounds.play("sparkle");
        sounds.say("feed.yum", lang);
      }, 240);

      const nextIndex = roundIndex + 1;
      if (nextIndex >= FEED_ROUNDS.length) {
        later(() => onComplete(3), 1250);
        return;
      }
      if (nextIndex === 4) onComplete(1, { silent: true });
      if (nextIndex === 8) onComplete(2, { silent: true });
      if (nextIndex === 4 || nextIndex === 8) {
        later(() => {
          setPendingNext(nextIndex);
          setPause(true);
        }, 1250);
      } else {
        later(() => nextRound(nextIndex), 1250);
      }
    } else {
      setWrong(food);
      sounds.play("soft");
      later(() => sounds.say("tryAgain", lang), 100);
      later(() => setWrong(null), 700);
    }
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={FEED_ROUNDS.length} onBack={onBack} wide>
      <div className="activity feed-activity">
        <PromptBubble
          text={vt(wantKey)}
          onRepeat={() => {
            sounds.play("tap");
            sounds.say(wantKey, lang);
          }}
          mascot="tala"
        />

        <div className="meal-tabs" aria-label={t.games.feedDino.meal}>
          {MEALS.map((meal, i) => (
            <span key={meal} className={`meal-tab${i === mealIndex ? " is-now" : ""}${i < mealIndex ? " is-done" : ""}`}>
              {i < mealIndex && <IconCheck size={16} />}
              {t.games.feedDino[meal]}
            </span>
          ))}
        </div>

        <div className="feed-stage">
          <div className={`munch-card${chomp ? " is-eating" : ""}`}>
            <span className="munch-name">Munch</span>
            <div className="munch-thought" aria-hidden="true">
              <ObjectIcon name={round.food} />
              <i /><i />
            </div>
            <MunchMascot className="munch-art" chomp={chomp} />
            <div className="munch-plate" aria-hidden="true"><span /></div>
            {chomp && (
              <div className="munch-yum">
                <IconSparkle size={20} /> {vt("feed.yum")}
              </div>
            )}
          </div>

          <div className="feed-choices">
            <div className="feed-choices-head">
              <span className="eyebrow">{t.games.feedDino.snack}</span>
              <h2>{t.games.feedDino.pick}</h2>
            </div>
            <div className="feed-options">
              {options.map((food, i) => (
                <button
                  key={food}
                  type="button"
                  className={[
                    "food-option",
                    wrong === food ? "is-wrong" : "",
                    chomp && food === round.food ? "is-correct" : "",
                    options.length === 2 ? "food-option--wide" : "",
                  ].join(" ")}
                  style={{ "--delay": `${i * 0.07}s` } as React.CSSProperties}
                  onClick={() => choose(food)}
                  disabled={locked}
                  aria-label={word(food)}
                >
                  <span className="food-plate">
                    <ObjectIcon name={food} />
                    <i className="food-plate-shadow" aria-hidden="true" />
                  </span>
                  <span className="food-name">{word(food)}</span>
                  {chomp && food === round.food && <b className="food-check"><IconCheck size={20} /></b>}
                </button>
              ))}
            </div>
            <div className="meal-progress" aria-hidden="true">
              {Array.from({ length: 4 }, (_, i) => (
                <i key={i} className={i < roundIndex % 4 || (chomp && i === roundIndex % 4) ? "is-done" : ""} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {pause && pendingNext !== null && <CozyPause onDone={() => nextRound(pendingNext)} />}
    </GameShell>
  );
};

export default FeedDinoGame;
