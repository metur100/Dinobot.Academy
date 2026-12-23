import React from "react";
import type { GameId } from "../../data/content";
import { puzzleImage } from "../../data/content";
import BuddyFace from "./BuddyFace";
import ObjectIcon from "./ObjectIcon";
import ShapeGlyph from "./ShapeGlyph";
import { MunchMascot, PipMascot, TikoMascot } from "./Mascots";

/** Small, hand-built cover scenes for the game cards. No photo or licensed art. */
const MissionArt: React.FC<{ game: GameId; className?: string }> = ({ game, className }) => {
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
      case "syllable":
        return (
          <>
            <ObjectIcon name="flower" className="art-object art-object--flower" />
            <div className="art-beats"><i /><i /><i /></div>
            <span className="art-clap">♡</span>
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
        return null;
    }
  })();

  return <div className={`mission-art mission-art--${game} ${className ?? ""}`}>{art}</div>;
};

export default MissionArt;
