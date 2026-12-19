"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useInspectMode } from "@/components/inspect-mode";
import { playButtonSound } from "@/lib/ui-sound";
import type { Entry } from "@/lib/types";

const LONG_PRESS_MS = 480;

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

  function startLongPress() {
    if (noPopup) return;
    clearLongPress();
    longPressed.current = false;
    longPressTimer.current = setTimeout(() => {
      longPressed.current = true;
      if (chromeSound) playButtonSound();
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
    startLongPress();
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (pointerId.current !== null && event.pointerId !== pointerId.current) return;
    clearLongPress();
    pointerId.current = null;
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
      onPointerLeave={onPointerUp}
      onClick={onClick}
      onContextMenu={(event) => {
        event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
