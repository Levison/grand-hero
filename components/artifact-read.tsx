"use client";

import { useEffect, useId, useRef } from "react";
import { DiboxPlate } from "@/components/dibox-frame";
import { playButtonSound } from "@/lib/ui-sound";
import type { Entry } from "@/lib/types";

export function ArtifactRead({
  entry,
  mode,
  onClose,
}: {
  entry: Entry;
  mode: "dialog" | "peek";
  onClose: () => void;
}) {
  const titleId = useId();
  const bodyId = useId();
  const isPeek = mode === "peek";
  const plateRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isPeek) return;
    plateRef.current?.focus();
  }, [entry.id, isPeek]);

  function dismiss() {
    if (isPeek) return;
    playButtonSound();
    onClose();
  }

  return (
    <div
      className={`overlay dialog-layer${isPeek ? " is-peek" : ""}`}
      onClick={isPeek ? undefined : dismiss}
    >
      <DiboxPlate
        ref={plateRef}
        role="dialog"
        aria-modal={!isPeek}
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        data-mode={mode}
        className="artifact-read"
        onClick={(event) => {
          event.stopPropagation();
          dismiss();
        }}
      >
        <h2 id={titleId}>{entry.title}</h2>
        <p id={bodyId}>{entry.rule}</p>
        {entry.factors?.length ? (
          <ul className="artifact-factors">
            {entry.factors.map((factor) => (
              <li key={factor.label}>
                {factor.amount > 0 ? `+${factor.amount}` : factor.amount} {factor.label}
              </li>
            ))}
          </ul>
        ) : null}
        {entry.story ? <p>{entry.story}</p> : null}
      </DiboxPlate>
    </div>
  );
}
