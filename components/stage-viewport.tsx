"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type WheelEvent as ReactWheelEvent,
} from "react";

const STAGE_W = 800;
const STAGE_H = 600;
const MIN_USER_ZOOM = 1;
const MAX_USER_ZOOM = 3.25;
const DOUBLE_TAP_MS = 320;
const DOUBLE_TAP_ZOOM = 2.15;

/** Regions double-tap zooms into (stage coordinates). */
const REGIONS = {
  artifacts: { x: 300, y: 8, w: 300, h: 400 },
  hero: { x: 0, y: 0, w: 310, h: 470 },
  army: { x: 0, y: 470, w: 670, h: 120 },
} as const;

type RegionId = keyof typeof REGIONS;

type View = {
  /** Fit scale so 800×600 sits in the viewport. */
  fit: number;
  /** Extra zoom on top of fit (1 = fitted). */
  zoom: number;
  /** Pan in screen pixels (viewport space). */
  x: number;
  y: number;
};

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function fitScale(vw: number, vh: number) {
  return Math.min(vw / STAGE_W, vh / STAGE_H, 1);
}

/**
 * Keep the scaled stage covering the viewport center so edges don't leave gaps
 * when zoomed; when at fit zoom, center the stage.
 */
function clampPan(view: View, vw: number, vh: number): View {
  const scale = view.fit * view.zoom;
  const sw = STAGE_W * scale;
  const sh = STAGE_H * scale;
  let x = view.x;
  let y = view.y;

  if (sw <= vw) {
    x = (vw - sw) / 2;
  } else {
    x = clamp(x, vw - sw, 0);
  }
  if (sh <= vh) {
    y = (vh - sh) / 2;
  } else {
    y = clamp(y, vh - sh, 0);
  }
  return { ...view, x, y };
}

function zoomAt(
  view: View,
  nextZoom: number,
  pivotX: number,
  pivotY: number,
  vw: number,
  vh: number,
): View {
  const z0 = view.fit * view.zoom;
  const z1 = view.fit * nextZoom;
  if (z0 <= 0) return view;
  // Point under pivot stays fixed.
  const x = pivotX - ((pivotX - view.x) * z1) / z0;
  const y = pivotY - ((pivotY - view.y) * z1) / z0;
  return clampPan({ ...view, zoom: nextZoom, x, y }, vw, vh);
}

function regionForPoint(stageX: number, stageY: number): RegionId {
  if (
    stageX >= REGIONS.artifacts.x &&
    stageX <= REGIONS.artifacts.x + REGIONS.artifacts.w &&
    stageY >= REGIONS.artifacts.y &&
    stageY <= REGIONS.artifacts.y + REGIONS.artifacts.h
  ) {
    return "artifacts";
  }
  if (
    stageX >= REGIONS.hero.x &&
    stageX <= REGIONS.hero.x + REGIONS.hero.w &&
    stageY >= REGIONS.hero.y &&
    stageY <= REGIONS.hero.y + REGIONS.hero.h
  ) {
    return "hero";
  }
  if (
    stageX >= REGIONS.army.x &&
    stageX <= REGIONS.army.x + REGIONS.army.w &&
    stageY >= REGIONS.army.y &&
    stageY <= REGIONS.army.y + REGIONS.army.h
  ) {
    return "army";
  }
  return stageX >= STAGE_W / 2 ? "artifacts" : "hero";
}

export function StageViewport({ children }: { children: ReactNode }) {
  const shellRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ fit: 1, zoom: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;

  const pointers = useRef(
    new Map<number, { x: number; y: number }>(),
  );
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const pan = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  const measure = useCallback(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const vw = shell.clientWidth;
    const vh = shell.clientHeight;
    const fit = fitScale(vw, vh);
    setView((current) => {
      const next = clampPan(
        {
          fit,
          zoom: current.zoom,
          x: current.zoom === 1 ? (vw - STAGE_W * fit) / 2 : current.x,
          y: current.zoom === 1 ? (vh - STAGE_H * fit) / 2 : current.y,
        },
        vw,
        vh,
      );
      if (current.zoom === 1) {
        next.x = (vw - STAGE_W * fit) / 2;
        next.y = (vh - STAGE_H * fit) / 2;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    measure();
    const shell = shellRef.current;
    if (!shell) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(shell);
    window.addEventListener("orientationchange", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("orientationchange", measure);
    };
  }, [measure]);

  function shellSize() {
    const shell = shellRef.current;
    return {
      vw: shell?.clientWidth ?? window.innerWidth,
      vh: shell?.clientHeight ?? window.innerHeight,
    };
  }

  function resetView() {
    const { vw, vh } = shellSize();
    const fit = fitScale(vw, vh);
    setView({
      fit,
      zoom: 1,
      x: (vw - STAGE_W * fit) / 2,
      y: (vh - STAGE_H * fit) / 2,
    });
  }

  function zoomIntoRegion(region: RegionId, pivotX: number, pivotY: number) {
    const { vw, vh } = shellSize();
    const current = viewRef.current;
    if (current.zoom > 1.05) {
      resetView();
      return;
    }
    const box = REGIONS[region];
    const scale = current.fit * DOUBLE_TAP_ZOOM;
    // Center the region in the viewport after zoom.
    const cx = (box.x + box.w / 2) * scale;
    const cy = (box.y + box.h / 2) * scale;
    let next: View = {
      fit: current.fit,
      zoom: DOUBLE_TAP_ZOOM,
      x: vw / 2 - cx,
      y: vh / 2 - cy,
    };
    next = clampPan(next, vw, vh);
    // Prefer keeping the tap point visible when possible.
    next = zoomAt(current, DOUBLE_TAP_ZOOM, pivotX, pivotY, vw, vh);
    // Bias toward region center.
    const mixed = clampPan(
      {
        ...next,
        x: next.x * 0.35 + (vw / 2 - cx) * 0.65,
        y: next.y * 0.35 + (vh / 2 - cy) * 0.65,
      },
      vw,
      vh,
    );
    setView(mixed);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("button, a, input, textarea, [role='dialog'], .overlay")) {
      // Still track for pinch, but don't start pan from UI controls.
      if (event.pointerType !== "touch") return;
    }

    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size === 2) {
      const pts = [...pointers.current.values()];
      pinch.current = {
        dist: distance(pts[0], pts[1]),
        zoom: viewRef.current.zoom,
      };
      pan.current = null;
      return;
    }

    if (pointers.current.size === 1 && viewRef.current.zoom > 1.01) {
      pan.current = {
        x: event.clientX,
        y: event.clientY,
        vx: viewRef.current.x,
        vy: viewRef.current.y,
      };
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const { vw, vh } = shellSize();

    if (pointers.current.size === 2 && pinch.current) {
      const pts = [...pointers.current.values()];
      const dist = distance(pts[0], pts[1]);
      if (pinch.current.dist <= 0) return;
      const mid = {
        x: (pts[0].x + pts[1].x) / 2,
        y: (pts[0].y + pts[1].y) / 2,
      };
      const ratio = dist / pinch.current.dist;
      const nextZoom = clamp(
        pinch.current.zoom * ratio,
        MIN_USER_ZOOM,
        MAX_USER_ZOOM,
      );
      setView((current) => zoomAt(current, nextZoom, mid.x, mid.y, vw, vh));
      suppressClick.current = true;
      return;
    }

    if (pointers.current.size === 1 && pan.current && viewRef.current.zoom > 1.01) {
      const dx = event.clientX - pan.current.x;
      const dy = event.clientY - pan.current.y;
      if (Math.hypot(dx, dy) > 6) suppressClick.current = true;
      setView((current) =>
        clampPan(
          {
            ...current,
            x: pan.current!.vx + dx,
            y: pan.current!.vy + dy,
          },
          vw,
          vh,
        ),
      );
    }
  }

  function endPointer(event: ReactPointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) pan.current = null;
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const wasPinching = Boolean(pinch.current);
    const point = { x: event.clientX, y: event.clientY };
    const target = event.target as HTMLElement;
    const onControl = Boolean(
      target.closest("button, a, input, textarea, [role='dialog'], .overlay, .stage-chrome"),
    );
    endPointer(event);

    if (wasPinching || suppressClick.current) {
      suppressClick.current = false;
      return;
    }

    if (onControl) {
      lastTap.current = null;
      return;
    }

    if (event.pointerType === "touch" || event.pointerType === "pen") {
      const now = performance.now();
      const prev = lastTap.current;
      if (
        prev &&
        now - prev.t <= DOUBLE_TAP_MS &&
        Math.hypot(point.x - prev.x, point.y - prev.y) < 36
      ) {
        lastTap.current = null;
        const current = viewRef.current;
        const scale = current.fit * current.zoom;
        const stageX = (point.x - current.x) / scale;
        const stageY = (point.y - current.y) / scale;
        zoomIntoRegion(regionForPoint(stageX, stageY), point.x, point.y);
        return;
      }
      lastTap.current = { t: now, x: point.x, y: point.y };
    }
  }

  function onWheel(event: ReactWheelEvent<HTMLDivElement>) {
    event.preventDefault();
    const { vw, vh } = shellSize();
    const factor = event.deltaY < 0 ? 1.08 : 1 / 1.08;
    setView((current) => {
      const nextZoom = clamp(current.zoom * factor, MIN_USER_ZOOM, MAX_USER_ZOOM);
      return zoomAt(current, nextZoom, event.clientX, event.clientY, vw, vh);
    });
  }

  const scale = view.fit * view.zoom;
  const zoomed = view.zoom > 1.01;

  return (
    <div
      ref={shellRef}
      className={`stage-shell${zoomed ? " is-zoomed" : ""}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={endPointer}
      onWheel={onWheel}
    >
      <div
        className="stage-frame"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          transform: `translate(${view.x}px, ${view.y}px) scale(${scale})`,
        }}
      >
        {children}
      </div>
      <div className="stage-chrome">
        <button
          type="button"
          className="stage-reset"
          onClick={(event) => {
            event.stopPropagation();
            resetView();
          }}
          aria-label="Reset zoom"
          title="Reset zoom"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
