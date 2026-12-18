"use client";

import { useId, type ReactNode } from "react";
import { plaid } from "@/lib/plaid";
import type { IconName, SlotKind, Tone } from "@/lib/types";

type IconProps = { className?: string };

const plateFill: Record<Tone, [string, string]> = {
  combat: ["#7a382c", "#2c1410"],
  magic: ["#31527e", "#121a28"],
  adventure: ["#7a6230", "#2a220f"],
  earth: ["#4e6234", "#1a1c12"],
  neutral: ["#4a4034", "#1c1814"],
};

function starPoints(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.42;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`);
  }
  return pts.join(" ");
}

function Plate({
  tone,
  shape,
  className,
  children,
}: IconProps & { tone: Tone; shape: "round" | "square"; children: ReactNode }) {
  const id = useId().replace(/:/g, "");
  const [light, dark] = plateFill[tone];
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-g`} cx="50%" cy="38%" r="68%">
          <stop offset="0%" stopColor={light} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
        <clipPath id={`${id}-c`}>
          {shape === "round" ? (
            <circle cx="32" cy="32" r="24" />
          ) : (
            <rect x="6" y="6" width="52" height="52" rx="3" />
          )}
        </clipPath>
      </defs>
      {shape === "round" ? (
        <>
          <circle cx="32" cy="32" r="31" fill="#1a1208" />
          <circle cx="32" cy="32" r="29" fill={`url(#${id}-g)`} stroke="#e6d3a4" strokeWidth="1.4" />
        </>
      ) : (
        <>
          <rect x="1" y="1" width="62" height="62" rx="4" fill="#120f0c" stroke="#e6d3a4" strokeWidth="1.4" />
          <rect x="4" y="4" width="56" height="56" rx="3" fill={`url(#${id}-g)`} />
        </>
      )}
      <g clipPath={`url(#${id}-c)`}>{children}</g>
    </svg>
  );
}

function Sword() {
  return (
    <>
      <path d="M32 10 L36 42 L32 46 L28 42 Z" fill="#f4f1ea" />
      <path d="M32 14 L34 40 L32 42 L30 40 Z" fill="#c5ccd4" />
      <rect x="22" y="42" width="20" height="4" rx="1" fill="#e6d3a4" />
      <rect x="30" y="46" width="4" height="8" rx="1" fill="#6b4423" />
    </>
  );
}

function Cards() {
  return (
    <>
      <g transform="rotate(-16 22 34)">
        <rect x="12" y="16" width="16" height="24" rx="1.5" fill="#f7f1e4" stroke="#2a1c10" strokeWidth="1" />
      </g>
      <g transform="rotate(14 42 34)">
        <rect x="34" y="16" width="16" height="24" rx="1.5" fill="#1b3f66" stroke="#e6d3a4" strokeWidth="1" />
      </g>
      <rect x="24" y="14" width="16" height="24" rx="1.5" fill="#f7f1e4" stroke="#2a1c10" strokeWidth="1" />
      <text x="32" y="31" textAnchor="middle" fontSize="13" fontFamily="Georgia, serif" fill="#a32020">
        3
      </text>
    </>
  );
}

function Bust({ mark }: { mark?: ReactNode }) {
  return (
    <>
      <circle cx="32" cy="24" r="8" fill="#e6d3a4" />
      <path d="M16 52 Q16 36 32 36 Q48 36 48 52 Z" fill="#e6d3a4" />
      <path d="M22 20 Q32 12 42 20 L40 22 Q32 16 24 22 Z" fill="#1b3f66" />
      {mark}
    </>
  );
}

export function PortraitEmblem({ className }: IconProps) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 168 190" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#245074" />
          <stop offset="100%" stopColor="#0c1824" />
        </linearGradient>
      </defs>
      <rect width="168" height="190" fill={`url(#${id}-sea)`} />
      <rect x="8" y="8" width="152" height="174" fill="none" stroke="#e6d3a4" strokeWidth="1.5" />
      <polygon points={starPoints(64, 40, 7)} fill="#e6d3a4" />
      <polygon points={starPoints(84, 32, 8)} fill="#e6d3a4" />
      <polygon points={starPoints(104, 40, 7)} fill="#e6d3a4" />
      <g fill="none" stroke="#e6d3a4" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="84" cy="78" r="10" />
        <path d="M84 88 V132" />
        <path d="M64 104 H104" />
        <path d="M58 128 Q84 112 110 128 Q98 156 84 134 Q70 156 58 128" />
      </g>
    </svg>
  );
}

/** Stroke outlines for framed (non-empty placeholder) marks. */
const marks: Record<SlotKind, ReactNode> = {
  helm: <path d="M20 42 V30 Q32 16 44 30 V42" />,
  cape: <path d="M24 16 L44 22 L36 50 L22 44 Z" />,
  neck: (
    <>
      <path d="M24 22 Q32 30 40 22" />
      <circle cx="32" cy="38" r="6" />
    </>
  ),
  weapon: <path d="M40 16 L24 44 M22 46 H34" />,
  shield: <path d="M22 16 H42 L42 32 Q32 50 22 32 Z" />,
  armor: <path d="M22 20 L16 28 L22 30 V48 H42 V30 L48 28 L42 20 L32 28 Z" />,
  ring: <circle cx="32" cy="32" r="8" />,
  boots: <path d="M26 16 H36 V36 H44 V46 H22 V36 H26 Z" />,
  misc: <path d="M32 16 L44 32 L32 48 L20 32 Z" />,
  ballista: <path d="M16 40 L32 18 L48 40 M32 18 V46" />,
  ammo: <path d="M18 28 H46 V44 H18 Z M22 28 V22 H42 V28" />,
  tent: <path d="M12 46 L32 16 L52 46 Z" />,
  catapult: <path d="M16 44 H48 M20 44 L40 24 M40 24 H50" />,
  spellbook: <path d="M18 16 H34 V48 H18 Z M34 16 H48 V48 H34" />,
  pack: <path d="M22 26 H42 V48 H22 Z M26 26 V20 H38 V26" />,
  troop: (
    <>
      <circle cx="32" cy="24" r="6" />
      <path d="M20 48 Q20 34 32 34 Q44 34 44 48" />
    </>
  ),
};

/**
 * Filled silhouettes for empty HeroScr-style slots.
 * In the original game these glyphs are painted into the leather recess
 * (dark umber shapes, soft gold rim) — not stroke outlines.
 */
const emptyMarks: Record<SlotKind, ReactNode> = {
  helm: <path d="M18 44 V28 Q32 12 46 28 V44 H40 V32 Q32 22 24 32 V44 Z" />,
  cape: <path d="M22 14 L46 22 L38 52 L20 44 Z" />,
  neck: (
    <>
      <path d="M22 20 Q32 32 42 20 L40 24 Q32 34 24 24 Z" />
      <circle cx="32" cy="40" r="7" />
    </>
  ),
  weapon: (
    <>
      <path d="M42 12 L26 46 L22 44 L38 10 Z" />
      <rect x="20" y="44" width="16" height="5" rx="1" />
    </>
  ),
  shield: <path d="M20 14 H44 V34 Q32 54 20 34 Z" />,
  armor: <path d="M22 18 L14 28 L22 32 V50 H42 V32 L50 28 L42 18 L32 26 Z" />,
  ring: (
    <path
      fillRule="evenodd"
      d="M32 20 a12 12 0 1 1 0 24 a12 12 0 1 1 0 -24 M32 26.5 a5.5 5.5 0 1 0 0 11 a5.5 5.5 0 1 0 0 -11"
    />
  ),
  boots: <path d="M24 12 H38 V34 H46 V50 H20 V34 H24 Z" />,
  misc: <path d="M32 12 L48 32 L32 52 L16 32 Z" />,
  ballista: (
    <>
      <path d="M14 42 L32 16 L50 42 Z" />
      <rect x="29" y="16" width="6" height="34" />
    </>
  ),
  ammo: (
    <>
      <rect x="16" y="26" width="32" height="20" rx="2" />
      <path d="M20 26 V18 H44 V26" />
    </>
  ),
  tent: <path d="M10 48 L32 12 L54 48 Z" />,
  catapult: (
    <>
      <rect x="14" y="42" width="36" height="6" rx="1" />
      <path d="M18 42 L40 20 H52 L40 42 Z" />
    </>
  ),
  spellbook: (
    <>
      <path d="M16 14 H34 V50 H16 Z" />
      <path d="M34 14 H50 V50 H34 Z" />
    </>
  ),
  /* Backpack empties in HeroScr are bare recessed wells — no glyph. */
  pack: null,
  troop: (
    <>
      <circle cx="32" cy="22" r="8" />
      <path d="M16 52 Q16 32 32 32 Q48 32 48 52 Z" />
    </>
  ),
};

export function SlotMark({
  kind,
  className,
  plain,
}: {
  kind: SlotKind;
  className?: string;
  plain?: boolean;
}) {
  if (plain) {
    const glyph = emptyMarks[kind];
    if (!glyph) {
      return <svg viewBox="0 0 64 64" className={className} aria-hidden="true" />;
    }
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <g
          fill="#0c0806"
          stroke="#7a5a30"
          strokeWidth="1.1"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0.72"
        >
          {glyph}
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="61" height="61" rx="2" fill="#24160e" stroke="#e6c56a" strokeWidth="2" />
      <rect x="6" y="6" width="52" height="52" fill="#1a100c" />
      <g fill="none" stroke="#c6a15a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {marks[kind]}
      </g>
    </svg>
  );
}

export function HeroSilhouette({ className }: IconProps) {
  return (
    <svg viewBox="0 0 270 340" className={className} aria-hidden="true">
      <g fill="#9a1e26" stroke="#f0d48a" strokeWidth="2" strokeLinejoin="round">
        <path d="M154 74 C110 66 70 64 36 72 C28 76 26 88 36 92 C72 98 112 94 152 98 Z" />
        <path d="M36 62 C22 62 14 78 22 92 C32 104 52 100 54 84 C56 70 48 62 36 62 Z" />
        <path d="M148 80 C146 130 128 180 116 236 C106 278 126 308 152 318 L170 334 L190 316 C216 302 232 248 222 186 C214 140 204 108 194 84 Z" />
        <path d="M188 98 C222 124 254 168 256 214 C258 258 244 292 224 306 C210 272 218 214 206 164 C200 132 194 110 188 98 Z" />
        <path d="M176 12 C200 12 216 32 214 54 C212 74 196 84 176 84 C156 84 140 72 142 50 C144 26 154 12 176 12 Z" />
      </g>
    </svg>
  );
}

export function FormationGlyph({
  kind,
  className,
}: {
  kind: "tight" | "loose" | "split";
  className?: string;
}) {
  if (kind === "split") {
    return (
      <svg viewBox="0 0 48 36" className={className} aria-hidden="true">
        <path d="M10 18 H22 M26 18 H38" stroke="#f0d48a" strokeWidth="2" />
        <path d="M16 12 L8 18 L16 24 M32 12 L40 18 L32 24" fill="none" stroke="#f0d48a" strokeWidth="2" />
      </svg>
    );
  }
  const gap = kind === "tight" ? 10 : 16;
  return (
    <svg viewBox="0 0 48 36" className={className} aria-hidden="true">
      {[0, 1, 2].map((index) => {
        const x = 24 + (index - 1) * gap;
        return (
          <g key={index} fill="#f0d48a">
            <circle cx={x} cy="10" r="3" />
            <path d={`M${x - 5} 28 Q${x - 5} 16 ${x} 16 Q${x + 5} 16 ${x + 5} 28`} />
          </g>
        );
      })}
    </svg>
  );
}

export function ScrollGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M16 12 H34 V36 H16 Z" fill="#f4efe2" stroke="#e6c56a" strokeWidth="1.4" />
      <path d="M16 14 Q10 16 12 22 Q10 28 16 30" fill="none" stroke="#e6c56a" strokeWidth="1.6" />
      <path d="M34 16 Q40 18 38 24 Q40 30 34 32" fill="none" stroke="#e6c56a" strokeWidth="1.6" />
      <path d="M20 18 H30 M20 23 H30 M20 28 H26" stroke="#6b4423" strokeWidth="1.2" />
    </svg>
  );
}

export function DismissGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="20" r="7" fill="#e6d3a4" />
      <path d="M12 40 Q12 28 24 28 Q36 28 36 40 Z" fill="#e6d3a4" />
      <circle cx="24" cy="24" r="14" fill="none" stroke="#e6c56a" strokeWidth="2.2" />
      <path d="M14 34 L34 14" stroke="#c4552a" strokeWidth="2.4" />
    </svg>
  );
}

export function ChestGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="10" y="20" width="28" height="18" rx="2" fill="#8a6830" stroke="#e6c56a" strokeWidth="1.4" />
      <path d="M10 26 H38" stroke="#e6c56a" strokeWidth="1.4" />
      <rect x="14" y="14" width="20" height="8" rx="1" fill="#c6a15a" stroke="#e6c56a" strokeWidth="1.2" />
      <circle cx="24" cy="30" r="2.2" fill="#f0d48a" />
      <rect x="22.5" y="30" width="3" height="6" fill="#f0d48a" />
    </svg>
  );
}

function EarthIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <path d="M10 48 L20 32 L28 40 L36 22 L54 48 Z" fill="#6b5344" />
      <path d="M16 48 L26 36 L34 44 L42 30 L50 48 Z" fill="#8d7360" />
      <path d="M30 30 Q36 18 42 28" fill="#3e5a30" />
      <path d="M36 28 V18" stroke="#2f4a24" strokeWidth="1.6" />
      <circle cx="36" cy="16" r="2.4" fill="#6d8a48" />
    </Plate>
  );
}

function CanastaIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <Cards />
    </Plate>
  );
}

function WisdomIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <ellipse cx="32" cy="36" rx="14" ry="15" fill="#c4a574" />
      <path d="M18 30 L24 16 L30 30" fill="#8d6b3e" />
      <path d="M46 30 L40 16 L34 30" fill="#8d6b3e" />
      <circle cx="26" cy="34" r="5" fill="#f7f1e4" />
      <circle cx="38" cy="34" r="5" fill="#f7f1e4" />
      <circle cx="26.5" cy="34.5" r="2.2" fill="#1a120c" />
      <circle cx="38.5" cy="34.5" r="2.2" fill="#1a120c" />
      <path d="M32 38 L29 43 H35 Z" fill="#e0a04a" />
      <path d="M22 46 Q32 52 42 46" fill="#a68450" />
    </Plate>
  );
}

function LearningIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <path d="M14 30 H30 Q32 42 14 46 Z" fill="#f4efe2" />
      <path d="M50 30 H34 Q32 42 50 46 Z" fill="#e7d3a4" />
      <path d="M32 30 V46" stroke="#6b4423" strokeWidth="1.2" />
      <rect x="20" y="22" width="3" height="12" fill="#f7f1e4" />
      <rect x="30" y="16" width="3" height="16" fill="#f7f1e4" />
      <rect x="40" y="22" width="3" height="12" fill="#f7f1e4" />
      <circle cx="21.5" cy="20" r="1.7" fill="#c4552a" />
      <circle cx="31.5" cy="14" r="1.7" fill="#6aa4c8" />
      <circle cx="41.5" cy="20" r="1.7" fill="#6d8a48" />
    </Plate>
  );
}

function TacticsIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="square" {...props}>
      <path d="M16 16 H46 V48 H18 L16 16 Z" fill="#f4efe2" />
      <path d="M16 16 L20 12 H48 L46 16" fill="#e6d3a4" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => (
          <circle
            key={`${row}-${col}`}
            cx={24 + col * 8}
            cy={24 + row * 8}
            r={row === 0 ? 2.4 : 1.8}
            fill={row === 0 ? "#8e1c22" : "#1b3f66"}
          />
        )),
      )}
    </Plate>
  );
}

function DiplomacyIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <path
        d="M12 40 Q14 26 24 30 L30 24 L34 32 L28 40 Q18 44 12 40 Z"
        fill="#f4efe2"
        stroke="#2a1c10"
        strokeWidth="1"
      />
      <path
        d="M52 40 Q50 26 40 30 L34 24 L30 32 L36 40 Q46 44 52 40 Z"
        fill="#e7c99a"
        stroke="#2a1c10"
        strokeWidth="1"
      />
      <path d="M22 34 H28 M36 34 H42" stroke="#2a1c10" strokeWidth="1" />
    </Plate>
  );
}

function ScholarIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <path d="M14 28 H30 Q32 40 14 46 Z" fill="#f4efe2" />
      <path d="M50 28 H34 Q32 40 50 46 Z" fill="#d7e4f2" />
      <circle cx="24" cy="24" r="5" fill="none" stroke="#e6d3a4" strokeWidth="1.5" />
      <circle cx="36" cy="24" r="5" fill="none" stroke="#e6d3a4" strokeWidth="1.5" />
      <path d="M29 24 H31" stroke="#e6d3a4" strokeWidth="1.5" />
      <path d="M40 14 L48 36" stroke="#6b4423" strokeWidth="2" />
      <path d="M48 36 L44 34 L50 32 Z" fill="#1a120c" />
    </Plate>
  );
}

function OffenseIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="square" {...props}>
      <g transform="rotate(-28 32 32)">
        <path d="M32 14 L35 40 L32 44 L29 40 Z" fill="#f4f1ea" />
        <rect x="26" y="40" width="12" height="3" fill="#e6d3a4" />
        <rect x="30.2" y="43" width="3.6" height="6" fill="#6b4423" />
      </g>
      <g transform="rotate(28 32 32)">
        <path d="M32 14 L35 40 L32 44 L29 40 Z" fill="#d5dde4" />
        <rect x="26" y="40" width="12" height="3" fill="#c6a15a" />
        <rect x="30.2" y="43" width="3.6" height="6" fill="#6b4423" />
      </g>
    </Plate>
  );
}

function AttackIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="square" {...props}>
      <Sword />
    </Plate>
  );
}

function DefenseIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <path d="M20 14 H44 L44 34 Q32 54 20 34 Z" fill="#8eb4d8" stroke="#f4efe2" strokeWidth="1.4" />
      <path d="M32 18 V40" stroke="#1a3a5c" strokeWidth="2" />
    </Plate>
  );
}

function PowerIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <path d="M14 26 H30 Q32 40 14 46 Z" fill="#f4efe2" />
      <path d="M50 26 H34 Q32 40 50 46 Z" fill="#8e2c2c" />
      <path d="M32 26 V46" stroke="#6b4423" strokeWidth="1.2" />
      <polygon points={starPoints(32, 18, 8)} fill="#f8efd4" />
    </Plate>
  );
}

function KnowledgeIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <path d="M16 16 H46 V48 H16 Z" fill="#1e4d86" />
      <path d="M16 16 H46 V48 H16 Z" fill="none" stroke="#e6d3a4" strokeWidth="1.5" />
      <path d="M21 24 H41 M21 30 H41 M21 36 H34" stroke="#d7e4f2" strokeWidth="1.6" />
      <path d="M16 16 H46 L42 20 H20 Z" fill="#2f6d9a" />
    </Plate>
  );
}

function MoraleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={props.className} aria-hidden="true">
      <path d="M32 26 L6 22 L4 30 L18 32 L28 40 Z" fill="#a6843d" />
      <path d="M32 26 L58 22 L60 30 L46 32 L36 40 Z" fill="#e6c56a" />
      <path d="M18 28 L8 24 L14 34 Z" fill="#6a4420" />
      <path d="M46 28 L56 24 L50 34 Z" fill="#f0d48a" />
      <path d="M28 30 H36 L33 52 Z" fill="#8a6830" />
      <circle cx="32" cy="16" r="6" fill="#f0d48a" />
      <path d="M36 14 L46 12 L37 20 Z" fill="#e6c56a" />
      <circle cx="30" cy="15" r="1.2" fill="#2a1c10" />
    </svg>
  );
}

function LuckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={props.className} aria-hidden="true">
      <circle cx="18" cy="20" r="10" fill="#efe8dc" />
      <circle cx="14.5" cy="19" r="2.2" fill="#1a120c" />
      <circle cx="21.5" cy="19" r="2.2" fill="#1a120c" />
      <path d="M14 25 H22" stroke="#1a120c" strokeWidth="1.4" />
      <path d="M15 28 H21 L19 36 H17 Z" fill="#d7d0c4" />
      <circle cx="46" cy="14" r="7" fill="none" stroke="#e6e2d8" strokeWidth="2.4" />
      <path d="M44 8 L46 4 L48 8" fill="#f8efd4" />
      <path d="M28 42 H56" stroke="#e6c56a" strokeWidth="2" />
      <path d="M34 42 L28 54 H42 Z" fill="#c6a15a" stroke="#f0d48a" strokeWidth="1" />
      <path d="M50 42 L44 54 H58 Z" fill="#c6a15a" stroke="#f0d48a" strokeWidth="1" />
      <path d="M42 42 V50" stroke="#f0d48a" strokeWidth="1.6" />
    </svg>
  );
}

function SpecialtyIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <polygon points={starPoints(20, 34, 7)} fill="#e6d3a4" />
      <polygon points={starPoints(32, 24, 8)} fill="#f8efd4" />
      <polygon points={starPoints(44, 34, 7)} fill="#e6d3a4" />
    </Plate>
  );
}

function XpIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <polygon points={starPoints(32, 32, 14)} fill="#e6d3a4" />
    </Plate>
  );
}

function ManaIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <path d="M18 18 H42 V40 Q32 48 22 40 V18 Z" fill="#f4efe2" />
      <path d="M18 18 Q12 24 18 30" fill="none" stroke="#c6a15a" strokeWidth="2" />
      <path d="M42 18 Q48 24 42 30" fill="none" stroke="#c6a15a" strokeWidth="2" />
      <path d="M24 26 H38 M24 32 H34" stroke="#6b4423" strokeWidth="1.4" />
    </Plate>
  );
}

function EmblemIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <g fill="none" stroke="#e6d3a4" strokeWidth="2" strokeLinecap="round">
        <circle cx="32" cy="22" r="5" />
        <path d="M32 27 V46 M22 34 H42" />
        <path d="M20 44 Q32 36 44 44" />
      </g>
    </Plate>
  );
}

function ShirtIcon(props: IconProps) {
  const id = useId().replace(/:/g, "");
  const shirt =
    "M18 20 L10 28 L16 32 L20 26 V50 H44 V26 L48 32 L54 28 L46 20 L38 18 L32 26 L26 18 Z";
  return (
    <Plate tone="neutral" shape="square" {...props}>
      <clipPath id={`${id}-shirt`}>
        <path d={shirt} />
      </clipPath>
      <g clipPath={`url(#${id}-shirt)`}>
        <rect x="0" y="0" width="64" height="64" fill={plaid.ground} />
        {Array.from({ length: 7 }, (_, index) => {
          const at = 10 + index * 7;
          return (
            <g key={at}>
              <rect x="0" y={at} width="64" height="1.15" fill={plaid.brown} />
              <rect x={at} y="0" width="1.15" height="64" fill={plaid.brown} />
              <rect x="0" y={at + 3.4} width="64" height="0.55" fill={plaid.cream} />
              <rect x={at + 3.4} y="0" width="0.55" height="64" fill={plaid.cream} />
            </g>
          );
        })}
        <rect x="36" y="32" width="8" height="7" fill="none" stroke={plaid.brown} strokeWidth="0.8" />
      </g>
      <path
        d="M25 18 L32 27 L39 18 L34 15 H30 Z"
        fill={plaid.ground}
        stroke={plaid.brown}
        strokeWidth="0.6"
      />
      <path d="M30 19 L32 24 L34 19 Z" fill={plaid.cream} />
      <circle cx="32" cy="34" r="0.9" fill="#f7f1e6" />
      <circle cx="32" cy="40" r="0.9" fill="#f7f1e6" />
      <circle cx="32" cy="46" r="0.9" fill="#f7f1e6" />
    </Plate>
  );
}

function RakeIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      {/* Triple-claw garden rake / cultivator — SVG fallback when the PNG fails */}
      <path d="M18 12 L36 40" stroke="#c4a574" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M24 20 L32 18" stroke="#2f6d4f" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M34 38 L48 28 M34 38 L50 38 M34 38 L48 48"
        fill="none"
        stroke="#3a5a3a"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="36" cy="40" r="2.2" fill="#c5ccd4" stroke="#f4efe2" strokeWidth="0.8" />
    </Plate>
  );
}

function BrushIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      <path d="M18 12 L30 40" stroke="#6b4423" strokeWidth="4" strokeLinecap="round" />
      <rect x="26" y="36" width="10" height="6" rx="1" fill="#d5dde4" transform="rotate(28 31 39)" />
      <path d="M30 42 L40 52 L34 54 Z" fill="#e4d2a8" />
      <circle cx="42" cy="50" r="3" fill="#2f6d4f" />
    </Plate>
  );
}

function HatIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      <path d="M12 40 Q32 50 54 36 L50 42 Q32 54 14 44 Z" fill="#1a140c" />
      <path d="M16 38 Q18 18 34 16 Q50 18 48 36 L16 40 Z" fill="#f7f1e4" />
      <path d="M18 34 H46" stroke="#c6a15a" strokeWidth="2.4" />
      <circle cx="33" cy="26" r="3.2" fill="none" stroke="#c6a15a" strokeWidth="1.2" />
      <path d="M33 23.2 V28.8 M30.2 26 H35.8" stroke="#c6a15a" strokeWidth="1" />
    </Plate>
  );
}

function SashIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      <path
        d="M18 16 C36 12 50 26 44 40 C38 52 22 50 16 38 C12 28 20 22 30 26 L26 50"
        fill="none"
        stroke="#e6c56a"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M18 16 C36 12 50 26 44 40 C38 52 22 50 16 38 C12 28 20 22 30 26 L26 50"
        fill="none"
        stroke="#a32030"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="30" cy="30" r="5.5" fill="#e6c56a" stroke="#8a6a32" />
      <circle cx="30" cy="30" r="2.2" fill="#a32030" />
    </Plate>
  );
}

function BandIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      <ellipse cx="32" cy="34" rx="15" ry="11" fill="none" stroke="#c6a15a" strokeWidth="5" />
      <ellipse cx="32" cy="34" rx="15" ry="11" fill="none" stroke="#f7e7a8" strokeWidth="1.5" />
    </Plate>
  );
}

function BoatShoe() {
  return (
    <g>
      <path d="M4 16 Q6 7 18 7 H42 Q50 7 50 14 V18 H6 Q1 18 4 16 Z" fill="#8a542c" />
      <path d="M8 9 Q14 6 20 8 H30 Q22 5 16 8" fill="#c4884a" />
      <path d="M16 3 H21 L20 7 H17 Z M27 3 H32 L31 7 H28 Z" fill="#e6c48a" />
      <path d="M17 6 H31" stroke="#e6c48a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M10 9 Q7 13 9 17" fill="none" stroke="#f4ead4" strokeWidth="0.9" />
      <path d="M5 17 H50" stroke="#f4ead4" strokeWidth="1.15" />
      <path d="M6 18 H50 V21 H10 Q4 21 6 18 Z" fill="#3d2814" />
      <path d="M32 20 H48 V23 H34 Q30 23 32 20 Z" fill="#2a1c10" />
    </g>
  );
}

function BoatShoesIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      {/* Pair of brown boat shoes — SVG fallback when the PNG fails */}
      <g transform="translate(10 2) scale(0.78)">
        <BoatShoe />
      </g>
      <g transform="translate(4 28)">
        <BoatShoe />
      </g>
    </Plate>
  );
}

function DeckIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <Cards />
    </Plate>
  );
}

function PotIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <path d="M20 30 H44 L40 50 H24 Z" fill="#8a4b32" />
      <ellipse cx="32" cy="30" rx="14" ry="4" fill="#e4d2a8" />
      <path d="M16 32 H22 M42 32 H48" stroke="#e6d3a4" strokeWidth="2" />
      <path d="M36 28 C44 20 40 14 48 12" fill="none" stroke="#f7f1e4" strokeWidth="2" />
      <path d="M40 18 H48 M38 22 H46" stroke="#2a1c10" strokeWidth="1" />
    </Plate>
  );
}

function SpellbookIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <path d="M14 14 H32 V50 H14 Z" fill="#6b4423" />
      <path d="M32 14 H50 V50 H32 Z" fill="#f4efe2" />
      <path d="M36 22 H46 M36 28 H46 M36 34 H44" stroke="#6b4423" strokeWidth="1.4" />
      <circle cx="23" cy="32" r="5" fill="#6d8a48" />
    </Plate>
  );
}

function CatapultIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      <path d="M14 46 H50" stroke="#6b4423" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 46 L38 22" stroke="#8a6830" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M38 22 H52" stroke="#c6a15a" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="38" cy="22" r="3.2" fill="#e6c56a" stroke="#6b4423" strokeWidth="1.2" />
      <path d="M24 46 L24 34 M44 46 L44 38" stroke="#6b4423" strokeWidth="2" strokeLinecap="round" />
    </Plate>
  );
}

function TentIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      <path d="M12 48 L32 16 L52 48 Z" fill="#c6a15a" stroke="#6b4423" strokeWidth="1.6" />
      <path d="M32 16 V48" stroke="#8a6830" strokeWidth="1.8" />
      <path d="M24 48 H40" stroke="#6b4423" strokeWidth="2" strokeLinecap="round" />
      <circle cx="28" cy="36" r="2.2" fill="#e6c56a" stroke="#6b4423" strokeWidth="1" />
    </Plate>
  );
}

function SeamenIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <Bust mark={<path d="M28 40 H36 M32 37 V44" stroke="#1b3f66" strokeWidth="1.4" />} />
    </Plate>
  );
}

function LookoutsIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <Bust
        mark={
          <g stroke="#1b3f66" strokeWidth="1.6" fill="none">
            <circle cx="40" cy="30" r="4" />
            <path d="M36 33 L30 40" />
          </g>
        }
      />
    </Plate>
  );
}

function DeckhandsIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <Bust mark={<circle cx="32" cy="44" r="4" fill="none" stroke="#1b3f66" strokeWidth="1.5" />} />
    </Plate>
  );
}

function GrandElvesIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <Bust
        mark={
          <g stroke="#1b3f66" strokeWidth="1.5" fill="none">
            <path d="M38 26 L46 34" />
            <path d="M40 28 L34 42" />
            <path d="M42 30 Q36 34 40 40" />
          </g>
        }
      />
    </Plate>
  );
}

function ShieldSpellIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <path d="M20 16 H44 L44 34 Q32 52 20 34 Z" fill="#d7e4c8" stroke="#f4efe2" strokeWidth="1.2" />
    </Plate>
  );
}

function SlowIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <path d="M24 18 H40 L32 32 L40 46 H24 L32 32 Z" fill="#e6d3a4" />
    </Plate>
  );
}

function StoneIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <rect x="18" y="28" width="12" height="10" fill="#b7b7ae" />
      <rect x="30" y="22" width="14" height="12" fill="#9aa39a" />
      <rect x="22" y="38" width="18" height="10" fill="#c5ccc4" />
    </Plate>
  );
}

function ViewEarthIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <path d="M12 42 Q24 30 32 40 Q42 28 54 42 V50 H12 Z" fill="#3e5a30" />
      <circle cx="32" cy="24" r="7" fill="#f4efe2" />
      <circle cx="32" cy="24" r="3" fill="#1a3a5c" />
    </Plate>
  );
}

function QuicksandIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <ellipse cx="32" cy="40" rx="16" ry="8" fill="#c6a15a" />
      <circle cx="26" cy="38" r="2" fill="#6b4423" />
      <circle cx="34" cy="42" r="2" fill="#6b4423" />
      <circle cx="40" cy="37" r="1.6" fill="#6b4423" />
    </Plate>
  );
}

function AntimagicIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <polygon points={starPoints(32, 32, 12)} fill="#e6d3a4" />
      <path d="M18 18 L46 46" stroke="#7a382c" strokeWidth="3" />
    </Plate>
  );
}

function PortalIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="square" {...props}>
      <path d="M20 48 V28 Q32 12 44 28 V48" fill="#1b3f66" stroke="#e6d3a4" strokeWidth="1.4" />
      <path d="M28 48 V34 H36 V48" fill="#e6d3a4" />
    </Plate>
  );
}

function ImplosionIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="square" {...props}>
      <circle cx="32" cy="32" r="12" fill="#2a1c10" stroke="#e6d3a4" strokeWidth="1.4" />
      <path d="M32 20 V44 M20 32 H44 M24 24 L40 40 M40 24 L24 40" stroke="#c4552a" strokeWidth="1.4" />
    </Plate>
  );
}

function BlessIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <path d="M20 42 V28 L32 18 L44 28 V42" fill="none" stroke="#e6f4ff" strokeWidth="2" strokeLinejoin="round" />
      <path d="M28 36 Q32 30 36 36" fill="none" stroke="#6aa4c8" strokeWidth="1.6" />
      <circle cx="32" cy="24" r="4" fill="#f4efe2" />
    </Plate>
  );
}

function CurseIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="square" {...props}>
      <path d="M22 22 L42 42 M42 22 L22 42" stroke="#e6d3a4" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="32" r="14" fill="none" stroke="#c4552a" strokeWidth="1.6" />
    </Plate>
  );
}

function HasteIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <path d="M18 40 H46" stroke="#6b4423" strokeWidth="1.4" />
      <path d="M28 40 L40 20 L46 28 L34 40 Z" fill="#d7d3c4" stroke="#e6d3a4" strokeWidth="1.2" />
      <path d="M24 32 H36" stroke="#8a6830" strokeWidth="2" strokeLinecap="round" />
    </Plate>
  );
}

function MagicArrowIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="square" {...props}>
      <path d="M16 40 L44 24" stroke="#f4efe2" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M36 22 L46 24 L40 32 Z" fill="#c4552a" />
      <circle cx="22" cy="36" r="3" fill="#6aa4c8" />
    </Plate>
  );
}

function FireballIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="square" {...props}>
      <circle cx="32" cy="32" r="11" fill="#c4552a" />
      <circle cx="32" cy="28" r="7" fill="#e6c56a" />
      <circle cx="32" cy="26" r="3" fill="#f4efe2" />
    </Plate>
  );
}

function DispelIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <polygon points={starPoints(32, 32, 10)} fill="none" stroke="#e6f4ff" strokeWidth="1.6" />
      <circle cx="32" cy="32" r="4" fill="#6aa4c8" opacity="0.7" />
      <path d="M20 20 Q32 12 44 20" fill="none" stroke="#6aa4c8" strokeWidth="1.4" />
    </Plate>
  );
}

function TeleportIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="square" {...props}>
      <ellipse cx="32" cy="36" rx="14" ry="6" fill="#245074" />
      <path d="M32 14 Q44 24 32 34 Q20 24 32 14 Z" fill="#6aa4c8" stroke="#e6f4ff" strokeWidth="1.2" />
      <circle cx="32" cy="22" r="3" fill="#f4efe2" />
    </Plate>
  );
}

function BlindIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="square" {...props}>
      <ellipse cx="32" cy="32" rx="14" ry="9" fill="#f4efe2" />
      <circle cx="32" cy="32" r="5" fill="#1a3a5c" />
      <path d="M16 18 L48 46" stroke="#7a382c" strokeWidth="2.8" strokeLinecap="round" />
    </Plate>
  );
}

const icons = {
  earth: EarthIcon,
  canasta: CanastaIcon,
  wisdom: WisdomIcon,
  learning: LearningIcon,
  tactics: TacticsIcon,
  diplomacy: DiplomacyIcon,
  scholar: ScholarIcon,
  offense: OffenseIcon,
  attack: AttackIcon,
  defense: DefenseIcon,
  power: PowerIcon,
  knowledge: KnowledgeIcon,
  morale: MoraleIcon,
  luck: LuckIcon,
  specialty: SpecialtyIcon,
  xp: XpIcon,
  mana: ManaIcon,
  emblem: EmblemIcon,
  shirt: ShirtIcon,
  rake: RakeIcon,
  brush: BrushIcon,
  hat: HatIcon,
  sash: SashIcon,
  band: BandIcon,
  boatShoes: BoatShoesIcon,
  deck: DeckIcon,
  pot: PotIcon,
  spellbook: SpellbookIcon,
  catapult: CatapultIcon,
  tent: TentIcon,
  seamen: SeamenIcon,
  lookouts: LookoutsIcon,
  deckhands: DeckhandsIcon,
  grandElves: GrandElvesIcon,
  shieldSpell: ShieldSpellIcon,
  slow: SlowIcon,
  stone: StoneIcon,
  viewEarth: ViewEarthIcon,
  quicksand: QuicksandIcon,
  antimagic: AntimagicIcon,
  portal: PortalIcon,
  implosion: ImplosionIcon,
  bless: BlessIcon,
  curse: CurseIcon,
  haste: HasteIcon,
  magicArrow: MagicArrowIcon,
  fireball: FireballIcon,
  dispel: DispelIcon,
  teleport: TeleportIcon,
  blind: BlindIcon,
} satisfies Record<IconName, (props: IconProps) => ReactNode>;

export function GameIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = icons[name];
  return <Icon className={className} />;
}
