import React, { useEffect, useMemo } from "react";
import { sounds } from "../audio/sound";
import { GROUP_META, GROUP_ORDER, MISSIONS, type GroupId, type Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import TopBar from "./TopBar";
import StarRating from "./StarRating";
import { MissionArt } from "./art";
import BuddyFace from "./art/BuddyFace";
import Picto from "./Picto";
import { IconArrow, IconArrowLeft, IconStar } from "./Icons";

interface Props {
  missionStars: Record<string, number>;
  onSelect: (m: Mission) => void;
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  category: GroupId | null;
  onCategoryChange: (category: GroupId | null) => void;
}

/** 10 category buttons fit on one screen; each opens its 10 games without scrolling. */
const HomeScreen: React.FC<Props> = ({
  missionStars, onSelect, soundOn, onToggleSound, onOpenSettings, category, onCategoryChange,
}) => {
  const { t, lang } = useLang();
  const totalStars = useMemo(() => MISSIONS.reduce((sum, m) => sum + (missionStars[m.id] ?? 0), 0), [missionStars]);
  const maxStars = MISSIONS.length * 3;

  useEffect(() => {
    const onHomeBack = () => {
      if (category) onCategoryChange(null);
      else {
        const bridge = (window as unknown as { ReactNativeWebView?: { postMessage: (msg: string) => void } }).ReactNativeWebView;
        bridge?.postMessage("exit-app");
      }
    };
    window.addEventListener("tala-home-back", onHomeBack);
    return () => window.removeEventListener("tala-home-back", onHomeBack);
  }, [category, onCategoryChange]);

  const openCategory = (group: GroupId) => { sounds.play("tap"); onCategoryChange(group); };
  const openGame = (mission: Mission) => { sounds.play("tap"); onSelect(mission); };

  return (
    <div className="home-page">
      <TopBar soundOn={soundOn} onToggleSound={onToggleSound} onOpenSettings={onOpenSettings} />

      {!category ? (
        <main className="home-main home-main--categories">
          <div className="home-head">
            <div className="home-heading">
              <span className="home-heading-face" aria-hidden="true"><BuddyFace type="tala" /></span>
              <h1>{t.home.pickCategory}</h1>
            </div>
            <span className="star-pill" aria-label={`${totalStars} / ${maxStars} ${t.home.stars}`}>
              <IconStar size={23} /> <b>{totalStars}<small>/{maxStars}</small></b>
            </span>
          </div>
          <div className="category-grid category-grid--ten">
            {GROUP_ORDER.map((group) => {
              const meta = GROUP_META[group];
              return (
                <button
                  key={group}
                  type="button"
                  className="category-card category-card--row"
                  style={{ "--accent": meta.color, "--tint": meta.tint } as React.CSSProperties}
                  onClick={() => openCategory(group)}
                  aria-label={`${meta.title[lang]}: ${MISSIONS.filter((m) => m.group === group).length} games`}
                >
                  <span className="category-icon"><Picto id={meta.icon} /></span>
                  <span className="category-copy">
                    <b>{meta.title[lang]}</b>
                    <small>{MISSIONS.filter((m) => m.group === group).length} {t.common.homeShort}</small>
                  </span>
                  <span className="category-arrow" aria-hidden="true"><IconArrow dir="right" size={21} /></span>
                </button>
              );
            })}
          </div>
        </main>
      ) : (
        <main className={`home-main home-main--games home-main--${category}`}>
          <div className="category-nav">
            <button type="button" className="round-back" onClick={() => { sounds.play("tap"); onCategoryChange(null); }} aria-label={t.home.backToCategories} title={t.home.backToCategories}>
              <IconArrowLeft size={25} />
            </button>
            <h1>{GROUP_META[category].title[lang]}</h1>
            <span className="star-pill star-pill--small" aria-label={`${totalStars} / ${maxStars} ${t.home.stars}`}>
              <IconStar size={21} /><b>{totalStars}</b>
            </span>
          </div>
          <div className="game-grid game-grid--ten">
            {MISSIONS.filter((m) => m.group === category).map((m) => {
              const stars = missionStars[m.id] ?? 0;
              const title = m.title[lang];
              return (
                <button key={m.id} type="button" className="game-tile game-tile--compact" style={{ "--accent": m.color, "--tint": m.tint } as React.CSSProperties} onClick={() => openGame(m)} aria-label={`${title}. ${stars} / 3 ${t.home.stars}.`}>
                  <span className="game-tile-art">{m.engine ? <Picto id={m.icon} /> : <MissionArt game={m.id} />}</span>
                  <span className="game-tile-name">{title}</span>
                  <span className="game-tile-bottom">
                    <StarRating stars={stars} size={13} label={`${stars} / 3`} />
                    <span className="game-tile-age">{m.age}+</span>
                  </span>
                </button>
              );
            })}
          </div>
        </main>
      )}
    </div>
  );
};

export default HomeScreen;
