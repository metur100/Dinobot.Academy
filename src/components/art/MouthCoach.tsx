import React from "react";
import type { MouthMove } from "../../data/speech";

const INK = "#594A3C";

type Shape = "smile" | "kiss" | "open" | "closed" | "puff" | "tongue" | "teeth" | "roar";
type Tongue = "up" | "down" | "left" | "right" | "mid" | "tl" | "tr" | "bl" | "br";

/** Which mouth shape and tongue position a move shows on a given beat. */
function poseFor(move: MouthMove, beat: number): { shape: Shape; tongue?: Tongue } {
  switch (move) {
    case "smile": return { shape: "smile" };
    case "kiss": return { shape: "kiss" };
    case "smilekiss": return { shape: beat % 2 ? "kiss" : "smile" };
    case "open": return { shape: "open" };
    case "puff": return { shape: "puff" };
    case "up": return { shape: "tongue", tongue: "up" };
    case "down": return { shape: "tongue", tongue: "down" };
    case "side": return { shape: "tongue", tongue: beat % 2 ? "right" : "left" };
    case "lick": return { shape: "tongue", tongue: (["tl", "tr", "br", "bl"] as Tongue[])[beat % 4] };
    case "horse": return { shape: "open", tongue: beat % 2 ? "up" : "mid" };
    case "snake": return { shape: "teeth" };
    case "bee": return { shape: "teeth" };
    case "lion": return { shape: "roar" };
    case "cow": return { shape: beat % 2 ? "kiss" : "closed" };
    default: return { shape: "smile" };
  }
}

const TONGUE_POS: Record<Tongue, string> = {
  mid: "translate(0px, 0px)",
  up: "translate(0px, -30px)",
  down: "translate(0px, 30px)",
  left: "translate(-34px, 2px) rotate(16deg)",
  right: "translate(34px, 2px) rotate(-16deg)",
  tl: "translate(-24px, -20px) rotate(24deg)",
  tr: "translate(24px, -20px) rotate(-24deg)",
  br: "translate(24px, 20px) rotate(24deg)",
  bl: "translate(-24px, 20px) rotate(-24deg)",
};

/**
 * Big friendly coach face that demonstrates lip and tongue moves.
 * Poses change on each beat; CSS transitions make the movement smooth.
 */
const MouthCoach: React.FC<{ move: MouthMove; beat: number; active: boolean; className?: string }> = ({ move, beat, active, className }) => {
  const { shape, tongue } = poseFor(move, active ? beat : 0);
  const puffed = shape === "puff";
  return (
    <svg viewBox="0 0 240 240" className={`bb-coach bb-coach--${shape}${active ? " is-active" : ""} ${className ?? ""}`} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="coachFace" cx="40%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#FFE9A8" />
          <stop offset="100%" stopColor="#F8C94F" />
        </radialGradient>
        <clipPath id="coachMouthClip"><ellipse cx="120" cy="160" rx="34" ry="26" /></clipPath>
      </defs>
      <ellipse cx="120" cy="228" rx="70" ry="9" fill={INK} opacity=".1" />
      {/* antennae: Babblebee's little helper */}
      <g stroke={INK} strokeWidth="7" strokeLinecap="round" fill="none">
        <path d="M92 40 Q80 18 66 14" />
        <path d="M148 40 Q160 18 174 14" />
      </g>
      <circle cx="64" cy="13" r="10" fill="#F08A72" stroke={INK} strokeWidth="6" />
      <circle cx="176" cy="13" r="10" fill="#F08A72" stroke={INK} strokeWidth="6" />
      <circle cx="120" cy="128" r="96" fill="url(#coachFace)" stroke={INK} strokeWidth="8" />
      {/* eyes with blink */}
      <g className="bb-coach-eyes">
        <ellipse cx="86" cy="104" rx="16" ry="19" fill="#fff" stroke={INK} strokeWidth="5" />
        <ellipse cx="154" cy="104" rx="16" ry="19" fill="#fff" stroke={INK} strokeWidth="5" />
        <circle cx="89" cy="108" r="8" fill="#3F3A4A" />
        <circle cx="151" cy="108" r="8" fill="#3F3A4A" />
        <circle cx="92" cy="104" r="3" fill="#fff" />
        <circle cx="154" cy="104" r="3" fill="#fff" />
      </g>
      <path d="M70 78 Q86 70 100 78" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M140 78 Q154 70 170 78" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* nose: the tongue aims here when it goes up */}
      <ellipse cx="120" cy="128" rx="8" ry="6" fill="#E9A14A" />
      {/* cheeks puff up like a balloon */}
      <circle className="bb-coach-cheek" cx={puffed ? 58 : 66} cy="150" r={puffed ? 26 : 13} fill="#EE969C" opacity={puffed ? 0.75 : 0.55} />
      <circle className="bb-coach-cheek" cx={puffed ? 182 : 174} cy="150" r={puffed ? 26 : 13} fill="#EE969C" opacity={puffed ? 0.75 : 0.55} />

      {/* mouth shapes */}
      <g className="bb-coach-mouth">
        {shape === "smile" && (
          <>
            <path d="M78 150 Q120 204 162 150 Q120 168 78 150 Z" fill="#7A2E3E" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
            <path d="M88 156 Q120 166 152 156 L150 162 Q120 172 90 162 Z" fill="#fff" />
          </>
        )}
        {shape === "teeth" && (
          <>
            <path d="M84 150 Q120 184 156 150 Q120 160 84 150 Z" fill="#7A2E3E" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
            <rect x="92" y="152" width="56" height="12" rx="4" fill="#fff" />
            <line x1="92" y1="158" x2="148" y2="158" stroke="#E8DDD2" strokeWidth="2" />
          </>
        )}
        {shape === "kiss" && (
          <>
            <ellipse cx="120" cy="160" rx="16" ry="18" fill="#E46A7B" stroke={INK} strokeWidth="6" />
            <ellipse cx="120" cy="160" rx="6" ry="8" fill="#7A2E3E" />
          </>
        )}
        {(shape === "closed" || shape === "puff") && (
          <path d={puffed ? "M108 160 Q120 166 132 160" : "M98 158 Q120 170 142 158"} stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
        )}
        {(shape === "open" || shape === "tongue" || shape === "roar") && (
          <>
            <ellipse cx="120" cy="160" rx={shape === "roar" ? 38 : 34} ry={shape === "tongue" ? 22 : shape === "roar" ? 34 : 28} fill="#7A2E3E" stroke={INK} strokeWidth="6" />
            {shape !== "tongue" && (
              <g clipPath="url(#coachMouthClip)">
                <ellipse className="bb-coach-tongue-in" cx="120" cy="180" rx="22" ry="14" fill="#F08A9A" style={{ transform: tongue === "up" ? "translateY(-26px)" : undefined }} />
              </g>
            )}
            {shape === "roar" && <path d="M92 138 L100 150 L108 138 M132 138 L140 150 L148 138" fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />}
          </>
        )}
        {shape === "tongue" && tongue && (
          <g className="bb-coach-tongue" style={{ transform: TONGUE_POS[tongue], transformOrigin: "120px 160px" }}>
            <rect x="104" y="146" width="32" height="36" rx="16" fill="#F27C90" stroke={INK} strokeWidth="5" />
            <line x1="120" y1="154" x2="120" y2="172" stroke="#D85F74" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};

export default MouthCoach;
