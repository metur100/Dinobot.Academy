import React from "react";
import type { StoryId } from "../../data/content";
import { STORIES } from "../../data/content";
import BuddyFace from "./BuddyFace";
import ObjectIcon from "./ObjectIcon";

/** Original layered vector illustrations for the eight sequence stories. */
const StoryArt: React.FC<{ id: StoryId; step: number; className?: string }> = ({ id, step, className }) => {
  const palette = STORIES.find((s) => s.id === id)?.palette ?? ["#FFF3DA", "#FFF3DA", "#FFF3DA"];
  const content = (() => {
    switch (id) {
      case "plant":
        if (step === 0) return <><span className="story-soil" /><span className="story-seed" /></>;
        if (step === 1) return <><span className="story-soil" /><span className="story-sprout"><i /><i /></span></>;
        return <><span className="story-soil" /><ObjectIcon name="flower" className="story-icon story-icon--big" /></>;
      case "butterfly":
        if (step === 0) return <><span className="story-leaf" /><span className="story-egg" /></>;
        if (step === 1) return <><span className="story-leaf" /><span className="story-caterpillar"><i /><i /><i /><i /></span></>;
        return <ObjectIcon name="butterfly" className="story-icon story-icon--big" />;
      case "chick":
        if (step === 0) return <span className="story-egg" />;
        if (step === 1) return <span className="story-chick"><i /><b /></span>;
        return <ObjectIcon name="rooster" className="story-icon story-icon--big" />;
      case "rain":
        if (step === 0) return <ObjectIcon name="cloud" className="story-icon story-icon--cloud" />;
        if (step === 1) return <><ObjectIcon name="cloud" className="story-icon story-icon--cloud" /><span className="story-rain"><i /><i /><i /><i /><i /></span></>;
        return <ObjectIcon name="rainbow" className="story-icon story-icon--big" />;
      case "bathdog":
        return (
          <span className="story-dog-wrap">
            <BuddyFace type="dog" />
            {step === 0 && <><i className="story-mud story-mud--a" /><i className="story-mud story-mud--b" /><i className="story-mud story-mud--c" /></>}
            {step === 1 && <span className="story-bubbles"><i /><i /><i /><i /><i /><i /></span>}
            {step === 2 && <span className="story-sparkles" aria-hidden="true"><i>✦</i><i>✦</i><i>✦</i></span>}
          </span>
        );
      case "cake":
        if (step === 0) return <span className="story-ingredients"><ObjectIcon name="apple" /><ObjectIcon name="pear" /><ObjectIcon name="banana" /></span>;
        if (step === 1) return <span className="story-bowl"><i /><b /><em /></span>;
        return <ObjectIcon name="cake" className="story-icon story-icon--big" />;
      case "appletree":
        if (step === 0) return <><span className="story-soil" /><span className="story-seed" /></>;
        if (step === 1) return <><span className="story-soil" /><span className="story-sprout"><i /><i /></span></>;
        return <span className="story-tree-wrap"><ObjectIcon name="tree" className="story-icon story-icon--tree" /><span className="story-apples"><i /><i /><i /></span></span>;
      case "daynight":
        if (step === 0) return <span className="story-sun-wrap"><ObjectIcon name="sun" className="story-icon story-icon--sun" /></span>;
        if (step === 1) return <><span className="story-sun-wrap story-sun-wrap--low"><ObjectIcon name="sun" className="story-icon story-icon--sun" /></span><span className="story-hills" /></>;
        return <><span className="story-stars" aria-hidden="true"><i>✦</i><i>✦</i><i>✦</i></span><ObjectIcon name="moon" className="story-icon story-icon--moon" /></>;
      default:
        return null;
    }
  })();

  return (
    <div className={`story-art story-art--${id} ${className ?? ""}`} style={{ background: palette[Math.max(0, Math.min(2, step))] }}>
      {content}
    </div>
  );
};

export default StoryArt;
