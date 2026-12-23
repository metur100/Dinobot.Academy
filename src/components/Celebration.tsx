import React, { useEffect } from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import type { GameId } from "../data/content";
import { useNarrate } from "../hooks/useNarrate";
import { IconHome, IconRefresh, IconStar } from "./Icons";
import { TalaMascot, TikoMascot } from "./art/Mascots";

const CONFETTI = ["#F48C8C", "#F4BE58", "#7CCBB3", "#7BAEEB", "#B79BE0", "#EB96B4", "#F5D36E"];

const Celebration: React.FC<{ stars: number; game: GameId; onAgain: () => void; onHome: () => void }> = ({
  stars,
  game,
  onAgain,
  onHome,
}) => {
  const { t } = useLang();
  useNarrate(["celebrate"], game + stars);

  useEffect(() => {
    sounds.play("finish");
  }, []);

  return (
    <div className="celebration" role="dialog" aria-modal="true" aria-labelledby="celebration-title">
      <div className="celebration-confetti" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            style={
              {
                "--x": `${(i * 37) % 100}%`,
                "--delay": `${(i % 9) * 0.16}s`,
                "--fall": `${48 + (i % 6) * 6}px`,
                "--drift": `${((i % 5) - 2) * 22}px`,
                "--spin": `${(i % 2 ? 1 : -1) * (160 + i * 14)}deg`,
                background: CONFETTI[i % CONFETTI.length],
                borderRadius: i % 3 === 0 ? "50%" : "4px",
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="celebration-card">
        <span className="eyebrow">{t.celebrate.eyebrow}</span>
        <h2 id="celebration-title">{t.celebrate.title}</h2>
        <div className="celebration-friends" aria-hidden="true">
          <TalaMascot className="celebration-tala" />
          <TikoMascot className="celebration-tiko" />
        </div>
        <div className="celebration-stars" aria-label={`${stars} ${t.common.stars}`}>
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} className={`celebration-star${i < stars ? " is-on" : ""}`} style={{ "--i": i } as React.CSSProperties}>
              <IconStar size={62} filled={i < stars} />
            </span>
          ))}
        </div>
        <p>{t.celebrate.body}</p>
        <div className="celebration-actions">
          <button type="button" className="btn btn-soft" onClick={onAgain}>
            <IconRefresh size={22} /> {t.celebrate.again}
          </button>
          <button type="button" className="btn btn-primary" onClick={onHome}>
            <IconHome size={22} /> {t.celebrate.home}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Celebration;
