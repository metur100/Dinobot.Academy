import React, { useId } from "react";
import { CORAL, HONEY, INK, ROSE } from "../Icon";

export type BeeMood = "happy" | "talk" | "cheer" | "think" | "sleep" | "tongue" | "kiss" | "shush";

const STRIPE = "#8A5A3B";
const WING = "#E3F2F8";

/**
 * Bibi, the Babblebee mascot: a round honeybee drawn for this app.
 * Moods change the eyes and mouth; wings flutter through CSS.
 */
export const BeeMascot: React.FC<{ mood?: BeeMood; className?: string; style?: React.CSSProperties }> = ({ mood = "happy", className, style }) => {
  const clip = `bee-${useId().replace(/:/g, "")}`;
  const line = { stroke: INK, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const closedEyes = mood === "cheer" || mood === "sleep";
  return (
    <svg className={`bee bee--${mood} ${className ?? ""}`} style={style} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}><circle cx="60" cy="70" r="36" /></clipPath>
      </defs>
      <g className="bee-wings">
        <ellipse className="bee-wing bee-wing--l" cx="30" cy="40" rx="18" ry="12" transform="rotate(-28 30 40)" fill={WING} {...line} />
        <ellipse className="bee-wing bee-wing--r" cx="90" cy="40" rx="18" ry="12" transform="rotate(28 90 40)" fill={WING} {...line} />
      </g>
      <g className="bee-antennae" fill="none" {...line}>
        <path d="M49 36 Q43 20 35 16" />
        <path d="M71 36 Q77 20 85 16" />
      </g>
      <circle cx="35" cy="16" r="5.5" fill={CORAL} {...line} />
      <circle cx="85" cy="16" r="5.5" fill={CORAL} {...line} />
      {mood === "cheer" && (
        <g fill="none" {...line} strokeWidth={4}>
          <path d="M26 74 Q14 66 12 52" />
          <path d="M94 74 Q106 66 108 52" />
        </g>
      )}
      <circle cx="60" cy="70" r="36" fill={HONEY} />
      <g clipPath={`url(#${clip})`}>
        <rect x="20" y="86" width="80" height="9" fill={STRIPE} />
        <rect x="20" y="100" width="80" height="12" fill={STRIPE} />
        <ellipse cx="48" cy="46" rx="16" ry="9" fill="#FFE08A" opacity="0.75" />
      </g>
      <circle cx="60" cy="70" r="36" fill="none" {...line} strokeWidth={3.6} />
      {closedEyes ? (
        <g fill="none" {...line}>
          {mood === "cheer" ? <><path d="M40 64 Q47 56 54 64" /><path d="M66 64 Q73 56 80 64" /></> : <><path d="M40 62 Q47 67 54 62" /><path d="M66 62 Q73 67 80 62" /></>}
        </g>
      ) : (
        <g className="bee-eyes">
          <ellipse cx="47" cy="61" rx="8" ry="9" fill="#fff" {...line} strokeWidth={2.6} />
          <ellipse cx="73" cy="61" rx="8" ry="9" fill="#fff" {...line} strokeWidth={2.6} />
          <circle className="bee-pupil" cx={mood === "think" ? 49 : 48} cy={mood === "think" ? 58 : 63} r="4.6" fill={INK} />
          <circle className="bee-pupil" cx={mood === "think" ? 75 : 72} cy={mood === "think" ? 58 : 63} r="4.6" fill={INK} />
          <circle cx="46.5" cy="60.5" r="1.7" fill="#fff" />
          <circle cx="70.5" cy="60.5" r="1.7" fill="#fff" />
        </g>
      )}
      <ellipse cx="37" cy="74" rx="6" ry="4" fill={ROSE} opacity="0.9" />
      <ellipse cx="83" cy="74" rx="6" ry="4" fill={ROSE} opacity="0.9" />
      {mood === "talk" ? (
        <path className="bee-mouth bee-mouth--talk" d="M52 73 Q60 71 68 73 Q67 84 60 84 Q53 84 52 73 Z" fill="#B5523E" {...line} strokeWidth={2.8} />
      ) : mood === "cheer" ? (
        <path d="M49 72 Q60 70 71 72 Q69 86 60 86 Q51 86 49 72 Z" fill="#B5523E" {...line} strokeWidth={2.8} />
      ) : mood === "think" ? (
        <path d="M54 77 Q60 75 66 77" fill="none" {...line} />
      ) : mood === "sleep" ? (
        <ellipse cx="60" cy="78" rx="3.5" ry="3" fill="#B5523E" {...line} strokeWidth={2.4} />
      ) : mood === "tongue" ? (
        <>
          <path d="M50 72 Q60 70 70 72 Q69 80 60 80 Q51 80 50 72 Z" fill="#B5523E" {...line} strokeWidth={2.8} />
          <path d="M53 76 Q53 89 60 89 Q67 89 67 76 Z" fill="#F08E9A" {...line} strokeWidth={2.6} />
          <path d="M60 78 V85" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
        </>
      ) : mood === "kiss" ? (
        <>
          <ellipse cx="60" cy="77" rx="5.5" ry="5" fill="#E9737F" {...line} strokeWidth={2.6} />
          <path d="M92 44 C88 38 96 35 97 41 C98 35 106 38 102 44 L97 49 Z" fill={ROSE} {...line} strokeWidth={2.2} />
        </>
      ) : mood === "shush" ? (
        <>
          <ellipse cx="60" cy="77" rx="5" ry="4.5" fill="#B5523E" {...line} strokeWidth={2.6} />
          <rect x="55.5" y="64" width="9" height="26" rx="4.5" fill="#F6C6A0" {...line} strokeWidth={2.6} />
        </>
      ) : (
        <path d="M51 73 Q60 82 69 73" fill="none" {...line} />
      )}
    </svg>
  );
};

/** Just the honeycomb-framed bee head, for the brand tile and app icon. */
export const BeeBadge: React.FC<{ className?: string }> = ({ className }) => (
  <span className={`bee-badge ${className ?? ""}`}><BeeMascot /></span>
);

export default BeeMascot;
