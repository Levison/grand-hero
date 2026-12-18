"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { useInspectMode } from "@/components/inspect-mode";
import { playButtonSound } from "@/lib/ui-sound";
import type { Entry } from "@/lib/types";

const LONG_PRESS_MS = 480;

export function Clickable({
  entry,
  className,
  children,
  onActivate,
  preview,
  open,
  chromeSound,
}: {
  entry: Entry;
  className?: string;
  children: ReactNode;
  onActivate?: () => void;
  preview: (entry: Entry | null) => void;
  open: (entry: Entry) => void;
  /** Play original BUTTON.wav — only for real chrome buttons, never slots. */
  chromeSound?: boolean;
}) {
  const { mode } = useInspectMode();
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);
  const pointerId = useRef<number | null>(null);

  function clearLongPress() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }

  function startLongPress() {
    clearLongPress();
    longPressed.current = false;
    longPressTimer.current = setTimeout(() => {
      longPressed.current = true;
      if (chromeSound) playButtonSound();
      open(entry);
    }, LONG_PRESS_MS);
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerId.current = event.pointerId;
    startLongPress();
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (pointerId.current !== null && event.pointerId !== pointerId.current) return;
    clearLongPress();
    pointerId.current = null;
  }

  function onClick() {
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }

    if (chromeSound) playButtonSound();

    // Shared path: activate targets (spell book) always run on short press.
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
      aria-label={entry.title}
      onMouseEnter={mode === "hover" ? () => preview(entry) : undefined}
      onMouseLeave={mode === "hover" ? () => preview(null) : undefined}
      onFocus={() => preview(entry)}
      onBlur={() => preview(null)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerUp}
      onClick={onClick}
      onContextMenu={(event) => {
        event.preventDefault();
        clearLongPress();
        longPressed.current = false;
        if (chromeSound) playButtonSound();
        open(entry);
      }}
    >
      {children}
    </button>
  );
}
