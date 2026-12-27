import React, { useEffect, useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { BeeMascot } from "../components/art/Bee";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";
import { missionById, starsFor, tx, useLater } from "./kit";

const THEMES = [
  ["cow", "pig", "sheep", "duck", "horse", "dog", "cat", "rabbit", "frog", "owl", "lion", "bear", "fox", "monkey", "elephant", "giraffe"],
  ["apple", "banana", "pear", "strawberry", "carrot", "tomato", "bread", "cheese", "egg", "milk", "cake", "cookie", "grapes", "lemon", "corn", "pizza"],
  ["ball", "teddy", "kite", "drum", "book", "robot", "balloon", "guitar", "car", "train", "bus", "rocket", "boat", "bicycle", "airplane", "tractor"],
  ["hat", "shoe", "socks", "coat", "scarf", "gloves", "dress", "glasses", "bed", "chair", "door", "key", "bell", "cup", "spoon", "toothbrush"],
];
const CARDS = 2;
const LINES_3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const LINES_4 = [
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
  [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [0, 5, 10, 15], [3, 6, 9, 12],
];
const TIP = tx("Listen to Bibi and find the picture", "Hör Bibi zu und finde das Bild", "Slušaj Bibi i pronađi sliku");

/** Picture bingo: Bibi calls a word, the child finds it on the card. A full line is Bingo! */
const BingoGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("bingo");
  const later = useLater();
  const size = level >= 3 ? 4 : 3;
  const cards = useMemo(() => shuffle(THEMES).slice(0, CARDS).map((theme) => {
    const cells = shuffle(theme).slice(0, size * size);
    return { cells, calls: shuffle(cells) };
  }), [size]);
  const [card, setCard] = useState(0);
  const [call, setCall] = useState(0);
  const [marked, setMarked] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [bingo, setBingo] = useState<number[] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const c = cards[card];
  const word = c.calls[call];

  useEffect(() => {
    if (!bingo) sounds.cue(`word.${word}`, lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card, call]);

  const tap = (i: number) => {
    if (bingo || marked.includes(i)) return;
    if (c.cells[i] !== word) {
      sounds.play("soft");
      setWrong(i);
      setMistakes((m) => m + 1);
      later(() => setWrong(null), 450);
      later(() => sounds.say(`word.${word}`, lang), 500);
      return;
    }
    sounds.play("pop");
    const next = [...marked, i];
    setMarked(next);
    const line = (size === 3 ? LINES_3 : LINES_4).find((l) => l.every((k) => next.includes(k)));
    if (line) {
      setBingo(line);
      sounds.play("finish");
      const n = card + 1;
      if (n >= cards.length) later(() => onComplete(starsFor(mistakes, 1, 4)), 2200);
      else {
        onComplete(1 + n, { silent: true });
        later(() => { setCard(n); setCall(0); setMarked([]); setBingo(null); }, 2400);
      }
      return;
    }
    later(() => setCall((k) => k + 1), 650);
  };

  return (
    <GameShell mission={mission} current={card + 1} total={cards.length} onBack={onBack} introKey="ins.bingo">
      <div className="kit-bingo">
        <button type="button" className="kit-bingo-caller" onClick={() => { sounds.play("tap"); sounds.say(`word.${word}`, lang); }}>
          <BeeMascot mood="talk" />
          <span className="kit-bingo-bubble">{TIP[lang]}</span>
        </button>
        <div className="kit-square">
          <div className={`kit-bingo-card is-${size}`} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
          {c.cells.map((id, i) => (
            <button
              key={`${card}-${id}`}
              type="button"
              className={`kit-bingo-cell${marked.includes(i) ? " is-marked" : ""}${wrong === i ? " is-wrong" : ""}${bingo?.includes(i) ? " is-line" : ""}`}
              onPointerDown={() => tap(i)}
            >
              <Picto id={id} />
              {marked.includes(i) && <i className="kit-bingo-chip" />}
            </button>
          ))}
          {bingo && <span className="kit-bingo-banner">Bingo!</span>}
        </div>
        </div>
      </div>
    </GameShell>
  );
};

export default BingoGame;
