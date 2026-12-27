import React from "react";
import pictoData from "../data/picto.json";
import { PALETTE, SHAPES, type ShapeId } from "../data/content";
import ShapeGlyph from "./art/ShapeGlyph";
import Icon, { LEGACY_ICON, type IconName } from "./Icon";
import { BeeMascot, type BeeMood } from "./art/Bee";

const PICTO = pictoData as Record<string, string>;
/** Colours that are named in games but not in the colouring palette. */
const EXTRA_COLORS: Record<string, string> = { brown: "#A87550" };
const BASE = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

export const resolvePicto = (idOrToken?: string): string => {
  if (!idOrToken) return "";
  return PICTO[idOrToken] ?? idOrToken;
};

/** Image URL for sticker pictures (f: tokens), or null for drawn ones. */
export const pictoSrc = (id: string): string | null => {
  const v = resolvePicto(id);
  return v.startsWith("f:") ? `${BASE}icons/cozy/${v.slice(2)}.svg` : null;
};

/**
 * Renders a vocabulary picture from the expanded picture set:
 * Tikitoo cozy stickers (made from Fluent Emoji, MIT, by scripts/cozy-icons.mjs),
 * our own drawn icons, shape glyphs/colours, or a small CSS-drawn prop.
 */
const Picto: React.FC<{ id?: string; token?: string; className?: string; alt?: string }> = ({ id, token, className, alt }) => {
  // `token` may be either a ready token ("f:...", "shape:...") or a vocab id
  // (as used by the big world-card collages). Resolve both forms.
  const value = token ? (PICTO[token] ?? token) : resolvePicto(id);
  const cls = `picto ${className ?? ""}`;
  if (value.startsWith("f:")) {
    const file = value.slice(2);
    return <img className={`${cls} picto-img`} src={`${BASE}icons/cozy/${file}.svg`} alt={alt ?? ""} draggable={false} />;
  }
  if (value.startsWith("bee:")) {
    return <span className={`${cls} picto-icon picto-bee`} role={alt ? "img" : undefined} aria-label={alt}><BeeMascot mood={value.slice(4) as BeeMood} /></span>;
  }
  if (value.startsWith("i:")) {
    return <span className={`${cls} picto-icon`} role={alt ? "img" : undefined} aria-label={alt}><Icon name={value.slice(2) as IconName} /></span>;
  }
  if (value.startsWith("play:")) {
    const file = value.slice(5);
    const drawn = LEGACY_ICON[file];
    if (drawn) return <span className={`${cls} picto-icon`} role={alt ? "img" : undefined} aria-label={alt}><Icon name={drawn} /></span>;
    return <img className={`${cls} picto-img picto-img--play`} src={`${BASE}icons/play/${file}.svg`} alt={alt ?? ""} draggable={false} />;
  }
  if (value.startsWith("shape:")) {
    const shape = value.slice(6) as ShapeId;
    const info = SHAPES.find((s) => s.id === shape);
    return (
      <span className={`${cls} picto-shape`} role={alt ? "img" : undefined} aria-label={alt}>
        <ShapeGlyph shape={shape} color={info?.color ?? "#F08A72"} />
      </span>
    );
  }
  if (value.startsWith("color:")) {
    const id = value.slice(6);
    const hex = PALETTE.find((c) => c.id === id)?.hex ?? EXTRA_COLORS[id] ?? "#F08A72";
    return <span className={`${cls} picto-color`} style={{ background: hex }} role={alt ? "img" : undefined} aria-label={alt} />;
  }
  if (value === "css:bubble") return <span className={`${cls} picto-css picto-bubble`} aria-hidden="true"><i /><b /></span>;
  if (value === "css:firefly") return <span className={`${cls} picto-css picto-firefly`} aria-hidden="true"><i /></span>;
  if (value === "css:snowball") return <span className={`${cls} picto-css picto-snowball`} aria-hidden="true" />;
  return <span className={`${cls} picto-unknown`} aria-hidden="true">✦</span>;
};

export default Picto;
