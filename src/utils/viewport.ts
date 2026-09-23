import { useEffect, useState } from "react";

export type Insets = { top: number; right: number; bottom: number; left: number };
export type Viewport = { w: number; h: number; insets: Insets; isLandscape: boolean; isTablet: boolean };

// Reads env(safe-area-inset-*) (notch, status bar, gesture bar) as pixels.
const readInsets = (): Insets => {
  const el = document.createElement("div");
  el.style.cssText =
    "position:fixed;visibility:hidden;pointer-events:none;" +
    "padding-top:env(safe-area-inset-top);padding-right:env(safe-area-inset-right);" +
    "padding-bottom:env(safe-area-inset-bottom);padding-left:env(safe-area-inset-left)";
  document.body.appendChild(el);
  const cs = getComputedStyle(el);
  const insets = {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0,
  };
  el.remove();
  return insets;
};

const read = (): Viewport => {
  const insets = readInsets();
  const rawW = window.innerWidth;
  const rawH = window.innerHeight;
  const w = rawW - insets.left - insets.right;
  const h = rawH - insets.top - insets.bottom;
  return { w, h, insets, isLandscape: rawW > rawH, isTablet: Math.min(rawW, rawH) >= 600 };
};

/** Usable screen size (safe areas already subtracted), updated on resize / rotation. */
export function useViewport(): Viewport {
  const [vp, setVp] = useState(read);

  useEffect(() => {
    let t: number | undefined;
    const update = () => {
      setVp(read());
      // iOS reports the new size a moment after rotating
      window.clearTimeout(t);
      t = window.setTimeout(() => setVp(read()), 350);
    };
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  return vp;
}
