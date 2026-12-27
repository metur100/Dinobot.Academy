import React, { useId } from "react";

export type ToucanMood = "happy" | "talk" | "cheer" | "think" | "sleep";

const INK = "#2E2440";

/**
 * Tiko, the Tikitoo toucan: the same face as the app icon, drawn as a mascot.
 * Moods change eyes and beak; blinking, the jaw and head tilts run in CSS (cozy.css, "alive" section).
 */
export const ToucanMascot: React.FC<{ mood?: ToucanMood; className?: string; style?: React.CSSProperties }> = ({ mood = "happy", className, style }) => {
  const u = useId().replace(/:/g, "");
  const line = { stroke: INK, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const thin = { ...line, strokeWidth: 2.3 };
  const closed = mood === "cheer" || mood === "sleep";
  const look = mood === "think" ? { x: 1.5, y: -3 } : { x: 2, y: 1.5 };
  const upper = "M55 54 C66 34 100 34 117 66 C120 72 116 78 108 76 C94 72 76 68 60 72 Z";
  return (
    <svg className={`tk tk--${mood} ${className ?? ""}`} style={style} viewBox="4 4 116 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${u}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF06A" /><stop offset=".45" stopColor="#FFB534" /><stop offset="1" stopColor="#FF6B3D" />
        </linearGradient>
        <linearGradient id={`${u}l`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FF9A3A" /><stop offset="1" stopColor="#F0503F" />
        </linearGradient>
        <radialGradient id={`${u}h`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#55639A" /><stop offset="1" stopColor="#2A3157" />
        </radialGradient>
        <radialGradient id={`${u}c`} cx=".4" cy=".35" r=".75">
          <stop offset="0" stopColor="#FFFBE6" /><stop offset="1" stopColor="#FFE08A" />
        </radialGradient>
        <clipPath id={`${u}u`}><path d={upper} /></clipPath>
        <clipPath id={`${u}k`}><circle cx="46" cy="52" r="32.4" /></clipPath>
      </defs>
      <g className="tk-head">
        <g className="tk-tuft">
          <path d="M40 15 Q44 4 52 8 Q50 14 46 18 Z" fill="#2A3157" {...thin} />
          <path d="M47 16 Q55 7 61 13 Q56 17 51 20 Z" fill="#2A3157" {...thin} />
        </g>
        <circle cx="46" cy="52" r="34" fill={`url(#${u}h)`} {...line} />
        <g clipPath={`url(#${u}k)`}><ellipse cx="42" cy="84" rx="30" ry="20" fill={`url(#${u}c)`} /></g>
        <circle cx="31" cy="45" r="13" fill="#7FDDF0" />
        <circle cx="56" cy="43" r="13" fill="#7FDDF0" />
        {closed ? (
          <g fill="none" {...line} strokeWidth={3.4}>
            {mood === "cheer"
              ? <><path d="M23 48 Q31 38 39 48" /><path d="M48 46 Q56 36 64 46" /></>
              : <><path d="M23 45 Q31 51 39 45" /><path d="M48 43 Q56 49 64 43" /></>}
          </g>
        ) : (
          <g className="tk-eyes">
            <circle cx="31.5" cy="45.5" r="9.8" fill="#fff" {...thin} />
            <circle cx="56.5" cy="43.5" r="9.8" fill="#fff" {...thin} />
            <g className="tk-pupils">
              <circle cx={31.5 + look.x} cy={45.5 + look.y} r="6.6" fill="#22193A" />
              <circle cx={56.5 + look.x} cy={43.5 + look.y} r="6.6" fill="#22193A" />
              <circle cx={29 + look.x} cy={42.5 + look.y} r="2.6" fill="#fff" />
              <circle cx={54 + look.x} cy={40.5 + look.y} r="2.6" fill="#fff" />
            </g>
          </g>
        )}
        <ellipse cx="22" cy="62" rx="6" ry="3.8" fill="#FF8FAB" opacity=".9" />
        {/* lower beak: the jaw opens for talking and cheering */}
        <g className="tk-jaw">
          <path d="M60 71 C74 69 90 73 104 77 C98 92 74 96 61 85 Z" fill={`url(#${u}l)`} {...line} />
          <path d="M66 76 C76 78 86 80 94 80" fill="none" stroke="#C7362F" strokeWidth="2.4" strokeLinecap="round" opacity=".5" />
        </g>
        <path d={upper} fill={`url(#${u}b)`} />
        <g clipPath={`url(#${u}u)`}>
          <path d="M104 40 L124 40 L124 84 L100 84 Q110 64 104 40 Z" fill="#F0453F" />
          <path d="M64 46 C76 37 96 40 108 54" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity=".7" />
        </g>
        <path d={upper} fill="none" {...line} />
        <path d="M56 68 Q59 74 65 71" fill="none" {...line} />
      </g>
    </svg>
  );
};

export default ToucanMascot;
