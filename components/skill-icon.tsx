"use client";

import { useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { GameIcon } from "@/components/icons";
import { publicPath } from "@/lib/public-path";
import type { IconName } from "@/lib/types";

const STORAGE_PREFIX = "seaman-hero-skill-icon:";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function storageKey(id: string) {
  return `${STORAGE_PREFIX}${id}`;
}

function storedIcon(id: string) {
  try {
    return localStorage.getItem(storageKey(id));
  } catch {
    return null;
  }
}

function rememberIcon(id: string, value: string | null) {
  try {
    if (value) localStorage.setItem(storageKey(id), value);
    else localStorage.removeItem(storageKey(id));
  } catch {
    /* The sheet still shows the icon for this visit. */
  }
  listeners.forEach((listener) => listener());
}

async function loadImage(file: File) {
  try {
    return await createImageBitmap(file);
  } catch {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("unreadable"));
      };
      img.src = url;
    });
  }
}

async function compress(file: File) {
  const source = await loadImage(file);
  const width = source.width;
  const height = source.height;
  const scale = Math.min(1, 128 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  if ("close" in source) source.close();
  return canvas.toDataURL("image/png");
}

/**
 * Skill art: a local drop replaces the icon in this browser; Clear brings
 * back the bundled thelazy image or the drawn fallback.
 */
export function SkillIcon({
  id,
  icon,
  image,
  className,
}: {
  id: string;
  icon: IconName;
  image?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const local = useSyncExternalStore(
    subscribe,
    () => storedIcon(id),
    () => null,
  );
  const [broken, setBroken] = useState(false);
  const bundled = image && !broken ? publicPath(image) : null;
  const src = local ?? bundled;

  async function take(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    try {
      const url = await compress(file);
      rememberIcon(id, url);
      setBroken(false);
    } catch {
      /* Leave the current art in place. */
    }
  }

  function clear(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    rememberIcon(id, null);
    setBroken(false);
  }

  function openPicker(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    inputRef.current?.click();
  }

  return (
    <span
      className={`skill-icon${className ? ` ${className}` : ""}`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void take(event.dataTransfer.files[0]);
      }}
    >
      {src ? (
        // Data URLs and wiki PNGs are not next/image sources.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          draggable={false}
          onError={() => {
            if (local) {
              rememberIcon(id, null);
              return;
            }
            setBroken(true);
          }}
        />
      ) : (
        <GameIcon name={icon} />
      )}
      <span className="skill-icon-actions">
        <button type="button" className="skill-icon-btn" title="Replace skill icon" onClick={openPicker}>
          Place
        </button>
        {local ? (
          <button type="button" className="skill-icon-btn" title="Clear replaced icon" onClick={clear}>
            Clear
          </button>
        ) : null}
      </span>
      <input
        ref={inputRef}
        className="file-input"
        type="file"
        accept="image/*"
        onChange={(event) => {
          void take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </span>
  );
}
