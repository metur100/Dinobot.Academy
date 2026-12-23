import React from "react";
import type { ShapeId } from "../../data/content";

const SHAPE_PATHS: Record<ShapeId, string> = {
  circle: "M100 21a79 79 0 100 158 79 79 0 000-158z",
  square: "M34 30h132a10 10 0 0110 10v120a10 10 0 01-10 10H34a10 10 0 01-10-10V40a10 10 0 0110-10z",
  triangle: "M100 24l80 140H20L100 24z",
  star: "M100 18l24 49 54 8-39 38 9 54-48-25-48 25 9-54-39-38 54-8 24-49z",
  heart: "M100 169C64 142 24 113 29 72 33 40 72 32 100 63c28-31 67-23 71 9 5 41-35 70-71 97z",
  diamond: "M100 19l78 81-78 81-78-81 78-81z",
  oval: "M100 38C140 38 172 66 172 100S140 162 100 162 28 134 28 100 60 38 100 38z",
  rectangle: "M30 49h140a12 12 0 0112 12v78a12 12 0 01-12 12H30a12 12 0 01-12-12V61a12 12 0 0112-12z",
  pentagon: "M100 21l84 61-32 99H48L16 82 100 21z",
  hexagon: "M100 20l69 40v80l-69 40-69-40V60l69-40z",
  cross: "M74 25h52v49h49v52h-49v49H74v-49H25V74h49V25z",
};

const ShapeGlyph: React.FC<{
  shape: ShapeId;
  color?: string;
  outline?: boolean;
  className?: string;
  stroke?: string;
}> = ({ shape, color = "#F4A261", outline = false, className, stroke = "#594A3C" }) => (
  <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
    <path
      d={SHAPE_PATHS[shape]}
      fill={outline ? "none" : color}
      stroke={outline ? stroke : stroke}
      strokeWidth={outline ? 12 : 7}
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeDasharray={outline ? "1 16" : undefined}
      opacity={outline ? 0.55 : 1}
      transform={outline ? "translate(100 100) scale(.78) translate(-100 -100)" : undefined}
    />
    {!outline && (
      <path
        d={SHAPE_PATHS[shape]}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity=".28"
        transform="translate(100 100) scale(.82) translate(-100 -100)"
      />
    )}
  </svg>
);

export default ShapeGlyph;
