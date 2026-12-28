import type React from "react";

export interface DragOptions<T> {
  onDrop?: (payload: T, dropId: string | null, point: { x: number; y: number }) => void;
  onTap?: (payload: T) => void;
}

/**
 * A small pointer-based drag helper for touch and mouse. It shows a floating
 * clone while dragging, highlights the nearest [data-drop] target, and falls
 * back to a normal tap when the child doesn't move their finger.
 */
export function dragOrTap<T>(event: React.PointerEvent, payload: T, options: DragOptions<T>) {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  const el = event.currentTarget as HTMLElement;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const startX = event.clientX;
  const startY = event.clientY;
  const pointerId = event.pointerId;
  let moved = false;
  let hover: HTMLElement | null = null;

  const computed = window.getComputedStyle(el);
  const ghost = el.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  ghost.classList.remove("is-selected", "is-wrong", "is-correct", "is-dragging-source");
  ghost.classList.add("drag-ghost");
  ghost.removeAttribute("aria-label");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    left: `${rect.left + rect.width / 2}px`,
    top: `${rect.top + rect.height / 2}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    position: "fixed",
    margin: "0",
    maxWidth: "none",
    pointerEvents: "none",
    zIndex: "5000",
    opacity: "0.95",
    transform: "translate(-50%, -50%) scale(1.06) rotate(2deg)",
  });
  for (const prop of ["--accent", "--tint", "--card-color", "--shape-color", "--shape-soft", "--color", "--delay", "--i"]) {
    const value = computed.getPropertyValue(prop);
    if (value) ghost.style.setProperty(prop, value);
  }
  document.body.appendChild(ghost);
  el.classList.add("drag-source");
  document.body.classList.add("is-dragging");

  // Prevent the page from moving under a finger during a drag. The page is
  // non-scrolling anyway, but iOS still tries to rubber-band without this.
  const stopTouch = (e: TouchEvent) => e.preventDefault();

  const cleanup = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", cancel);
    window.removeEventListener("touchmove", stopTouch);
    ghost.remove();
    el.classList.remove("drag-source");
    document.body.classList.remove("is-dragging");
    hover?.classList.remove("is-drop-hover");
    hover = null;
  };

  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return;
    if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 8) moved = true;
    ghost.style.left = `${ev.clientX}px`;
    ghost.style.top = `${ev.clientY}px`;
    const under = document.elementFromPoint(ev.clientX, ev.clientY);
    const target = under?.closest("[data-drop]") as HTMLElement | null;
    if (target !== hover) {
      hover?.classList.remove("is-drop-hover");
      hover = target;
      hover?.classList.add("is-drop-hover");
    }
    if (ev.cancelable) ev.preventDefault();
  };

  const up = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return;
    const under = document.elementFromPoint(ev.clientX, ev.clientY);
    const target = under?.closest("[data-drop]") as HTMLElement | null;
    const dropId = target?.getAttribute("data-drop") ?? null;
    const didMove = moved;
    cleanup();
    if (didMove) {
      options.onDrop?.(payload, dropId, { x: ev.clientX, y: ev.clientY });
    } else {
      options.onTap?.(payload);
    }
  };

  const cancel = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return;
    cleanup();
  };

  window.addEventListener("pointermove", move, { passive: false });
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", cancel);
  window.addEventListener("touchmove", stopTouch, { passive: false });
}

/** Spread these props on a button to make it draggable and tappable. */
export function dragProps<T>(payload: T, options: DragOptions<T>) {
  return {
    "data-drag": "true",
    onPointerDown: (e: React.PointerEvent) => dragOrTap(e, payload, options),
    onClick: (e: React.MouseEvent) => {
      // Keyboard and assistive-tech clicks use detail === 0; pointer taps are
      // already handled in pointerup and must not fire twice.
      if (e.detail === 0) options.onTap?.(payload);
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        options.onTap?.(payload);
      }
    },
  };
}
