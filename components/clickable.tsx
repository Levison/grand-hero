"use client";

import type { ReactNode } from "react";
import type { Entry } from "@/lib/types";

export function Clickable({
  entry,
  className,
  children,
  onActivate,
  preview,
  open,
}: {
  entry: Entry;
  className?: string;
  children: ReactNode;
  onActivate?: () => void;
  preview: (entry: Entry | null) => void;
  open: (entry: Entry) => void;
}) {
  return (
    <button
      type="button"
      className={className}
      aria-label={entry.title}
      onMouseEnter={() => preview(entry)}
      onMouseLeave={() => preview(null)}
      onFocus={() => preview(entry)}
      onBlur={() => preview(null)}
      onClick={() => (onActivate ? onActivate() : open(entry))}
      onContextMenu={(event) => {
        event.preventDefault();
        open(entry);
      }}
    >
      {children}
    </button>
  );
}
