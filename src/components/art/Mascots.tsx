import React from "react";
import { BeeMascot } from "./Bee";

const INK = "#594A3C";

/** The old Tala (star) and Tiko (owl) roles are now played by Bibi the bee. */
export const TalaMascot: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <BeeMascot className={className} style={style} mood="happy" />
);

export const TikoMascot: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <BeeMascot className={className} style={style} mood="cheer" />
);

/** Tiny app mark: Tala and Tiko peeking out of a sky-blue rounded tile. */
export const BrandMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
    <rect x="2" y="2" width="60" height="60" rx="20" fill="#7CC8E0" />
    <circle cx="34" cy="20" r="8" fill="#FFF7E6" opacity=".9" />
    <path d="M15 35 L19.5 45 L30 46.5 L22.4 53.5 L24.3 64 L15 58.6 L5.7 64 L7.6 53.5 L0 46.5 L10.5 45Z" fill="#F8CD62" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" transform="translate(5 -9) scale(.86)" />
    <circle cx="45" cy="39" r="18" fill="#7CD3BF" stroke={INK} strokeWidth="3" />
    <path d="M32 28 L35 20 L39 30 M58 28 L55 20 L51 30" fill="#6FC2AD" stroke={INK} strokeWidth="2.7" strokeLinejoin="round" />
    <circle cx="39" cy="38" r="5" fill="#FFFDF6" />
    <circle cx="51" cy="38" r="5" fill="#FFFDF6" />
    <circle cx="40" cy="39" r="2.4" fill="#3F3A4A" />
    <circle cx="50" cy="39" r="2.4" fill="#3F3A4A" />
    <path d="M45 42 L41.5 46 L45 49.5 L48.5 46Z" fill="#EFA155" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
    <path d="M39 51 Q44 55 49 51" fill="none" stroke={INK} strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

/** Munch — a round little plant-eating dino with a big appetite. */
export const MunchMascot: React.FC<{
  className?: string;
  style?: React.CSSProperties;
  chomp?: boolean;
  bodyColor?: string;
  bellyColor?: string;
  spikeColor?: string;
}> = ({ className, style, chomp = false, bodyColor = "#8CC98E", bellyColor = "#BEE3AB", spikeColor = "#F4B768" }) => (
  <svg viewBox="0 0 280 250" className={className} style={style} aria-hidden="true" focusable="false">
    <ellipse cx="140" cy="233" rx="94" ry="10" fill={INK} opacity=".11" />
    {/* tail */}
    <path d="M210 187 Q244 182 252 151 Q231 156 211 169Z" fill={bodyColor} stroke={INK} strokeWidth="8" strokeLinejoin="round" />
    {/* back spikes */}
    <g fill={spikeColor} stroke={INK} strokeWidth="7" strokeLinejoin="round">
      <path d="M64 111 L48 79 L82 88Z" />
      <path d="M95 76 L99 39 L120 68Z" />
      <path d="M135 68 L150 32 L163 69Z" />
      <path d="M172 76 L201 53 L193 89Z" />
      <path d="M205 106 L238 97 L219 131Z" />
    </g>
    {/* body */}
    <path d="M42 174 Q36 121 80 89 Q120 59 171 72 Q223 86 232 143 Q239 191 176 216 Q116 238 65 211 Q48 200 42 174Z" fill={bodyColor} stroke={INK} strokeWidth="8" strokeLinejoin="round" />
    <ellipse cx="129" cy="174" rx="52" ry="36" fill={bellyColor} transform="rotate(-5 129 174)" />
    {/* back leg and front arm */}
    <path d="M170 205 Q195 215 206 232 Q180 234 161 223Z" fill={bodyColor} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    <path d="M153 167 Q181 158 195 178 Q177 192 154 183Z" fill={bodyColor} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    {/* eyes */}
    <circle cx="92" cy="110" r="20" fill="#FFFDF6" stroke={INK} strokeWidth="7" />
    <circle cx="139" cy="107" r="20" fill="#FFFDF6" stroke={INK} strokeWidth="7" />
    <circle cx="96" cy="113" r="9" fill="#3F3A4A" />
    <circle cx="143" cy="110" r="9" fill="#3F3A4A" />
    <circle cx="99" cy="109" r="3.5" fill="#FFFFFF" />
    <circle cx="146" cy="106" r="3.5" fill="#FFFFFF" />
    {/* rosy cheeks */}
    <circle cx="62" cy="137" r="10" fill="#EE969C" opacity=".46" />
    <circle cx="168" cy="132" r="10" fill="#EE969C" opacity=".46" />
    {/* muzzle */}
    <ellipse cx="68" cy="161" rx="43" ry="30" fill="#FFE8C6" stroke={INK} strokeWidth="7" />
    <circle cx="53" cy="150" r="4.5" fill="#6B8D65" />
    <circle cx="77" cy="152" r="4.5" fill="#6B8D65" />
    {chomp ? (
      <path d="M38 167 Q68 207 99 169 Q70 184 38 167Z" fill="#54855C" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
    ) : (
      <path d="M40 166 Q67 189 99 166" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    )}
    {/* front foot */}
    <path d="M67 212 Q52 223 59 236 Q84 239 101 229Z" fill={bodyColor} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    <path d="M214 60 L220 73 L233 79 L220 85 L214 98 L208 85 L195 79 L208 73Z" fill="#F8CF65" />
  </svg>
);

/** Pip — a tiny, helpful path-planning robot. */
export const PipMascot: React.FC<{ className?: string; style?: React.CSSProperties; pointing?: "up" | "down" | "left" | "right" | null }> = ({
  className,
  style,
  pointing = null,
}) => (
  <svg viewBox="0 0 220 240" className={className} style={style} aria-hidden="true" focusable="false">
    <ellipse cx="110" cy="220" rx="64" ry="10" fill={INK} opacity=".1" />
    <path d="M110 27V49" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    <circle cx="110" cy="23" r="10" fill="#F6C55D" stroke={INK} strokeWidth="6" />
    <rect x="48" y="53" width="124" height="100" rx="36" fill="#8DC9E7" stroke={INK} strokeWidth="8" />
    <circle cx="83" cy="101" r="24" fill="#FFFDF6" stroke={INK} strokeWidth="6" />
    <circle cx="137" cy="101" r="24" fill="#FFFDF6" stroke={INK} strokeWidth="6" />
    <circle cx="87" cy="104" r="11" fill="#3F3A4A" />
    <circle cx="133" cy="104" r="11" fill="#3F3A4A" />
    <circle cx="91" cy="100" r="4" fill="#FFF" />
    <circle cx="137" cy="100" r="4" fill="#FFF" />
    <path d="M85 134 Q110 148 135 134" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <circle cx="62" cy="127" r="9" fill="#EE9AA0" opacity=".5" />
    <circle cx="158" cy="127" r="9" fill="#EE9AA0" opacity=".5" />
    <rect x="68" y="146" width="84" height="56" rx="20" fill="#F4C267" stroke={INK} strokeWidth="8" />
    <circle cx="95" cy="173" r="6" fill="#D48B55" />
    <circle cx="125" cy="173" r="6" fill="#D48B55" />
    <rect x="43" y="113" width="19" height="48" rx="9" fill="#79B7D4" stroke={INK} strokeWidth="7" />
    {pointing === "left" ? (
      <path d="M38 137 Q13 118 11 96" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    ) : (
      <rect x="158" y="113" width="19" height="48" rx="9" fill="#79B7D4" stroke={INK} strokeWidth="7" />
    )}
    <rect x="73" y="202" width="28" height="22" rx="11" fill="#6FA8C5" stroke={INK} strokeWidth="7" />
    <rect x="119" y="202" width="28" height="22" rx="11" fill="#6FA8C5" stroke={INK} strokeWidth="7" />
  </svg>
);
