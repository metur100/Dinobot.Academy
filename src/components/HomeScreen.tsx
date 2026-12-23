import React, { useMemo, useState } from "react";
import { sounds } from "../audio/sound";
import { GROUP_ORDER, MISSIONS, type GroupId, type Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { MissionArt } from "./art";
import { TalaMascot, TikoMascot } from "./art/Mascots";
import ParentPanel from "./ParentPanel";
import StarRating from "./StarRating";
import TopBar from "./TopBar";
import { IconArrow, IconSparkle, IconStar } from "./Icons";

interface Props {
  missionStars: Record<string, number>;
  onSelect: (m: Mission) => void;
  soundOn: boolean;
  onToggleSound: () => void;
  slowVoice: boolean;
  onToggleSlowVoice: () => void;
}

const HomeScreen: React.FC<Props> = ({
  missionStars,
  onSelect,
  soundOn,
  onToggleSound,
  slowVoice,
  onToggleSlowVoice,
}) => {
  const { t, vt, lang } = useLang();
  const [parentOpen, setParentOpen] = useState(false);

  const totalStars = useMemo(
    () => MISSIONS.reduce((sum, m) => sum + (missionStars[m.id] ?? 0), 0),
    [missionStars]
  );
  const maxStars = MISSIONS.length * 3;
  const played = MISSIONS.filter((m) => (missionStars[m.id] ?? 0) > 0).length;
  const feature = MISSIONS.find((m) => m.featured) ?? MISSIONS[0];

  const choose = (mission: Mission) => {
    sounds.play("tap");
    onSelect(mission);
  };

  const sayHello = () => {
    sounds.play("tap");
    sounds.sayKeys(["hello", "home.prompt"], lang, 260);
  };

  return (
    <div className="home-page">
      <TopBar soundOn={soundOn} onToggleSound={onToggleSound} onOpenParent={() => setParentOpen(true)} />

      <main className="home-main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <span className="eyebrow"><IconSparkle size={17} /> {t.home.eyebrow}</span>
            <h1 id="hero-title">{t.home.heroTitle}</h1>
            <p>{t.home.heroText}</p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-large" onClick={() => choose(feature)}>
                {t.home.start} <IconArrow dir="right" size={22} />
              </button>
              <a className="btn btn-soft" href="#games">
                {t.home.explore}
              </a>
            </div>
            <span className="hero-ages">{t.home.ages}</span>
          </div>

          <div className="hero-art">
            <span className="hero-sun" aria-hidden="true" />
            <span className="hero-cloud hero-cloud--a" aria-hidden="true" />
            <span className="hero-cloud hero-cloud--b" aria-hidden="true" />
            <button type="button" className="hero-tala" onClick={sayHello} aria-label={vt("home.prompt")} title={vt("home.prompt")}>
              <TalaMascot />
              <span className="hero-bubble">{vt("home.prompt")}</span>
            </button>
            <TikoMascot className="hero-tiko" />
            <span className="hero-hill hero-hill--a" aria-hidden="true" />
            <span className="hero-hill hero-hill--b" aria-hidden="true" />
          </div>
        </section>

        <section className="progress-card" aria-label={`${t.home.progress}: ${totalStars} / ${maxStars}`}>
          <div className="progress-copy">
            <span className="progress-title"><IconStar size={25} /> {t.home.progress}</span>
            <span className="progress-note">{t.home.progressNote}</span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${Math.min(100, (totalStars / maxStars) * 100)}%` }} />
          </div>
          <div className="progress-total">
            <strong>{totalStars}<small>/{maxStars}</small></strong>
            <span>{played} / {MISSIONS.length} {t.home.playedLabel}</span>
          </div>
        </section>

        <section className="featured" aria-labelledby="featured-title" style={{ "--accent": feature.color, "--tint": feature.tint } as React.CSSProperties}>
          <div className="featured-art">
            <MissionArt game="picturePuzzle" />
            <span className="featured-sticker"><IconSparkle size={18} /> {t.home.featured}</span>
          </div>
          <div className="featured-copy">
            <span className="eyebrow">{t.missions.picturePuzzle.skill}</span>
            <h2 id="featured-title">{t.missions.picturePuzzle.title}</h2>
            <p>{t.home.featuredText}</p>
            <button type="button" className="btn btn-primary" onClick={() => choose(feature)}>
              {t.common.play} <IconArrow dir="right" size={19} />
            </button>
          </div>
        </section>

        <div id="games" className="games-anchor" />
        {GROUP_ORDER.map((group: GroupId, gi) => {
          const items = MISSIONS.filter((m) => m.group === group);
          return (
            <section className="mission-group" key={group} aria-labelledby={`group-${group}`}>
              <div className="group-heading">
                <span className="group-number" aria-hidden="true">{String(gi + 1).padStart(2, "0")}</span>
                <div>
                  <h2 id={`group-${group}`}>{t.home.groups[group].title}</h2>
                  <p>{t.home.groups[group].note}</p>
                </div>
              </div>
              <div className="mission-grid">
                {items.map((m) => {
                  const meta = t.missions[m.id];
                  const stars = missionStars[m.id] ?? 0;
                  return (
                    <button
                      type="button"
                      key={m.id}
                      className={`mission-card${stars > 0 ? " is-played" : ""}`}
                      style={{ "--accent": m.color, "--tint": m.tint } as React.CSSProperties}
                      onClick={() => choose(m)}
                      aria-label={`${meta.title}. ${meta.desc}. ${t.home.ages}. ${stars} ${t.common.of} 3 ${t.common.stars}.`}
                    >
                      <span className="mission-art-wrap">
                        <MissionArt game={m.id} />
                        <span className="mission-age">{m.age}+</span>
                      </span>
                      <span className="mission-body">
                        <span className="mission-title">{meta.title}</span>
                        <span className="mission-desc">{meta.desc}</span>
                        <span className="mission-skill">{meta.skill}</span>
                        <span className="mission-footer">
                          <StarRating stars={stars} size={19} label={`${stars} / 3`} />
                          <span className="mission-play" aria-hidden="true"><IconArrow dir="right" size={18} /></span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}

        <footer className="home-footer">
          <p className="home-footer-line">{t.home.footer}</p>
          <p className="home-footer-private"><span aria-hidden="true">♥</span> {t.home.privacy}</p>
          <button type="button" className="footer-link" onClick={() => setParentOpen(true)}>
            {t.home.parentCta}
          </button>
        </footer>
      </main>

      {parentOpen && (
        <ParentPanel onClose={() => setParentOpen(false)} slowVoice={slowVoice} onToggleSlowVoice={onToggleSlowVoice} />
      )}
    </div>
  );
};

export default HomeScreen;
