import React from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import type { GameId } from "../data/content";
import { IconHome, IconStar, IconRefresh } from "./Icons";
import { TikoMascot, TalaMascot } from "./art/Mascots";

const COLORS = ["#F48C8C", "#F4BE58", "#7CCBB3", "#7BAEEB", "#B79BE0", "#EB96B4", "#F5D36E"];

const Celebration: React.FC<{ stars: number; game: GameId; onAgain: () => void; onHome: () => void }> = ({
  stars, onAgain, onHome,
}) => {
  const { t } = useLang();
  React.useEffect(() => {
    sounds.play("finish");
  }, []);

  return (
    <div className="celebration" role="dialog" aria-modal="true" aria-labelledby="celebration-title">
      <div className="celebration-confetti" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <span key={i} style={{ "--x": `${(i * 37) % 100}%`, "--delay": `${(i % 9) * 0.13}s`, "--fall": `${44 + (i % 6) * 6}px`, "--drift": `${((i % 5) - 2) * 20}px`, "--spin": `${(i % 2 ? 1 : -1) * (140 + i * 12)}deg`, background: COLORS[i % COLORS.length], borderRadius: i % 3 === 0 ? "50%" : "4px" } as React.CSSProperties} />
        ))}
      </div>
      <div className="celebration-card">
        <h2 id="celebration-title">{t.celebrate.title}</h2>
        <div className="celebration-friends" aria-hidden="true">
          <TalaMascot className="celebration-tala" />
          <TikoMascot className="celebration-tiko" />
        </div>
        <div className="celebration-stars" aria-label={`${stars} / 3`}>
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} className={`celebration-star${i < stars ? " is-on" : ""}`}><IconStar size={62} filled={i < stars} /></span>
          ))}
        </div>
        <p>{t.celebrate.body}</p>
        <div className="celebration-actions">
          <button type="button" className="btn btn-soft" onClick={onAgain}><IconRefresh size={22} /> {t.common.again}</button>
          <button type="button" className="btn btn-primary" onClick={onHome}><IconHome size={22} /> {t.common.homeShort}</button>
        </div>
      </div>
    </div>
  );
};

export default Celebration;
