"use client";

import { useState } from "react";
import { Clickable } from "@/components/clickable";
import { PortraitEmblem } from "@/components/icons";
import { portraitEntry } from "@/lib/hero";
import { publicPath } from "@/lib/public-path";
import type { Entry } from "@/lib/types";

const bundledPortrait = publicPath("/portrait.png");

export function Portrait({
  preview,
  open,
  peek,
  onBio,
}: {
  preview: (entry: Entry | null) => void;
  open: (entry: Entry) => void;
  peek: (entry: Entry) => void;
  onBio: () => void;
}) {
  const [broken, setBroken] = useState(false);
  const src = broken ? null : bundledPortrait;
  const entry = portraitEntry(src ? "bundled" : "empty");

  return (
    <div className="portrait-wrap">
      <Clickable entry={entry} className="portrait-frame plate" preview={preview} open={open} peek={peek} onActivate={onBio}>
        {src ? (
          // A dropped-in portrait.png is not a next/image source.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" draggable={false} onError={() => setBroken(true)} />
        ) : (
          <PortraitEmblem />
        )}
      </Clickable>
    </div>
  );
}
