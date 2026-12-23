import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import ObjectIcon from "../components/art/ObjectIcon";
import CozyPause from "../components/CozyPause";
import GameShell from "../components/GameShell";
import { IconCheck } from "../components/Icons";
import { MunchMascot } from "../components/art/Mascots";
import { DINO_FRIENDS, FEED_ROUNDS, FOODS, MISSIONS, type FoodId } from "../data/content";
import { useLang } from "../data/LangContext";
import type { GameProps } from "../App";
import { dragProps } from "../utils/drag";
import { shuffle } from "../utils/shuffle";

const mission = MISSIONS.find((m) => m.id === "feedDino")!;

const FeedDinoGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { t, lang, word } = useLang();
  const [roundIndex, setRoundIndex] = useState(0);
  const round = FEED_ROUNDS[roundIndex];
  const friend = DINO_FRIENDS.find((f) => f.id === round.friend)!;
  const [wrong, setWrong] = useState<FoodId | null>(null);
  const [correct, setCorrect] = useState<FoodId | null>(null);
  const [locked, setLocked] = useState(false);
  const [chomping, setChomping] = useState(false);
  const [pause, setPause] = useState(false);
  const timers = useRef<number[]>([]);

  const options = useMemo(() => {
    const others = shuffle(FOODS.filter((f) => f !== round.food)).slice(0, 2);
    return shuffle([round.food, ...others]);
  }, [round.food]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  // A single target word is the only speech in each round.
  useEffect(() => {
    const id = window.setTimeout(() => sounds.say(`word.${round.food}`, lang), 560);
    return () => window.clearTimeout(id);
  }, [round.food, lang]);

  const startRound = (index: number) => {
    setRoundIndex(index);
    setWrong(null);
    setCorrect(null);
    setLocked(false);
    setChomping(false);
    setPause(false);
  };

  const answer = (food: FoodId) => {
    if (locked || pause) return;
    if (food !== round.food) {
      sounds.play("soft");
      setWrong(food);
      setLocked(true);
      later(() => {
        setWrong(null);
        setLocked(false);
      }, 560);
      return;
    }
    setLocked(true);
    setCorrect(food);
    setChomping(true);
    sounds.play("success");
    sounds.play("sparkle");
    later(() => sounds.play("pop"), 380);
    const nextIndex = roundIndex + 1;
    if (nextIndex >= FEED_ROUNDS.length) {
      later(() => onComplete(3), 920);
      return;
    }
    if (nextIndex === 5) onComplete(1, { silent: true });
    if (nextIndex === 10) onComplete(2, { silent: true });
    if (nextIndex === 15) onComplete(2, { silent: true });
    if (nextIndex % 5 === 0) {
      later(() => setPause(true), 920);
    } else {
      later(() => startRound(nextIndex), 920);
    }
  };

  return (
    <GameShell mission={mission} current={roundIndex + 1} total={FEED_ROUNDS.length} onBack={onBack} introKey="game.feed">
      <div className="feed-stage">
        <div className="feed-friend-zone" data-drop="feed-friend">
          <div className="feed-thought" aria-label={word(round.food)}>
            <ObjectIcon name={round.food as any} />
            <span aria-hidden="true"><i /><i /><i /></span>
          </div>
          <div className="feed-friend-art">
            <MunchMascot
              className="feed-munch"
              chomp={chomping}
              bodyColor={friend.color}
              bellyColor={friend.belly}
              spikeColor={friend.accent}
            />
          </div>
        </div>

        <div className="feed-options">
          {options.map((food, i) => (
            <button
              key={`${roundIndex}-${food}`}
              type="button"
              className={[
                "feed-option",
                correct === food ? "is-correct" : "",
                wrong === food ? "is-wrong" : "",
              ].join(" ")}
              style={{ "--delay": `${i * 0.06}s` } as React.CSSProperties}
              {...dragProps(food, {
                onTap: answer,
                onDrop: (value, dropId) => {
                  if (dropId === "feed-friend") answer(value);
                },
              })}
              aria-label={word(food)}
            >
              <span className="feed-option-icon"><ObjectIcon name={food as any} /></span>
              <span className="feed-option-name">{word(food)}</span>
              {correct === food && <span className="feed-check"><IconCheck size={21} /></span>}
            </button>
          ))}
        </div>
      </div>
      {pause && <CozyPause onDone={() => startRound(roundIndex + 1)} />}
    </GameShell>
  );
};

export default FeedDinoGame;
