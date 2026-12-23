import React from "react";
import type { ColoringSceneId } from "../../data/content";

export const COLORING_REGIONS: Record<ColoringSceneId, string[]> = {
  butterfly: ["sky", "wingLeft", "wingRight", "body", "flower"],
  fish: ["water", "fishBody", "fin", "bubbles", "seabed"],
  rocket: ["space", "body", "window", "fins", "flame", "planet"],
  flower: ["backdrop", "petals", "center", "leaves", "pot"],
  cat: ["backdrop", "cat", "ears", "rug", "ball"],
  house: ["sky", "wall", "roof", "door", "windows", "tree"],
  rainbow: ["sky", "sun", "cloudLeft", "cloudRight", "red", "orange", "yellow", "green", "purple"],
  tree: ["sky", "sun", "grass", "trunk", "leaves", "apples"],
};

const INK = "#594A3C";
const PAPER = "#FFFDF8";

interface Props {
  scene: ColoringSceneId;
  fills: Record<string, string>;
  onPaint: (region: string) => void;
  title: string;
}

/** Original line-art pictures. Every colored shape is a generous tap target. */
const ColoringArt: React.FC<Props> = ({ scene, fills, onPaint, title }) => {
  const region = (id: string) => ({
    fill: fills[id] ?? PAPER,
    onClick: () => onPaint(id),
    className: `coloring-region${fills[id] ? " is-colored" : ""}`,
    "data-region": id,
    role: "button" as const,
    tabIndex: 0,
    "aria-label": `${title}: ${id}`,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onPaint(id);
      }
    },
  });
  const line = { stroke: INK, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  const draw = () => {
    switch (scene) {
      case "butterfly":
        return (
          <>
            <rect x="10" y="10" width="400" height="310" rx="28" {...region("sky")} {...line} />
            <path d="M203 150 C177 100 109 59 92 96 C75 133 105 167 143 177 C108 191 91 228 113 250 C143 278 185 229 202 196Z" {...region("wingLeft")} {...line} />
            <path d="M217 150 C243 100 311 59 328 96 C345 133 315 167 277 177 C312 191 329 228 307 250 C277 278 235 229 218 196Z" {...region("wingRight")} {...line} />
            <circle cx="123" cy="122" r="12" {...region("wingLeft")} {...line} />
            <circle cx="297" cy="122" r="12" {...region("wingRight")} {...line} />
            <circle cx="132" cy="226" r="9" {...region("wingLeft")} {...line} />
            <circle cx="288" cy="226" r="9" {...region("wingRight")} {...line} />
            <ellipse cx="210" cy="182" rx="15" ry="62" {...region("body")} {...line} />
            <circle cx="210" cy="117" r="19" {...region("body")} {...line} />
            <path d="M201 104 Q190 79 177 80 M219 104 Q230 79 243 80" fill="none" {...line} />
            <circle cx="177" cy="80" r="5" fill={INK} />
            <circle cx="243" cy="80" r="5" fill={INK} />
            <path d="M40 289 Q60 254 82 287 Q64 301 40 289Z" {...region("flower")} {...line} />
            <path d="M54 287 Q48 275 40 273 M66 288 Q66 273 81 268" fill="none" {...line} />
            <circle cx="37" cy="51" r="18" fill="#FFFFFF" opacity=".7" />
            <circle cx="63" cy="47" r="24" fill="#FFFFFF" opacity=".7" />
            <circle cx="359" cy="269" r="8" fill="#FFFFFF" opacity=".7" />
          </>
        );
      case "fish":
        return (
          <>
            <rect x="10" y="10" width="400" height="310" rx="28" {...region("water")} {...line} />
            <path d="M26 280 Q90 243 158 277 Q226 306 297 271 Q345 249 394 276 L394 310 Q392 320 381 320 H39 Q27 320 26 306Z" {...region("seabed")} {...line} />
            <path d="M288 183 L365 127 Q350 183 368 243Z" {...region("fin")} {...line} />
            <path d="M211 128 Q233 80 262 128Z" {...region("fin")} {...line} />
            <path d="M136 185 Q155 117 245 120 Q301 126 319 184 Q299 239 233 248 Q162 248 136 185Z" {...region("fishBody")} {...line} />
            <path d="M160 188 Q206 169 254 181" fill="none" stroke={INK} strokeWidth="0" />
            <path d="M153 203 Q195 224 246 207" fill="none" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" opacity=".72" />
            <circle cx="174" cy="168" r="14" fill="#FFFFFF" stroke={INK} strokeWidth="6" />
            <circle cx="177" cy="169" r="6" fill={INK} />
            <path d="M148 183 Q159 194 172 185" fill="none" {...line} />
            <circle cx="68" cy="109" r="14" {...region("bubbles")} {...line} />
            <circle cx="103" cy="77" r="9" {...region("bubbles")} {...line} />
            <circle cx="344" cy="76" r="11" {...region("bubbles")} {...line} />
            <path d="M66 267 Q77 230 92 259 M76 263 Q87 252 106 250" fill="none" stroke="#7BAE88" strokeWidth="7" strokeLinecap="round" />
          </>
        );
      case "rocket":
        return (
          <>
            <rect x="10" y="10" width="400" height="310" rx="28" {...region("space")} {...line} />
            <circle cx="345" cy="75" r="33" {...region("planet")} {...line} />
            <ellipse cx="345" cy="77" rx="47" ry="10" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            <path d="M78 65 L84 80 L100 85 L84 90 L78 106 L72 90 L57 85 L72 80Z" {...region("planet")} {...line} />
            <path d="M256 62 L260 72 L270 76 L260 80 L256 91 L252 80 L242 76 L252 72Z" {...region("planet")} {...line} />
            <path d="M167 251 Q148 276 169 299 Q183 279 190 250Z" {...region("flame")} {...line} />
            <path d="M212 250 Q194 289 224 307 Q243 280 235 250Z" {...region("flame")} {...line} />
            <path d="M168 223 Q126 225 117 282 Q149 281 174 252Z" {...region("fins")} {...line} />
            <path d="M235 223 Q280 224 290 282 Q258 281 230 252Z" {...region("fins")} {...line} />
            <path d="M201 53 Q247 78 251 164 Q250 205 238 236 H164 Q150 201 150 162 Q155 79 201 53Z" {...region("body")} {...line} />
            <circle cx="201" cy="142" r="29" {...region("window")} {...line} />
            <path d="M185 142 Q201 153 217 142" fill="none" {...line} />
            <path d="M163 220 H239" fill="none" {...line} />
            <path d="M180 78 Q171 101 170 119" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" opacity=".7" />
          </>
        );
      case "flower":
        return (
          <>
            <rect x="10" y="10" width="400" height="310" rx="28" {...region("backdrop")} {...line} />
            {Array.from({ length: 7 }, (_, i) => {
              const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
              const cx = 210 + Math.cos(a) * 50;
              const cy = 110 + Math.sin(a) * 50;
              return (
                <ellipse key={i} cx={cx} cy={cy} rx="29" ry="40" transform={`rotate(${(a * 180) / Math.PI + 90} ${cx} ${cy})`} {...region("petals")} {...line} />
              );
            })}
            <circle cx="210" cy="110" r="36" {...region("center")} {...line} />
            <path d="M210 145 Q205 205 212 265" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
            <path d="M209 207 Q151 169 120 208 Q156 240 208 225Z" {...region("leaves")} {...line} />
            <path d="M211 231 Q255 188 291 220 Q264 254 213 247Z" {...region("leaves")} {...line} />
            <path d="M154 287 H268 L258 321 H165Z" {...region("pot")} {...line} />
            <path d="M140 276 H280" fill="none" {...line} />
            <circle cx="67" cy="66" r="27" fill={PAPER} opacity=".65" />
            <circle cx="349" cy="93" r="10" fill="#FFFFFF" opacity=".6" />
          </>
        );
      case "cat":
        return (
          <>
            <rect x="10" y="10" width="400" height="310" rx="28" {...region("backdrop")} {...line} />
            <ellipse cx="205" cy="288" rx="143" ry="29" {...region("rug")} {...line} />
            <path d="M139 278 Q112 231 118 200" fill="none" stroke={INK} strokeWidth="22" strokeLinecap="round" />
            <path d="M139 278 Q112 231 118 200" fill="none" stroke={fills.cat ?? PAPER} strokeWidth="11" strokeLinecap="round" />
            <path d="M155 264 Q143 197 170 158 Q194 120 239 150 Q279 179 267 260Z" {...region("cat")} {...line} />
            <circle cx="211" cy="143" r="61" {...region("cat")} {...line} />
            <path d="M164 113 L158 47 L207 87Z" {...region("ears")} {...line} />
            <path d="M254 111 L270 45 L217 84Z" {...region("ears")} {...line} />
            <circle cx="190" cy="141" r="8" fill={INK} />
            <circle cx="233" cy="141" r="8" fill={INK} />
            <circle cx="193" cy="138" r="3" fill="#FFFFFF" />
            <circle cx="236" cy="138" r="3" fill="#FFFFFF" />
            <path d="M211 158 L200 169 L211 176 L222 169Z" fill="#E88998" />
            <path d="M211 177 Q199 190 184 179 M211 177 Q223 190 238 179" fill="none" {...line} />
            <path d="M178 163 L148 158 M180 172 L149 175 M244 163 L275 158 M242 172 L273 175" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="330" cy="272" rx="38" ry="16" fill="#E8E0D2" opacity=".65" />
            <circle cx="338" cy="260" r="32" {...region("ball")} {...line} />
            <path d="M319 242 Q349 260 323 281 M357 243 Q329 260 355 281" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case "house":
        return (
          <>
            <rect x="10" y="10" width="400" height="310" rx="28" {...region("sky")} {...line} />
            <circle cx="69" cy="70" r="27" fill="#F8D779" opacity=".8" />
            <rect x="249" y="250" width="23" height="52" fill="#AC805C" stroke={INK} strokeWidth="6" />
            <circle cx="260" cy="222" r="54" {...region("tree")} {...line} />
            <circle cx="298" cy="232" r="34" {...region("tree")} {...line} />
            <rect x="102" y="161" width="228" height="145" {...region("wall")} {...line} />
            <path d="M73 173 L216 70 L359 173Z" {...region("roof")} {...line} />
            <rect x="279" y="92" width="34" height="67" {...region("roof")} {...line} />
            <rect x="201" y="217" width="48" height="89" rx="6" {...region("door")} {...line} />
            <circle cx="238" cy="265" r="4.5" fill={INK} />
            <rect x="125" y="195" width="55" height="48" rx="7" {...region("windows")} {...line} />
            <rect x="279" y="195" width="37" height="48" rx="7" {...region("windows")} {...line} />
            <path d="M152 195 V243 M125 219 H180 M297 195 V243 M279 219 H316" fill="none" {...line} />
            <path d="M85 307 Q94 284 105 305 M112 307 Q118 281 127 305" fill="none" stroke="#77A96F" strokeWidth="6" strokeLinecap="round" />
          </>
        );
      case "rainbow":
        return (
          <>
            <rect x="10" y="10" width="400" height="310" rx="28" {...region("sky")} {...line} />
            <circle cx="70" cy="70" r="29" {...region("sun")} {...line} />
            <path d="M60 255 A150 150 0 0 1 360 255 L335 255 A125 125 0 0 0 85 255Z" {...region("red")} {...line} strokeWidth="5" />
            <path d="M85 255 A125 125 0 0 1 335 255 L310 255 A100 100 0 0 0 110 255Z" {...region("orange")} {...line} strokeWidth="5" />
            <path d="M110 255 A100 100 0 0 1 310 255 L285 255 A75 75 0 0 0 135 255Z" {...region("yellow")} {...line} strokeWidth="5" />
            <path d="M135 255 A75 75 0 0 1 285 255 L260 255 A50 50 0 0 0 160 255Z" {...region("green")} {...line} strokeWidth="5" />
            <path d="M160 255 A50 50 0 0 1 260 255 L235 255 A25 25 0 0 0 185 255Z" {...region("purple")} {...line} strokeWidth="5" />
            <path d="M68 286 Q66 255 102 256 Q113 225 147 241 Q176 238 178 269 Q199 275 188 296 L77 296 Q64 297 68 286Z" {...region("cloudLeft")} {...line} />
            <path d="M241 285 Q232 262 257 253 Q264 225 297 237 Q318 215 346 236 Q381 243 379 273 Q398 286 377 300 L253 300 Q238 297 241 285Z" {...region("cloudRight")} {...line} />
          </>
        );
      case "tree":
        return (
          <>
            <rect x="10" y="10" width="400" height="310" rx="28" {...region("sky")} {...line} />
            <circle cx="339" cy="68" r="32" {...region("sun")} {...line} />
            <path d="M10 270 Q105 248 214 270 Q320 251 410 270 V320 H10Z" {...region("grass")} {...line} />
            <path d="M188 275 Q198 210 185 155 H238 Q226 214 233 275Z" {...region("trunk")} {...line} />
            <path d="M170 182 Q106 172 105 120 Q106 72 166 66 Q201 18 250 52 Q307 36 322 87 Q374 106 343 160 Q328 190 274 181Z" {...region("leaves")} {...line} />
            <circle cx="162" cy="118" r="19" {...region("apples")} {...line} />
            <circle cx="247" cy="86" r="19" {...region("apples")} {...line} />
            <circle cx="289" cy="142" r="19" {...region("apples")} {...line} />
            <circle cx="208" cy="152" r="17" {...region("apples")} {...line} />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 420 330" className={`coloring-svg coloring-svg--${scene}`} role="group" aria-label={title} focusable="false">
      {draw()}
    </svg>
  );
};

export default ColoringArt;
