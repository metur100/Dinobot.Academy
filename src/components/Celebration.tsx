import React, { useEffect, useState } from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import type { Mission } from "../data/content";
import { BADGES, type Reward } from "../data/progress";
import { IconStar } from "./Icons";
import PlayIcon from "./PlayIcon";
import Picto from "./Picto";
import { BeeMascot } from "./art/Bee";

const COLORS = ["#F48C8C", "#F4BE58", "#7CCBB3", "#7BAEEB", "#B79BE0", "#EB96B4", "#F5D36E"];

const Celebration: React.FC<{
  reward: Reward;
  nextDaily: Mission | null;
  onAgain: () => void;
  onHome: () => void;
  onNext: (m: Mission) => void;
}> = ({ reward, nextDaily, onAgain, onHome, onNext }) => {
  const { t, lang } = useLang();
  const a = APP_TEXT[lang];
  const [stage, setStage] = useState(0);

  useEffect(() => {
    sounds.play("finish");
    // Reveal stars one by one, then the extras.
    const timers = [1, 2, 3, 4].map((n) => window.setTimeout(() => {
      setStage(n);
      if (n <= reward.stars) sounds.play("star");
      if (n === 4 && reward.sticker) sounds.play("sparkle");
    }, 280 + n * 330));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [reward.stars, reward.sticker]);

  return (
    <div className="celebration bb-celebration" role="dialog" aria-modal="true" aria-labelledby="celebration-title">
      <div className="celebration-confetti" aria-hidden="true">
        {Array.from({ length: 34 }, (_, i) => (
          <span key={i} style={{ "--x": `${(i * 37) % 100}%`, "--delay": `${(i % 9) * 0.13}s`, "--fall": `${44 + (i % 6) * 6}px`, "--drift": `${((i % 5) - 2) * 20}px`, "--spin": `${(i % 2 ? 1 : -1) * (140 + i * 12)}deg`, background: COLORS[i % COLORS.length], borderRadius: i % 3 === 0 ? "50%" : "4px" } as React.CSSProperties} />
        ))}
      </div>
      <div className="celebration-card bb-celebration-card">
        <div className="celebration-friends" aria-hidden="true">
          <BeeMascot className="celebration-bee" mood="cheer" />
        </div>
        <h2 id="celebration-title">{reward.levelUp ? a.reward.levelUp : t.celebrate.title}</h2>
        <div className="celebration-stars" aria-label={`${reward.stars} / 3`}>
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} className={`celebration-star${i < reward.stars && stage > i ? " is-on" : ""}`}><IconStar size={58} filled={i < reward.stars && stage > i} /></span>
          ))}
        </div>

        <div className={`bb-reward-row${stage >= 4 ? " is-in" : ""}`}>
          <span className="bb-chip bb-chip--xp">+{reward.xp} {a.reward.xp}</span>
          {reward.streakUp && <span className="bb-chip bb-chip--streak"><Picto token="fire" /> {reward.streak} {a.reward.streak}</span>}
          {reward.levelUp && <span className="bb-chip bb-chip--level">{a.home.level} {reward.levelUp}</span>}
        </div>

        {reward.gameLevelUp && stage >= 4 && (
          <div className="bb-reward-gamelevel">
            <span className="bb-reward-gamelevel-hex">{reward.gameLevelUp}</span>
            <span><b>{a.reward.gameLevel} {reward.gameLevelUp}</b> {a.reward.gameLevelText}</span>
          </div>
        )}

        {reward.sticker && stage >= 4 && (
          <div className="bb-reward-sticker">
            <span className="bb-reward-sticker-art"><Picto id={reward.sticker} /></span>
            <span>{a.reward.newSticker}</span>
          </div>
        )}

        {stage >= 4 && reward.badges.map((id) => {
          const b = BADGES.find((x) => x.id === id);
          return b ? <p key={id} className="bb-reward-badge"><Picto token={b.icon} /> {a.reward.newBadge} <b>{a.badges.items[id][0]}</b></p> : null;
        })}

        {reward.dailyTotal > 0 && (
          <div className="bb-reward-daily">
            <span>{reward.dailyComplete ? a.reward.dailyComplete : a.reward.daily}</span>
            <span className="bb-reward-dots">
              {Array.from({ length: reward.dailyTotal }, (_, i) => <i key={i} className={i < reward.dailyDone ? "is-on" : ""} />)}
              <Picto token="i:gift" />
            </span>
          </div>
        )}

        <div className="celebration-actions">
          <button type="button" className="btn btn-soft" onClick={onAgain}><PlayIcon name="counterclockwise-arrows-button" size={22} /> {t.common.again}</button>
          {nextDaily ? (
            <>
              <button type="button" className="btn btn-soft bb-btn-icon" onClick={onHome} aria-label={t.common.home}><PlayIcon name="house" size={22} /></button>
              <button type="button" className="btn btn-primary" onClick={() => { sounds.play("tap"); onNext(nextDaily); }}>
                <PlayIcon name="right-arrow" size={22} /> {a.game.next}
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onHome}><PlayIcon name="house" size={22} /> {t.common.home}</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Celebration;
