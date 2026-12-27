import React from "react";
import Icon, { LEGACY_ICON } from "./Icon";

const BASE = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

export type PlayIconName =
  | "gear" | "speaker-high-volume" | "muted-speaker" | "speaking-head"
  | "back-arrow" | "counterclockwise-arrows-button" | "right-arrow" | "left-arrow"
  | "play-button" | "glowing-star" | "sparkles" | "check-mark-button"
  | "cross-mark-button" | "pencil" | "crayon" | "input-latin-uppercase"
  | "input-numbers" | "keycap-1" | "keycap-2" | "keycap-3"
  | "speech-balloon" | "red-circle" | "blue-circle" | "yellow-circle" | "house" | "star-struck";

/**
 * Interface glyphs by their old names. Every name with a Babblebee icon is
 * drawn by <Icon>; the few remaining pictures (keycaps, colour dots) stay images.
 */
const PlayIcon: React.FC<{ name: PlayIconName; className?: string; size?: number }> = ({ name, className, size }) => {
  const mapped = LEGACY_ICON[name];
  if (mapped) {
    return (
      <span className={`play-icon play-icon--drawn${className ? ` ${className}` : ""}`} style={size ? { width: size, height: size } : undefined}>
        <Icon name={mapped} />
      </span>
    );
  }
  return (
    <img
      className={`play-icon${className ? ` ${className}` : ""}`}
      src={`${BASE}icons/play/${name}.svg`}
      alt=""
      draggable={false}
      style={size ? { width: size, height: size } : undefined}
    />
  );
};

export default PlayIcon;
