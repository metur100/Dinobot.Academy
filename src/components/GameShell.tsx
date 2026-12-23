import React, { useEffect } from "react";
import { useLang } from "../data/LangContext";
import type { Mission } from "../data/content";
import { sounds } from "../audio/sound";
import { IconArrowLeft } from "./Icons";
import MissionArt from "./art/MissionArt";

interface Props {
  mission: Mission;
  current: number;
  total: number;
  onBack: () => void;
  children: React.ReactNode;
  wide?: boolean;
}

/** Shared frame for every activity: clear way home, calm progress, no timers. */
const GameShell: React.FC<Props> = ({ mission, current, total, onBack, children, wide = false }) => {
  const { t } = useLang();
  const meta = t.missions[mission.id];

  useEffect(() => {
    return () => sounds.stopVoice();
  }, []);

  return (
    <div
      className={`game-shell game-shell--${mission.id}`}
      style={{ "--accent": mission.color, "--tint": mission.tint } as React.CSSProperties}
    >
      <header className="game-top">
        <button type="button" className="game-home" onClick={onBack} aria-label={t.topbar.home}>
          <IconArrowLeft size={22} />
          <span>{t.common.home}</span>
        </button>
        <div className="game-heading">
          <span className="game-heading-art" aria-hidden="true">
            <MissionArt game={mission.id} />
          </span>
          <h1>{meta.title}</h1>
        </div>
        <div className="game-progress" aria-label={`${t.common.round} ${current} ${t.common.of} ${total}`}>
          <span>{current} / {total}</span>
          <div className="game-progress-track" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current}>
            <i style={{ width: `${Math.min(100, Math.max(5, (current / total) * 100))}%` }} />
          </div>
        </div>
      </header>
      <main className={`game-main${wide ? " game-main--wide" : ""}`}>{children}</main>
    </div>
  );
};

export default GameShell;
