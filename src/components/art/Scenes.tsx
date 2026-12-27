import React from "react";
import { INK } from "../Icon";

export type SceneId = "land" | "sea" | "sky" | "farm" | "ocean";

const line = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/**
 * Small painted places for sorting baskets: the child sorts *into a place*
 * (a meadow, the sea, the sky), not onto another picture of a vehicle.
 */
const SCENES: Record<SceneId, React.ReactNode> = {
  land: (
    <>
      <rect width="120" height="90" fill="#DDEFF5" />
      <circle cx="96" cy="20" r="10" fill="#F8CF6A" {...line} />
      <path d="M-5 60 Q30 38 62 56 Q92 40 125 54 V400 H-5 Z" fill="#A9D28D" {...line} />
      <path d="M-5 72 Q40 60 125 70 V400 H-5 Z" fill="#8CC07A" {...line} />
      <path d="M40 95 Q52 74 70 64 L78 64 Q66 76 62 95 Z" fill="#E3C79C" {...line} />
      <path d="M22 58 V46" {...line} strokeWidth={3} />
      <circle cx="22" cy="40" r="9" fill="#7DB36B" {...line} />
      <path d="M98 64 L104 58 L110 64 V72 H98 Z" fill="#F2A07F" {...line} />
    </>
  ),
  sea: (
    <>
      <rect width="120" height="90" fill="#DCEFF7" />
      <circle cx="98" cy="18" r="8" fill="#F8CF6A" {...line} />
      {[[40, "#8EC6E2"], [58, "#6FB1D6"], [76, "#5A9FC8"]].map(([y, color]) => (
        <g key={y as number}>
          <path d={`M-5 ${y} Q10 ${(y as number) - 6} 25 ${y} T55 ${y} T85 ${y} T125 ${y} V400 H-5 Z`} fill={color as string} />
          <path d={`M-5 ${y} Q10 ${(y as number) - 6} 25 ${y} T55 ${y} T85 ${y} T125 ${y}`} fill="none" {...line} />
        </g>
      ))}
      <path d="M14 66 Q18 62 22 66" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M86 48 Q90 44 94 48" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  sky: (
    <>
      <rect width="120" height="90" fill="#BFE0F2" />
      <circle cx="94" cy="24" r="12" fill="#F8CF6A" {...line} />
      <path d="M14 34 Q14 24 24 24 Q28 14 40 18 Q50 14 52 26 Q60 27 59 34 Z" fill="#fff" {...line} />
      <path d="M60 66 Q60 57 69 57 Q73 48 84 52 Q93 49 95 59 Q103 60 102 66 Z" fill="#fff" {...line} />
      <path d="M10 76 Q10 70 16 70 Q19 64 26 67 Q32 65 33 71 Q38 72 37 76 Z" fill="#fff" {...line} />
      <path d="M70 30 Q74 27 78 30 M80 36 Q83 34 86 36" fill="none" {...line} strokeWidth={2} />
    </>
  ),
  farm: (
    <>
      <rect width="120" height="90" fill="#E6F1E2" />
      <path d="M-5 58 Q60 46 125 58 V400 H-5 Z" fill="#A9D28D" {...line} />
      <path d="M70 58 V34 L86 22 L102 34 V58 Z" fill="#E98A6C" {...line} />
      <path d="M80 58 V44 H92 V58" fill="#F6E1C3" {...line} />
      <path d="M80 44 L92 58 M92 44 L80 58" {...line} strokeWidth={1.8} />
      <path d="M6 62 V76 M20 61 V76 M34 60 V76 M48 60 V76 M2 66 H52 M2 72 H52" fill="none" stroke="#B9875A" strokeWidth={3} strokeLinecap="round" />
      <circle cx="24" cy="20" r="9" fill="#F8CF6A" {...line} />
    </>
  ),
  ocean: (
    <>
      <rect width="120" height="90" fill="#6FB1D6" />
      <path d="M-5 80 Q30 70 60 80 T125 78 V400 H-5 Z" fill="#E8D3A8" {...line} />
      <path d="M18 80 Q14 66 20 56 M22 80 Q28 68 24 60" fill="none" stroke="#6FA968" strokeWidth={4} strokeLinecap="round" />
      <path d="M96 80 Q100 64 94 54" fill="none" stroke="#6FA968" strokeWidth={4} strokeLinecap="round" />
      <circle cx="70" cy="40" r="3" fill="none" stroke="#E8F6FF" strokeWidth={2} />
      <circle cx="76" cy="30" r="2" fill="none" stroke="#E8F6FF" strokeWidth={2} />
      <circle cx="44" cy="48" r="2.5" fill="none" stroke="#E8F6FF" strokeWidth={2} />
    </>
  ),
};

export const isScene = (id: string): id is SceneId => id in SCENES;

/** Where the picture sits in a tall basket, and the colour that fills the rest. */
const LAYOUT: Record<SceneId, { align: string; bg: string }> = {
  land: { align: "xMidYMax", bg: "#DDEFF5" },
  sea: { align: "xMidYMin", bg: "#5A9FC8" },
  sky: { align: "xMidYMid", bg: "#BFE0F2" },
  farm: { align: "xMidYMax", bg: "#E6F1E2" },
  ocean: { align: "xMidYMax", bg: "#6FB1D6" },
};

const Scene: React.FC<{ id: SceneId; className?: string }> = ({ id, className }) => (
  <span className={`bb-scene ${className ?? ""}`} style={{ background: LAYOUT[id].bg }} aria-hidden="true">
    <svg viewBox="0 0 120 90" preserveAspectRatio={`${LAYOUT[id].align} meet`} focusable="false">
      {SCENES[id]}
    </svg>
  </span>
);

export default Scene;
