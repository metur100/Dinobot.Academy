import React from "react";
import type { GameId } from "../../data/content";
import { puzzleImage } from "../../data/content";
import BuddyFace from "./BuddyFace";
import ObjectIcon from "./ObjectIcon";
import ShapeGlyph from "./ShapeGlyph";
import { MunchMascot, PipMascot, TikoMascot } from "./Mascots";
import { BeeMascot } from "./Bee";
import Picto from "../Picto";

/** Small, hand-built cover scenes for the game cards. No photo or licensed art. */
const MissionArt: React.FC<{ game: GameId; className?: string; fallback?: string }> = ({ game, className, fallback }) => {
  const art = (() => {
    switch (game) {
      case "memory":
        return (
          <>
            <div className="art-card art-card--a"><BuddyFace type="tala" /></div>
            <div className="art-card art-card--b"><BuddyFace type="tiko" /></div>
            <div className="art-card art-card--c"><BuddyFace type="cat" /></div>
            <span className="art-sparkle art-sparkle--a">✦</span>
            <span className="art-sparkle art-sparkle--b">✦</span>
          </>
        );
      case "picturePuzzle":
        return (
          <div className="art-picture">
            <img src={puzzleImage("cat")} alt="" draggable={false} />
            <span className="art-picture-grid" aria-hidden="true"><i /><i /><i /><i /></span>
            <span className="art-picture-piece" aria-hidden="true">
              <BuddyFace type="cat" />
            </span>
          </div>
        );
      case "animals":
        return (
          <>
            <div className="art-animal art-animal--a"><BuddyFace type="cow" /></div>
            <div className="art-animal art-animal--b"><BuddyFace type="pig" /></div>
            <div className="art-animal art-animal--c"><BuddyFace type="owl" /></div>
            <span className="art-note">♪</span>
            <span className="art-note art-note--b">♫</span>
          </>
        );
      case "echo":
        return (
          <>
            <div className="art-echo-grid">
              <span className="art-echo-face art-echo-face--a"><BuddyFace type="tala" /></span>
              <span className="art-echo-face art-echo-face--b"><BuddyFace type="tiko" /></span>
              <span className="art-echo-face art-echo-face--c"><BuddyFace type="cat" /></span>
              <span className="art-echo-face art-echo-face--d"><BuddyFace type="owl" /></span>
            </div>
            <span className="art-note">♪</span>
            <span className="art-note art-note--b">♫</span>
          </>
        );
      case "storySteps":
        return (
          <>
            <div className="art-story-row">
              <span className="art-story-step"><i>1</i><ObjectIcon name="cloud" /></span>
              <span className="art-story-step art-story-step--b"><i>2</i><ObjectIcon name="rainbow" /></span>
              <span className="art-story-step art-story-step--c"><i>3</i><ObjectIcon name="sun" /></span>
            </div>
            <span className="art-sparkle art-sparkle--b">✦</span>
          </>
        );
      case "patternPath":
        return (
          <>
            <div className="art-pattern-row">
              <ObjectIcon name="apple" />
              <span>→</span>
              <ObjectIcon name="banana" />
              <span>→</span>
              <ObjectIcon name="apple" />
              <span>→</span>
              <b>?</b>
            </div>
            <span className="art-sparkle art-sparkle--a">✦</span>
          </>
        );
      case "musicMaker":
        return (
          <>
            <div className="art-music-friends">
              <span><BuddyFace type="tala" /></span>
              <span><BuddyFace type="tiko" /></span>
              <span><BuddyFace type="cat" /></span>
            </div>
            <div className="art-music-notes"><i>♪</i><i>♫</i><i>♪</i><i>♫</i></div>
          </>
        );
      case "stickerStudio":
        return (
          <>
            <div className="art-sticker-scene">
              <span className="art-sticker art-sticker--a"><ObjectIcon name="flower" /></span>
              <span className="art-sticker art-sticker--b"><BuddyFace type="tiko" /></span>
              <span className="art-sticker art-sticker--c"><ObjectIcon name="star" /></span>
              <span className="art-sticker art-sticker--d"><ObjectIcon name="heart" /></span>
            </div>
            <span className="art-sparkle art-sparkle--b">✦</span>
          </>
        );
      case "maze":
        return (
          <>
            <svg className="art-maze" viewBox="0 0 60 60" aria-hidden="true">
              <rect x="3" y="3" width="54" height="54" rx="8" fill="#e9f6d8" stroke="#6f8f4e" strokeWidth="4" />
              <path d="M18 3V33M18 45V57M33 15V45M33 15H45M45 27V57M3 33H12" fill="none" stroke="#6f8f4e" strokeWidth="4" strokeLinecap="round" />
              <path d="M10 10V40H26V22H40V50H51" fill="none" stroke="#f2b93b" strokeWidth="2.6" strokeDasharray="1 4" strokeLinecap="round" />
            </svg>
            <BeeMascot className="art-maze-bee" mood="happy" />
            <span className="art-maze-goal"><Picto id="flower" /></span>
          </>
        );
      case "beeFlight":
        return (
          <>
            <ObjectIcon name="cloud" className="art-cloud art-cloud--a" />
            <span className="art-fly-flower art-fly-flower--a"><Picto id="flower" /></span>
            <span className="art-fly-flower art-fly-flower--b"><Picto id="rose" /></span>
            <BeeMascot className="art-fly-bee" mood="talk" />
            <span className="art-fly-wave" aria-hidden="true"><i /><i /><i /></span>
          </>
        );
      case "cloudHop":
        return (
          <>
            <ObjectIcon name="cloud" className="art-cloud art-cloud--a" />
            <ObjectIcon name="cloud" className="art-cloud art-cloud--b" />
            <TikoMascot className="art-tiko" />
            <span className="art-mini-star art-mini-star--a">★</span>
            <span className="art-mini-star art-mini-star--b">★</span>
            <span className="art-mini-star art-mini-star--c">★</span>
          </>
        );
      case "coloring":
        return (
          <>
            <div className="art-palette">
              <i style={{ background: "#F48C8C" }} /><i style={{ background: "#F4BE58" }} /><i style={{ background: "#7FBF84" }} />
              <i style={{ background: "#6EAADF" }} /><i style={{ background: "#B49ADB" }} />
            </div>
            <ObjectIcon name="butterfly" className="art-object art-object--butterfly" />
            <span className="art-brush" aria-hidden="true" />
          </>
        );
      case "feedDino":
        return (
          <>
            <MunchMascot className="art-munch" />
            <ObjectIcon name="apple" className="art-food art-food--a" />
            <ObjectIcon name="pear" className="art-food art-food--b" />
          </>
        );
      case "balloons":
        return (
          <>
            <ObjectIcon name="balloon" className="art-balloon art-balloon--a" />
            <ObjectIcon name="balloon" className="art-balloon art-balloon--b" />
            <ObjectIcon name="balloon" className="art-balloon art-balloon--c" />
            <span className="art-confetti" />
          </>
        );
      case "shapeSorter":
        return (
          <>
            <div className="art-nest">
              <ShapeGlyph shape="circle" color="#F08A72" className="art-shape art-shape--a" />
              <ShapeGlyph shape="triangle" color="#F2BE50" className="art-shape art-shape--b" />
              <ShapeGlyph shape="star" color="#9A86DB" className="art-shape art-shape--c" />
            </div>
            <span className="art-sparkle art-sparkle--a">✦</span>
          </>
        );
      case "letterTrain":
        return (
          <div className="art-train">
            <span className="art-train-puff">●</span>
            <span className="art-train-puff art-train-puff--b">●</span>
            <span className="art-train-engine">
              <i className="art-train-cab"><b>A</b></i>
              <i className="art-train-boiler" />
              <i className="art-train-chimney" />
            </span>
            <span className="art-train-coal">B</span>
            <span className="art-train-wheel" /><span className="art-train-wheel art-train-wheel--b" /><span className="art-train-wheel art-train-wheel--c" />
          </div>
        );
      case "roboCode":
        return (
          <>
            <span className="art-path"><i>→</i><i>↓</i></span>
            <PipMascot className="art-pip" />
            <span className="art-mini-star art-mini-star--a">★</span>
          </>
        );
      case "mathRocket":
        return (
          <>
            <ObjectIcon name="rocket" className="art-object art-object--rocket" />
            <div className="art-sum"><b>2</b><span>+</span><b>1</b></div>
            <span className="art-mini-star art-mini-star--a">★</span>
            <span className="art-mini-star art-mini-star--b">★</span>
          </>
        );
      default:
        return fallback ? <Picto id={fallback} /> : null;
    }
  })();

  return <div className={`mission-art mission-art--${game} ${className ?? ""}`}>{art}</div>;
};

export default MissionArt;
