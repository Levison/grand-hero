"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useInspectMode } from "@/components/inspect-mode";
import { playButtonSound } from "@/lib/ui-sound";
import type { Entry } from "@/lib/types";

const LONG_PRESS_MS = 480;
const LONG_PRESS_SLOP_PX = 12;

export function Clickable({
  entry,
  className,
  style,
  children,
  onActivate,
  preview,
  open,
  peek,
  noPopup,
  chromeSound,
  disabled,
}: {
  entry: Entry;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  onActivate?: () => void;
  preview: (entry: Entry | null) => void;
  open: (entry: Entry) => void;
  peek?: (entry: Entry) => void;
  /** Empty slots have hover text but no left-click dialog or right-click popup. */
  noPopup?: boolean;
  /** Play original BUTTON.wav — only for real chrome buttons, never slots. */
  chromeSound?: boolean;
  /** Inert chrome, such as backpack arrows while every item already fits. */
  disabled?: boolean;
}) {
  const { mode } = useInspectMode();
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);
  const pointerId = useRef<number | null>(null);
  const pressOrigin = useRef<{ x: number; y: number } | null>(null);
  const suppressClickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressRelease = useRef(false);
  const swallowClick = useRef<((event: MouseEvent) => void) | null>(null);
  const pressMove = useRef<((event: globalThis.PointerEvent) => void) | null>(null);
  const pressEnd = useRef<((event: globalThis.PointerEvent) => void) | null>(null);
  // Set while this button is the source of the bar text (mouse over it, or keyboard focus).
  const showing = useRef(false);
  const latest = useRef({ entry, preview });

  useEffect(() => {
    latest.current = { entry, preview };
  });

  // An entry swapped under a still cursor (backpack scroll) must not leave the old line.
  useEffect(() => {
    if (showing.current) latest.current.preview(latest.current.entry);
  }, [entry.id, entry.hover]);

  // Unmounting never fires mouseleave or blur.
  useEffect(
    () => () => {
      if (showing.current) latest.current.preview(null);
      if (pressMove.current) window.removeEventListener("pointermove", pressMove.current);
      if (pressEnd.current) {
        window.removeEventListener("pointerup", pressEnd.current);
        window.removeEventListener("pointercancel", pressEnd.current);
      }
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }
      if (suppressClickTimer.current) {
        clearTimeout(suppressClickTimer.current);
        suppressClickTimer.current = null;
      }
      if (swallowClick.current) window.removeEventListener("click", swallowClick.current, true);
    },
    [],
  );

  function show() {
    showing.current = true;
    preview(entry);
  }

  function hide() {
    if (!showing.current) return;
    showing.current = false;
    preview(null);
  }

  function clearLongPress() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }

  function clearSuppressClick() {
    if (suppressClickTimer.current) {
      clearTimeout(suppressClickTimer.current);
      suppressClickTimer.current = null;
    }
    if (swallowClick.current) {
      window.removeEventListener("click", swallowClick.current, true);
      swallowClick.current = null;
    }
  }

  function armClickSwallow() {
    clearSuppressClick();
    const swallow = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      clearSuppressClick();
    };
    swallowClick.current = swallow;
    window.addEventListener("click", swallow, true);
    suppressClickTimer.current = setTimeout(() => {
      clearSuppressClick();
    }, 400);
  }

  function finishPress(id: number) {
    if (pointerId.current !== null && id !== pointerId.current) return;
    stopPressTracking();
    clearLongPress();
    pointerId.current = null;
    pressOrigin.current = null;
    if (suppressRelease.current) {
      suppressRelease.current = false;
      armClickSwallow();
    }
  }

  function startPressTracking() {
    stopPressTracking();
    const move = (event: globalThis.PointerEvent) => {
      if (pointerId.current !== null && event.pointerId !== pointerId.current) return;
      if (!pressOrigin.current) return;
      const dx = event.clientX - pressOrigin.current.x;
      const dy = event.clientY - pressOrigin.current.y;
      if (Math.hypot(dx, dy) > LONG_PRESS_SLOP_PX) clearLongPress();
    };
    const end = (event: globalThis.PointerEvent) => {
      finishPress(event.pointerId);
    };
    pressMove.current = move;
    pressEnd.current = end;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  function stopPressTracking() {
    if (pressMove.current) {
      window.removeEventListener("pointermove", pressMove.current);
      pressMove.current = null;
    }
    if (pressEnd.current) {
      window.removeEventListener("pointerup", pressEnd.current);
      window.removeEventListener("pointercancel", pressEnd.current);
      pressEnd.current = null;
    }
  }

  function startLongPress() {
    if (noPopup) return;
    clearLongPress();
    longPressed.current = false;
    suppressRelease.current = false;
    longPressTimer.current = setTimeout(() => {
      longPressed.current = true;
      if (chromeSound) playButtonSound();
      // The dialog opens under the finger; the release click must not land on it and dismiss it.
      suppressRelease.current = true;
      open(entry);
    }, LONG_PRESS_MS);
  }

  function startPeek() {
    if (noPopup) return;
    clearLongPress();
    longPressed.current = false;
    if (peek) peek(entry);
    else open(entry);
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button === 2) {
      startPeek();
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerId.current = event.pointerId;
    pressOrigin.current = { x: event.clientX, y: event.clientY };
    startPressTracking();
    startLongPress();
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    finishPress(event.pointerId);
  }

  function onPointerLeave(event: PointerEvent<HTMLButtonElement>) {
    // Touch pointers leave as soon as the stage captures them; that is not a cancelled hold.
    if (event.pointerType !== "mouse") return;
    finishPress(event.pointerId);
  }

  function onClick() {
    if (disabled) return;
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }

    if (noPopup && !onActivate) return;

    if (chromeSound) playButtonSound();

    // Shared path: activate targets (spell book, scroll arrows, bio, formation, troops).
    if (onActivate) {
      onActivate();
      return;
    }

    if (mode === "tap") {
      // Tap-to-inspect replaces hover tooltips.
      preview(entry);
      return;
    }

    open(entry);
  }

  return (
    <button
      type="button"
      className={className}
      style={style}
      disabled={disabled}
      aria-label={entry.title}
      onMouseEnter={mode === "hover" ? show : undefined}
      onMouseMove={mode === "hover" ? show : undefined}
      onMouseLeave={mode === "hover" ? hide : undefined}
      onFocus={(event) => {
        // Mouse clicks focus buttons too; only keyboard focus stands in for hover.
        if (event.currentTarget.matches(":focus-visible")) show();
      }}
      onBlur={hide}
      onMouseDown={(event) => {
        if (event.button === 2) startPeek();
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
      onContextMenu={(event) => {
        event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
