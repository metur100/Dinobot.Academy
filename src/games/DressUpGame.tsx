import React, { useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import type { GameProps } from "../App";
import { useLang } from "../data/LangContext";
import { shuffle } from "../utils/shuffle";
import { missionById, starsFor, tx, useLater } from "./kit";

type Weather = "sun" | "rain" | "snow";
const CLOTHES: { id: string; fits: Weather[] }[] = [
  { id: "sunglasses", fits: ["sun"] },
  { id: "hat", fits: ["sun"] },
  { id: "t_shirt", fits: ["sun"] },
  { id: "running_shoe", fits: ["sun"] },
  { id: "umbrella", fits: ["rain"] },
  { id: "boots", fits: ["rain", "snow"] },
  { id: "coat", fits: ["rain", "snow"] },
  { id: "scarf", fits: ["snow"] },
  { id: "gloves", fits: ["snow"] },
];
const SKY: Record<Weather, { icon: string; bg: string; title: { en: string; de: string; bs: string } }> = {
  sun: { icon: "sun", bg: "linear-gradient(#ffe7a3, #fff6dc 70%, #cfe9b0)", title: tx("It's sunny and hot!", "Es ist sonnig und heiß!", "Sunčano je i toplo!") },
  rain: { icon: "rain_cloud", bg: "linear-gradient(#b9c7d8, #e3eaf2 70%, #b7d3a2)", title: tx("It's raining!", "Es regnet!", "Pada kiša!") },
  snow: { icon: "snowman", bg: "linear-gradient(#d4e6f7, #f4f9ff 70%, #ffffff)", title: tx("It's snowing and cold!", "Es schneit und ist kalt!", "Pada snijeg i hladno je!") },
};
const TIP = tx("Pick everything that fits the weather", "Wähle alles, was zum Wetter passt", "Izaberi sve što paše uz vrijeme");

/** Dress for the weather: look at the sky, pick the clothes that fit. */
const DressUpGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang } = useLang();
  const mission = missionById("dressUp");
  const later = useLater();
  const rounds = useMemo<Weather[]>(() => {
    const base = shuffle<Weather>(["sun", "rain", "snow"]);
    // A fourth round repeats an earlier weather, never the one just played.
    return [...base, base[Math.floor(Math.random() * 2)]];
  }, []);
  const [round, setRound] = useState(0);
  const [worn, setWorn] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const weather = rounds[round];
  const wardrobe = useMemo(() => shuffle(CLOTHES), [round]);
  const need = CLOTHES.filter((c) => c.fits.includes(weather)).map((c) => c.id);

  const pick = (id: string) => {
    if (worn.includes(id) || worn.length === need.length) return;
    sounds.say(`word.${id}`, lang);
    if (!need.includes(id)) {
      sounds.play("soft");
      setWrong(id);
      setMistakes((m) => m + 1);
      later(() => setWrong(null), 450);
      return;
    }
    sounds.play("pop");
    const next = [...worn, id];
    setWorn(next);
    if (next.length === need.length) {
      sounds.play("success");
      const n = round + 1;
      if (n >= rounds.length) later(() => onComplete(starsFor(mistakes, 1, 4)), 1500);
      else {
        onComplete(n, { silent: true });
        later(() => { setRound(n); setWorn([]); }, 1700);
      }
    }
  };

  return (
    <GameShell mission={mission} current={round + 1} total={rounds.length} onBack={onBack} introKey="ins.dress">
      <div className="kit-dress">
        <div className={`kit-dress-scene is-${weather}`} style={{ background: SKY[weather].bg }}>
          <span className="kit-dress-sky"><Picto id={SKY[weather].icon} /></span>
          <b className="kit-dress-title">{SKY[weather].title[lang]}</b>
          <span className={`kit-dress-kid${worn.length === need.length ? " is-happy" : ""}`}><Picto id="boy" /></span>
          <div className="kit-dress-worn">
            {need.map((id, i) => <span key={id} className={`kit-dress-slot${worn[i] ? " is-on" : ""}`}>{worn[i] && <Picto id={worn[i]} />}</span>)}
          </div>
          {weather === "rain" && <span className="kit-dress-fx is-rain" aria-hidden="true" />}
          {weather === "snow" && <span className="kit-dress-fx is-snow" aria-hidden="true" />}
        </div>
        <p className="bb-maze-tip">{TIP[lang]}</p>
        <div className="kit-dress-wardrobe">
          {wardrobe.map((c) => (
            <button key={c.id} type="button" className={`kit-dress-item${worn.includes(c.id) ? " is-used" : ""}${wrong === c.id ? " is-wrong" : ""}`} onClick={() => pick(c.id)}>
              <Picto id={c.id} />
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};

export default DressUpGame;
