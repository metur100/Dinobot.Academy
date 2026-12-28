import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { ListenBuddy } from "../components/GameBits";
import type { GameProps } from "../App";
import type { Mission } from "../data/content";
import { useLang, vocabulary } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { shuffle } from "../utils/shuffle";

const LENGTHS = [2, 2, 3, 3, 3, 4, 4, 4];
const SHELF = 8;

/**
 * Shopping list: listen to 2–4 things, then put them in the basket.
 * Trains listening memory; the list is only heard, never shown.
 */
const ShoppingListGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const items = (mission.config as { items: string[] }).items;
  const rounds = useMemo(() => LENGTHS.map((n) => {
    const shelf = shuffle([...items]).slice(0, SHELF);
    return { list: shuffle([...shelf]).slice(0, n), shelf };
  }), [items]);
  const [index, setIndex] = useState(0);
  const [basket, setBasket] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [talking, setTalking] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [replays, setReplays] = useState(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const round = rounds[index];

  const sayList = (auto = false) => {
    setTalking(true);
    (auto ? sounds.cueKeys : sounds.sayKeys)(round.list.map((id) => `word.${id}`), lang, 380);
    later(() => setTalking(false), 900 * round.list.length);
  };

  useEffect(() => {
    setBasket([]);
    const t = window.setTimeout(() => sayList(true), 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, lang]);

  const pick = (id: string) => {
    if (basket.includes(id)) return;
    if (!round.list.includes(id)) {
      sounds.play("soft");
      setWrong(id);
      setMistakes((m) => m + 1);
      later(() => setWrong(null), 520);
      return;
    }
    sounds.play("pop");
    sounds.say(`word.${id}`, lang);
    const next = [...basket, id];
    setBasket(next);
    if (next.length === round.list.length) {
      sounds.play("success");
      sounds.play("sparkle");
      const n = index + 1;
      later(() => {
        if (n >= rounds.length) onComplete(mistakes + replays <= 2 ? 3 : mistakes + replays <= 6 ? 2 : 1);
        else setIndex(n);
      }, 1200);
    }
  };

  return (
    <GameShell mission={mission} current={index + 1} total={rounds.length} onBack={onBack} introKey="ins.shop">
      <div className="bb-shop">
        <div className="bb-shop-top">
          <ListenBuddy onClick={() => { sounds.play("tap"); setReplays((r) => r + 1); sayList(); }} label={a.game.listenAgain} talking={talking} />
          <div className="bb-basket" aria-label={a.game.basket}>
            <span className="bb-basket-art"><Picto id="basket" /></span>
            <div className="bb-basket-slots">
              {round.list.map((_, i) => (
                <span key={i} className={`bb-basket-slot${basket[i] ? " is-full" : ""}`}>{basket[i] && <Picto id={basket[i]} />}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="bb-shelf" key={index}>
          {round.shelf.map((id, i) => (
            <button
              key={id}
              type="button"
              className={`bb-shelf-item${basket.includes(id) ? " is-taken" : ""}${wrong === id ? " is-wrong" : ""}`}
              style={{ "--i": i } as React.CSSProperties}
              onClick={() => pick(id)}
              aria-label={vocabulary[id]?.[lang] ?? id}
            >
              <Picto id={id} />
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default ShoppingListGame;
