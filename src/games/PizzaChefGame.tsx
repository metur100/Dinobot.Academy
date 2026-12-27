import React, { useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";
import { missionById, rand, starsFor, tx, useLater } from "./kit";

const TOPPINGS = ["tomato", "mushroom", "olive", "cheese", "bell_pepper", "corn"];
const GUESTS = ["bear", "cat", "fox", "rabbit", "monkey", "dog", "pig", "frog"];
const ORDERS = 4;
const TIP = tx("Put on exactly what the guest ordered", "Leg genau das drauf, was der Gast bestellt hat", "Stavi tačno ono što je gost naručio");

interface Order { guest: string; want: Record<string, number> }
interface Placed { id: string; x: number; y: number; r: number }

/** Pizza chef: read the order card (pictures + dots), add the right toppings, bake and serve. */
const PizzaChefGame: React.FC<GameProps> = ({ onComplete, onBack, level = 1 }) => {
  const { lang } = useLang();
  const mission = missionById("pizzaChef");
  const later = useLater();
  const orders = useMemo<Order[]>(() => shuffle(GUESTS).slice(0, ORDERS).map((guest, k) => {
    const kinds = Math.min(4, 1 + Math.ceil((level + k) / 2));
    const max = Math.min(5, 2 + Math.floor((level + k) / 2));
    const want: Record<string, number> = {};
    shuffle(TOPPINGS).slice(0, kinds).forEach((id) => { want[id] = 1 + Math.floor(Math.random() * max); });
    return { guest, want };
  }), [level]);
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [phase, setPhase] = useState<"make" | "bake" | "serve">("make");
  const [mistakes, setMistakes] = useState(0);
  const order = orders[index];
  const count = (id: string) => placed.filter((p) => p.id === id).length;

  const add = (id: string) => {
    if (phase !== "make") return;
    sounds.say(`word.${id}`, lang);
    if ((order.want[id] ?? 0) <= count(id)) {
      sounds.play("soft");
      setWrong(id);
      setMistakes((m) => m + 1);
      later(() => setWrong(null), 450);
      return;
    }
    sounds.play("pop");
    // Scatter toppings inside the pizza circle.
    const a = rand(0, Math.PI * 2);
    const d = Math.sqrt(Math.random()) * 30;
    const next = [...placed, { id, x: 50 + Math.cos(a) * d, y: 50 + Math.sin(a) * d, r: rand(-30, 30) }];
    setPlaced(next);
    const done = Object.entries(order.want).every(([k, n]) => next.filter((p) => p.id === k).length === n);
    if (done) {
      later(() => { setPhase("bake"); sounds.play("whoosh"); }, 500);
      later(() => { setPhase("serve"); sounds.play("success"); }, 2100);
      const n = index + 1;
      if (n >= orders.length) later(() => onComplete(starsFor(mistakes, 1, 4)), 3400);
      else {
        if (n === 2) onComplete(1, { silent: true });
        if (n === 3) onComplete(2, { silent: true });
        later(() => { setIndex(n); setPlaced([]); setPhase("make"); }, 3500);
      }
    }
  };

  return (
    <GameShell mission={mission} current={index + 1} total={orders.length} onBack={onBack} introKey="ins.pizza">
      <div className={`kit-pizza is-${phase}`}>
        <div className="kit-pizza-order">
          <span className={`kit-pizza-guest${phase === "serve" ? " is-happy" : ""}`}><Picto id={order.guest} /></span>
          <div className="kit-pizza-ticket">
            {Object.entries(order.want).map(([id, n]) => (
              <span key={id} className={`kit-pizza-line${count(id) === n ? " is-done" : ""}`}>
                <Picto id={id} />
                <span className="kit-pizza-dots">{Array.from({ length: n }, (_, i) => <i key={i} className={i < count(id) ? "is-on" : ""} />)}</span>
              </span>
            ))}
          </div>
        </div>
        <p className="bb-maze-tip">{TIP[lang]}</p>
        <div className="kit-pizza-stage">
          <span className="kit-pizza-oven" aria-hidden="true"><i /></span>
          <div className="kit-pizza-base">
            {placed.map((p, i) => (
              <span key={i} className="kit-pizza-top" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: `translate(-50%, -50%) rotate(${p.r}deg)` }}>
                <Picto id={p.id} />
              </span>
            ))}
          </div>
        </div>
        <div className="kit-pizza-bins">
          {TOPPINGS.map((id) => (
            <button key={id} type="button" className={`kit-pizza-bin${wrong === id ? " is-wrong" : ""}`} onClick={() => add(id)} disabled={phase !== "make"}>
              <Picto id={id} />
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default PizzaChefGame;
