"use client";

import { forwardRef, type ComponentProps } from "react";
import { publicPath } from "@/lib/public-path";

const CORNERS = [
  ["tl", "dibox-tl.png"],
  ["tr", "dibox-tr.png"],
  ["bl", "dibox-bl.png"],
  ["br", "dibox-br.png"],
] as const;

/**
 * dialgbox.def plate: leather center, edge strips, and the four corners.
 * The same frame the artifact peek already uses.
 */
export const DiboxPlate = forwardRef<HTMLElement, ComponentProps<"article">>(function DiboxPlate(
  { className, children, style, ...rest },
  ref,
) {
  const frame = {
    ["--leather-tex" as string]: `url("${publicPath("/textures/diboxbck.png")}")`,
    ["--dibox-t" as string]: `url("${publicPath("/ui/dibox-t.png")}")`,
    ["--dibox-b" as string]: `url("${publicPath("/ui/dibox-b.png")}")`,
    ["--dibox-l" as string]: `url("${publicPath("/ui/dibox-l.png")}")`,
    ["--dibox-r" as string]: `url("${publicPath("/ui/dibox-r.png")}")`,
  };

  return (
    <article
      ref={ref}
      className={["dibox-plate", className].filter(Boolean).join(" ")}
      style={{ ...frame, ...style }}
      {...rest}
    >
      <div className="artifact-edge artifact-edge-t" />
      <div className="artifact-edge artifact-edge-b" />
      <div className="artifact-edge artifact-edge-l" />
      <div className="artifact-edge artifact-edge-r" />
      {CORNERS.map(([place, file]) => (
        // Game frame pieces are palette sprites, not next/image sources.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={place}
          className={`artifact-corner is-${place}`}
          src={publicPath(`/ui/${file}`)}
          alt=""
          draggable={false}
        />
      ))}
      <div className="dibox-body">{children}</div>
    </article>
  );
});
