import React from "react";

const BASE = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

export type PlayIconName =
  | "gear" | "speaker-high-volume" | "muted-speaker" | "speaking-head"
  | "back-arrow" | "counterclockwise-arrows-button" | "right-arrow" | "left-arrow"
  | "play-button" | "glowing-star" | "sparkles" | "check-mark-button"
  | "cross-mark-button" | "pencil" | "crayon" | "input-latin-uppercase"
  | "input-numbers" | "keycap-1" | "keycap-2" | "keycap-3"
  | "speech-balloon" | "red-circle" | "blue-circle" | "yellow-circle" | "house" | "star-struck";

/**
 * Colourful Fluent Emoji interface glyphs. The old 2px line icons are kept
 * only inside dense secondary controls; primary buttons use these bold pictures.
 */
const PlayIcon: React.FC<{ name: PlayIconName; className?: string; size?: number }> = ({ name, className, size }) => (
  <img
    className={`play-icon${className ? ` ${className}` : ""}`}
    src={`${BASE}icons/play/${name}.svg`}
    alt=""
    draggable={false}
    style={size ? { width: size, height: size } : undefined}
  />
);

export default PlayIcon;
