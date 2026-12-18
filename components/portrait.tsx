"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Clickable } from "@/components/clickable";
import { PortraitEmblem } from "@/components/icons";
import { portraitEntry } from "@/lib/hero";
import { publicPath } from "@/lib/public-path";
import type { Entry } from "@/lib/types";

const bundledPortrait = publicPath("/portrait.png");

const STORAGE_KEY = "seaman-hero-portrait";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function storedPortrait() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function rememberPortrait(value: string | null) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, value);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* The sheet still shows the portrait for this visit. */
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
  const scale = Math.min(1, 720 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  if ("close" in source) source.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function Portrait({
  preview,
  open,
}: {
  preview: (entry: Entry | null) => void;
  open: (entry: Entry) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const local = useSyncExternalStore(subscribe, storedPortrait, () => null);
  const [broken, setBroken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const src = local ?? (broken ? null : bundledPortrait);
  const entry = portraitEntry(local ? "local" : src ? "bundled" : "empty");

  async function take(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    try {
      const url = await compress(file);
      rememberPortrait(url);
      setBroken(false);
      setError(null);
    } catch {
      setError("That image could not be read. Try another file.");
    }
  }

  function clear() {
    rememberPortrait(null);
    setBroken(false);
    setError(null);
  }

  return (
    <div
      className="portrait-wrap"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        void take(event.dataTransfer.files[0]);
      }}
    >
      <Clickable entry={entry} className="portrait-frame plate" preview={preview} open={open}>
        {src ? (
          // Data URLs and a dropped-in portrait.png are not next/image sources.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            onError={() => {
              if (local) {
                rememberPortrait(null);
                setError("That image could not be shown.");
                return;
              }
              setBroken(true);
            }}
          />
        ) : (
          <PortraitEmblem />
        )}
      </Clickable>
      <div className="portrait-actions">
        <button type="button" className="game-button" onClick={() => inputRef.current?.click()}>
          Place portrait
        </button>
        {local ? (
          <button type="button" className="game-button quiet" onClick={clear}>
            Clear
          </button>
        ) : null}
      </div>
      {error ? <p className="portrait-error">{error}</p> : null}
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
    </div>
  );
}
