"use client";

import { useState } from "react";
import { GameIcon } from "@/components/icons";
import { publicPath } from "@/lib/public-path";
import type { IconName } from "@/lib/types";

/**
 * Inventory art: a bundled thelazy GIF when present, otherwise the drawn icon.
 */
export function ItemIcon({
  icon,
  image,
  className,
}: {
  icon?: IconName;
  image?: string;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const src = image && !broken ? publicPath(image) : null;

  if (src) {
    // Photo PNGs (the garden rake, the boat shoes) need smooth scaling; wiki GIFs stay pixelated via CSS.
    const photo = Boolean(image?.endsWith(".png") && image.includes("/artifacts/"));
    const classes = [className, photo ? "photo-icon" : null].filter(Boolean).join(" ");
    return (
      // Data URLs and wiki GIFs are not next/image sources.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={classes || undefined}
        src={src}
        alt=""
        draggable={false}
        onError={() => setBroken(true)}
      />
    );
  }

  if (icon) return <GameIcon name={icon} className={className} />;
  return null;
}
