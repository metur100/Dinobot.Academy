import React from "react";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { BADGES, lastWeek, levelInfo, liveStreak, type Progress } from "../data/progress";
import Picto from "./Picto";

const WEEKDAY: Record<string, string[]> = {
  en: ["S", "M", "T", "W", "T", "F", "S"],
  de: ["S", "M", "D", "M", "D", "F", "S"],
  bs: ["N", "P", "U", "S", "Č", "P", "S"],
};

const BadgesScreen: React.FC<{ progress: Progress }> = ({ progress }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const streak = liveStreak(progress);
  const lvl = levelInfo(progress.xp);
  const unlocked = BADGES.filter((b) => progress.badges.includes(b.id)).length;
  return (
    <main className="bb-screen bb-badges">
      <header className="bb-screen-head">
        <h1>{a.badges.title}</h1>
        <span className="bb-pill"><Picto token="f:trophy" /> <b>{unlocked}</b>/{BADGES.length}</span>
      </header>

      <section className="bb-stats-row">
        <div className="bb-stat bb-stat--streak">
          <span className="bb-stat-icon"><Picto token="fire" /></span>
          <b>{streak}</b>
          <small>{a.home.streak}</small>
          <div className="bb-week">
            {lastWeek(progress).map((d) => (
              <span key={d.key} className={d.played ? "is-on" : ""}>{WEEKDAY[lang][d.weekday]}</span>
            ))}
          </div>
        </div>
        <div className="bb-stat bb-stat--level">
          <span className="bb-level-badge bb-level-badge--big">{lvl.level}</span>
          <small>{a.home.level}</small>
          <span className="bb-level-bar"><i style={{ width: `${Math.round(lvl.ratio * 100)}%` }} /></span>
          <small>{progress.xp - lvl.floor}/{lvl.next - lvl.floor} {a.reward.xp}</small>
        </div>
      </section>

      <div className="bb-badge-grid">
        {BADGES.map((b, i) => {
          const has = progress.badges.includes(b.id);
          const value = Math.min(b.goal, b.value(progress, lang));
          const [name, desc] = a.badges.items[b.id];
          return (
            <div key={b.id} className={`bb-badge${has ? " is-on" : ""}`} style={{ "--i": i } as React.CSSProperties}>
              <span className="bb-badge-medal"><Picto token={b.icon} /></span>
              <strong>{name}</strong>
              <small>{desc}</small>
              {!has && <span className="bb-badge-bar"><i style={{ width: `${(value / b.goal) * 100}%` }} /></span>}
            </div>
          );
        })}
      </div>
    </main>
  );
};

export default BadgesScreen;
