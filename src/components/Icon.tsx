import React from "react";

/**
 * Babblebee's own interface icons: chunky shapes with a warm ink outline in
 * the honey palette, drawn for this app (no emoji).
 */
export const INK = "#5A3E2E";
export const HONEY = "#F4B942";
export const CREAM = "#FFF6E3";
export const SAGE = "#8CC3A0";
export const CORAL = "#EE8C6E";
export const SKY = "#8EC3E0";
export const LILAC = "#B9A3DC";
export const ROSE = "#F2A7B8";

export type IconName =
  | "back" | "next" | "check" | "close" | "replay" | "speaker" | "mute" | "gear" | "play" | "home"
  | "bubble" | "sparkles" | "star" | "ear" | "mic" | "lock" | "pencil" | "numbers" | "letters"
  | "heart" | "gift" | "flame" | "trophy" | "sticker" | "honey" | "hive" | "drop" | "flower" | "book"
  | "blocks" | "puzzle" | "brush" | "leaf" | "music" | "eye" | "hand" | "wind" | "chart" | "family";

/** A line drawn twice: a wide ink stroke under a narrower coloured one. */
const Dual: React.FC<{ d: string; w?: number; color?: string }> = ({ d, w = 5, color = CREAM }) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 5} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const shape = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const gearPath = (() => {
  const teeth = 8, r1 = 18, r2 = 13.5, cx = 24, cy = 24;
  let d = "";
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a0 = ((i - 0.32) / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 0.32) / (teeth * 2)) * Math.PI * 2;
    d += `${i === 0 ? "M" : "L"}${(cx + r * Math.cos(a0)).toFixed(1)} ${(cy + r * Math.sin(a0)).toFixed(1)} L${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)} `;
  }
  return d + "Z";
})();

const starPath = (cx: number, cy: number, R: number, r: number) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r : R;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    d += `${i ? "L" : "M"}${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)} `;
  }
  return d + "Z";
};

const hexPath = (cx: number, cy: number, r: number) => {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    d += `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)} `;
  }
  return d + "Z";
};

const GLYPHS: Record<IconName, React.ReactNode> = {
  back: <Dual d="M21 12 L9 24 L21 36 M10 24 H38" w={6} />,
  next: <Dual d="M27 12 L39 24 L27 36 M38 24 H10" w={6} />,
  check: <Dual d="M10 25 L20 35 L38 14" w={7} />,
  close: <Dual d="M14 14 L34 34 M34 14 L14 34" w={6} />,
  replay: (
    <>
      <Dual d="M36 18 A14 14 0 1 0 38 28" w={5} color={SKY} />
      <Dual d="M38 9 V19 H28" w={5} color={SKY} />
    </>
  ),
  speaker: (
    <>
      <path d="M7 19 H15 L26 10 V38 L15 29 H7 Z" fill={HONEY} {...shape} />
      <Dual d="M32 18 Q36 24 32 30" w={3} color={SKY} />
      <Dual d="M37 13 Q44 24 37 35" w={3} color={SKY} />
    </>
  ),
  mute: (
    <>
      <path d="M7 19 H15 L26 10 V38 L15 29 H7 Z" fill="#D9CBB8" {...shape} />
      <Dual d="M32 19 L42 29 M42 19 L32 29" w={3} color={CORAL} />
    </>
  ),
  gear: (
    <>
      <path d={gearPath} fill={LILAC} {...shape} />
      <circle cx="24" cy="24" r="6" fill={CREAM} {...shape} />
    </>
  ),
  play: <path d="M15 9 Q12 8 12 12 V36 Q12 40 15 39 L38 26 Q41 24 38 22 Z" fill={CORAL} {...shape} />,
  home: (
    <>
      <path d="M7 24 L24 9 L41 24" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 22 L24 11 L37 22 V38 Q37 41 34 41 H14 Q11 41 11 38 Z" fill={HONEY} {...shape} />
      <path d="M7 24 L24 9 L41 24" fill="none" stroke={CORAL} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 41 V31 Q20 28 24 28 Q28 28 28 31 V41" fill="#B9774E" {...shape} />
    </>
  ),
  bubble: (
    <>
      <path d="M10 9 H38 Q43 9 43 14 V29 Q43 34 38 34 H22 L13 41 V34 H10 Q5 34 5 29 V14 Q5 9 10 9 Z" fill={CREAM} {...shape} />
      <circle cx="16" cy="21.5" r="2.6" fill={INK} /><circle cx="24" cy="21.5" r="2.6" fill={INK} /><circle cx="32" cy="21.5" r="2.6" fill={INK} />
    </>
  ),
  sparkles: (
    <>
      <path d="M20 6 Q22 18 32 20 Q22 22 20 34 Q18 22 8 20 Q18 18 20 6 Z" fill={HONEY} {...shape} />
      <path d="M36 28 Q37 34 42 35 Q37 36 36 42 Q35 36 30 35 Q35 34 36 28 Z" fill={CREAM} {...shape} />
    </>
  ),
  star: <path d={starPath(24, 25, 19, 9)} fill={HONEY} {...shape} />,
  ear: (
    <>
      <path d="M29 42 C21 44 17 38 17 32 C17 28 12 25 12 18 C12 10 18 5 25.5 5 C33.5 5 38 11 38 18.5 C38 25 32 28 32 33 C32 38 32 41 29 42 Z" fill="#F6C6A0" {...shape} />
      <path d="M20 18 C20 13 23 11 26 11 C29.5 11 31.5 13.5 31.5 17 C31.5 21 27 22 26 25" fill="none" {...shape} />
    </>
  ),
  mic: (
    <>
      <rect x="17" y="5" width="14" height="24" rx="7" fill={LILAC} {...shape} />
      <path d="M11 21 Q11 35 24 35 Q37 35 37 21" fill="none" {...shape} strokeWidth={3.5} />
      <path d="M24 35 V42 M16 42 H32" fill="none" {...shape} strokeWidth={3.5} />
    </>
  ),
  lock: (
    <>
      <path d="M16 21 V15 Q16 7 24 7 Q32 7 32 15 V21" fill="none" {...shape} strokeWidth={4} />
      <rect x="10" y="20" width="28" height="21" rx="6" fill={HONEY} {...shape} />
      <circle cx="24" cy="30" r="3" fill={INK} />
    </>
  ),
  pencil: (
    <>
      <path d="M9 39 L12 29 L32 9 Q34 7 36 9 L39 12 Q41 14 39 16 L19 36 Z" fill={HONEY} {...shape} />
      <path d="M9 39 L12 29 L19 36 Z" fill={CREAM} {...shape} />
      <path d="M29 12 L36 19" fill="none" {...shape} />
    </>
  ),
  numbers: (
    <>
      <rect x="5" y="11" width="38" height="26" rx="8" fill={SKY} {...shape} />
      <text x="24" y="31" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK} fontFamily="Fredoka, Nunito, sans-serif">123</text>
    </>
  ),
  letters: (
    <>
      <rect x="5" y="11" width="38" height="26" rx="8" fill={SAGE} {...shape} />
      <text x="24" y="31" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK} fontFamily="Fredoka, Nunito, sans-serif">Abc</text>
    </>
  ),
  heart: <path d="M24 41 C12 32 6 26 6 18 C6 12 10 8 15.5 8 C19.5 8 22.5 10.5 24 14 C25.5 10.5 28.5 8 32.5 8 C38 8 42 12 42 18 C42 26 36 32 24 41 Z" fill={ROSE} {...shape} />,
  gift: (
    <>
      <rect x="8" y="19" width="32" height="22" rx="4" fill={CORAL} {...shape} />
      <rect x="6" y="13" width="36" height="8" rx="3" fill={HONEY} {...shape} />
      <path d="M24 13 V41" fill="none" {...shape} />
      <path d="M24 13 C18 4 10 8 14 12 C16 14 21 13 24 13 C27 13 32 14 34 12 C38 8 30 4 24 13 Z" fill={CREAM} {...shape} />
    </>
  ),
  flame: (
    <>
      <path d="M24 43 C14 43 9 36 9 29 C9 20 17 16 18 6 C25 10 28 16 27 22 C30 20 31 17 31 14 C36 19 39 24 39 30 C39 37 33 43 24 43 Z" fill={CORAL} {...shape} />
      <path d="M24 43 C19 43 16 39 16 35 C16 30 21 28 22 23 C26 26 28 29 28 32 C29.5 31 30 30 30.5 29 C32 31 32 33 32 35 C32 39 29 43 24 43 Z" fill={HONEY} {...shape} strokeWidth={2} />
    </>
  ),
  trophy: (
    <>
      <path d="M14 8 H34 V20 Q34 30 24 30 Q14 30 14 20 Z" fill={HONEY} {...shape} />
      <path d="M14 12 H8 Q8 22 15 23 M34 12 H40 Q40 22 33 23" fill="none" {...shape} />
      <path d="M24 30 V36 M16 41 H32 V37 Q32 35 30 35 H18 Q16 35 16 37 Z" fill="#C98E4C" {...shape} />
    </>
  ),
  sticker: (
    <>
      <path d="M10 6 H38 Q42 6 42 10 V28 L28 42 H10 Q6 42 6 38 V10 Q6 6 10 6 Z" fill={CREAM} {...shape} />
      <path d="M42 28 H32 Q28 28 28 32 V42" fill="#EBD9BC" {...shape} />
      <path d={starPath(22, 22, 9, 4.2)} fill={HONEY} {...shape} strokeWidth={2.5} />
    </>
  ),
  honey: (
    <>
      <path d="M14 14 H34 Q40 22 40 30 Q40 42 24 42 Q8 42 8 30 Q8 22 14 14 Z" fill={HONEY} {...shape} />
      <rect x="12" y="7" width="24" height="8" rx="3" fill="#C98E4C" {...shape} />
      <path d="M14 25 Q16 29 19 25 Q21 31 24 25 Q27 29 30 25 Q32 28 34 25" fill="none" stroke="#FFE08A" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  hive: (
    <>
      <path d={hexPath(16, 17, 9)} fill={HONEY} {...shape} />
      <path d={hexPath(32, 17, 9)} fill="#F8CF6A" {...shape} />
      <path d={hexPath(24, 31, 9)} fill="#F8CF6A" {...shape} />
    </>
  ),
  drop: <path d="M24 5 C30 15 38 22 38 30 C38 38 32 43 24 43 C16 43 10 38 10 30 C10 22 18 15 24 5 Z" fill={HONEY} {...shape} />,
  flower: (
    <>
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="24" cy="13" rx="7" ry="9" fill={ROSE} {...shape} transform={`rotate(${r} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="6.5" fill={HONEY} {...shape} />
    </>
  ),
  book: (
    <>
      <path d="M24 12 Q16 7 6 9 V38 Q16 36 24 41 Q32 36 42 38 V9 Q32 7 24 12 Z" fill={CREAM} {...shape} />
      <path d="M24 12 V41" fill="none" {...shape} />
      <path d="M11 16 Q15 15 19 17 M11 22 Q15 21 19 23 M29 17 Q33 15 37 16 M29 23 Q33 21 37 22" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  blocks: (
    <>
      <rect x="6" y="24" width="17" height="17" rx="4" fill={SKY} {...shape} />
      <rect x="25" y="24" width="17" height="17" rx="4" fill={CORAL} {...shape} />
      <rect x="15.5" y="6" width="17" height="17" rx="4" fill={HONEY} {...shape} />
    </>
  ),
  puzzle: (
    <path d="M8 14 H18 Q16 6 22 6 Q28 6 26 14 H36 V24 Q44 22 44 28 Q44 34 36 32 V42 H26 Q28 35 22 35 Q16 35 18 42 H8 Z" fill={SAGE} {...shape} />
  ),
  brush: (
    <>
      <path d="M26 22 L38 8 Q41 6 42 9 Q43 11 40 13 L28 26" fill="#C98E4C" {...shape} />
      <path d="M27 21 L29 27 Q26 34 18 34 Q12 34 7 40 Q6 30 12 25 Q17 21 27 21 Z" fill={CORAL} {...shape} />
    </>
  ),
  leaf: (
    <>
      <path d="M8 40 Q6 12 40 8 Q42 36 14 38 Z" fill={SAGE} {...shape} />
      <path d="M10 38 Q20 26 32 16" fill="none" {...shape} />
    </>
  ),
  music: (
    <>
      <path d="M18 34 V10 L38 6 V30" fill="none" {...shape} strokeWidth={4} />
      <ellipse cx="13" cy="35" rx="6.5" ry="5" fill={LILAC} {...shape} />
      <ellipse cx="33" cy="31" rx="6.5" ry="5" fill={LILAC} {...shape} />
    </>
  ),
  eye: (
    <>
      <path d="M4 24 Q24 4 44 24 Q24 44 4 24 Z" fill={CREAM} {...shape} />
      <circle cx="24" cy="24" r="8" fill={SKY} {...shape} />
      <circle cx="24" cy="24" r="3" fill={INK} />
    </>
  ),
  hand: (
    <path d="M14 42 Q8 36 8 28 V20 Q8 17 11 17 Q14 17 14 20 V24 V10 Q14 7 17 7 Q20 7 20 10 V22 V8 Q20 5 23 5 Q26 5 26 8 V22 V10 Q26 7 29 7 Q32 7 32 10 V24 V16 Q32 13 35 13 Q38 13 38 16 V30 Q38 38 32 42 Z" fill="#F6C6A0" {...shape} />
  ),
  wind: (
    <>
      <Dual d="M6 18 H30 Q36 18 36 12 Q36 7 31 7" w={3.5} color={SKY} />
      <Dual d="M6 28 H38 Q43 28 43 33 Q43 38 38 38" w={3.5} color={SKY} />
    </>
  ),
  chart: (
    <>
      <rect x="6" y="6" width="36" height="36" rx="8" fill={CREAM} {...shape} />
      <rect x="13" y="24" width="6" height="12" rx="2" fill={SKY} {...shape} strokeWidth={2.5} />
      <rect x="21" y="18" width="6" height="18" rx="2" fill={SAGE} {...shape} strokeWidth={2.5} />
      <rect x="29" y="12" width="6" height="24" rx="2" fill={HONEY} {...shape} strokeWidth={2.5} />
    </>
  ),
  family: (
    <>
      <circle cx="16" cy="13" r="6" fill="#F6C6A0" {...shape} />
      <path d="M6 40 Q6 22 16 22 Q26 22 26 40 Z" fill={SKY} {...shape} />
      <circle cx="33" cy="20" r="5" fill="#F6C6A0" {...shape} />
      <path d="M25 40 Q25 28 33 28 Q41 28 41 40 Z" fill={HONEY} {...shape} />
    </>
  ),
};

/** Maps old icon names (PlayIcon / "play:" tokens) to the new set. */
export const LEGACY_ICON: Record<string, IconName> = {
  "speaker-high-volume": "speaker",
  "muted-speaker": "mute",
  "left-arrow": "back",
  "back-arrow": "back",
  "right-arrow": "next",
  "check-mark-button": "check",
  "cross-mark-button": "close",
  gear: "gear",
  "counterclockwise-arrows-button": "replay",
  "play-button": "play",
  house: "home",
  "speaking-head": "bubble",
  "speech-balloon": "bubble",
  sparkles: "sparkles",
  "glowing-star": "star",
  "star-struck": "star",
  pencil: "pencil",
  crayon: "brush",
  "input-numbers": "numbers",
  "input-latin-uppercase": "letters",
};

const Icon: React.FC<{ name: IconName; className?: string; title?: string }> = ({ name, className, title }) => (
  <svg className={`bb-icon ${className ?? ""}`} viewBox="0 0 48 48" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
    {GLYPHS[name]}
  </svg>
);

export default Icon;
