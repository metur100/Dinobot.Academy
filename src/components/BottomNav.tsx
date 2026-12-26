import React from "react";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { dailyClaimed, dailyDoneIds, dailyPlan, type Progress } from "../data/progress";
import Picto from "./Picto";

export type Tab = "play" | "stickers" | "badges" | "parents";

const ICONS: Record<Tab, string> = {
  play: "play:house",
  stickers: "unicorn",
  badges: "f:trophy",
  parents: "f:chart-increasing",
};

const BottomNav: React.FC<{ tab: Tab; onChange: (t: Tab) => void; progress: Progress }> = ({ tab, onChange, progress }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const plan = dailyPlan(lang);
  const done = dailyDoneIds(progress);
  const giftReady = plan.every((m) => done.includes(m.id)) && !dailyClaimed(progress);
  const tabs: Tab[] = ["play", "stickers", "badges", "parents"];
  return (
    <nav className="bb-nav" aria-label="Babblebee">
      {tabs.map((id) => (
        <button
          key={id}
          type="button"
          className={`bb-nav-btn${tab === id ? " is-active" : ""}`}
          aria-current={tab === id ? "page" : undefined}
          onClick={() => onChange(id)}
        >
          <span className="bb-nav-icon"><Picto token={ICONS[id]} /></span>
          <span className="bb-nav-label">{a.nav[id]}</span>
          {id === "play" && giftReady && tab !== "play" && <i className="bb-nav-dot" aria-hidden="true" />}
          {id === "stickers" && <span className="bb-nav-count">{progress.stickers.length}</span>}
        </button>
      ))}
    </nav>
  );
};

export default BottomNav;
