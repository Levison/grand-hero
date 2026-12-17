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
  belt: (
    <>
      <path d="M12 32 H52" />
      <rect x="26" y="26" width="12" height="12" />
    </>
  ),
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

export function SlotMark({ kind, className }: { kind: SlotKind; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="61" height="61" rx="4" fill="#120f0c" stroke="#6e5424" strokeWidth="2" />
      <rect x="6" y="6" width="52" height="52" rx="2" fill="#1c1814" />
      <g fill="none" stroke="#8a7350" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {marks[kind]}
      </g>
    </svg>
  );
}

function EarthIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="round" {...props}>
      <path d="M8 46 Q32 30 56 46 V54 H8 Z" fill="#3e5a30" />
      <path d="M12 46 Q32 34 52 46" fill="none" stroke="#6d8a48" strokeWidth="2" />
      <rect x="29" y="22" width="6" height="20" fill="#b7b7ae" />
      <circle cx="32" cy="20" r="4" fill="#8ea06a" />
    </Plate>
  );
}

function CanastaIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="round" {...props}>
      <Cards />
    </Plate>
  );
}

function WisdomIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="round" {...props}>
      <path d="M12 40 Q32 22 52 40" fill="none" stroke="#e6d3a4" strokeWidth="2" />
      <path d="M14 28 H30 Q32 40 14 42 Z" fill="#f4efe2" />
      <path d="M50 28 H34 Q32 40 50 42 Z" fill="#f4efe2" />
      <polygon points={starPoints(32, 18, 6)} fill="#e6d3a4" />
    </Plate>
  );
}

function LearningIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="round" {...props}>
      <path d="M18 44 L40 16" stroke="#f4efe2" strokeWidth="3" />
      <path d="M40 16 L36 18 L42 22 Z" fill="#f4efe2" />
      <path d="M16 46 Q28 40 34 46" fill="none" stroke="#e6d3a4" strokeWidth="2" />
      <path d="M40 36 L46 30 L48 38 Z" fill="#e6d3a4" />
    </Plate>
  );
}

function TacticsIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="round" {...props}>
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => {
          const forward = row === 0 && col !== 1;
          return (
            <circle
              key={`${row}-${col}`}
              cx={22 + col * 10}
              cy={22 + row * 10}
              r={forward ? 3.2 : 2.2}
              fill={forward ? "#f4efe2" : "#e6d3a4"}
            />
          );
        }),
      )}
    </Plate>
  );
}

function DiplomacyIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="round" {...props}>
      <path
        d="M14 34 Q18 22 26 28 Q30 18 34 30"
        fill="#f4efe2"
        stroke="#2a1c10"
        strokeWidth="1"
      />
      <path
        d="M50 34 Q46 22 38 28 Q34 18 30 30"
        fill="#f4efe2"
        stroke="#2a1c10"
        strokeWidth="1"
      />
      <path d="M20 36 H44" stroke="#e6d3a4" strokeWidth="2" />
    </Plate>
  );
}

function ScholarIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="round" {...props}>
      <path d="M12 26 H26 V44 H12 Z" fill="#f4efe2" />
      <path d="M38 20 H52 V38 H38 Z" fill="#d7e4f2" />
      <path d="M28 32 H36" stroke="#e6d3a4" strokeWidth="2" />
      <path d="M33 28 L38 32 L33 36" fill="none" stroke="#e6d3a4" strokeWidth="2" />
    </Plate>
  );
}

function OffenseIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="round" {...props}>
      <Sword />
      <path d="M18 22 L26 30" stroke="#f4efe2" strokeWidth="2" />
    </Plate>
  );
}

function AttackIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="round" {...props}>
      <Sword />
    </Plate>
  );
}

function DefenseIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="round" {...props}>
      <path d="M20 14 H44 L44 34 Q32 54 20 34 Z" fill="#8eb4d8" stroke="#f4efe2" strokeWidth="1.4" />
      <path d="M32 18 V40" stroke="#1a3a5c" strokeWidth="2" />
    </Plate>
  );
}

function PowerIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="round" {...props}>
      <polygon points={starPoints(32, 32, 16)} fill="#c9b6f2" />
      <polygon points={starPoints(32, 32, 7)} fill="#f4efe2" />
    </Plate>
  );
}

function KnowledgeIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="round" {...props}>
      <path d="M16 18 H46 V46 H16 Z" fill="#1f4d3a" />
      <path d="M16 18 H46 V46 H16 Z" fill="none" stroke="#e6d3a4" strokeWidth="1.5" />
      <path d="M22 26 H40 M22 32 H40 M22 38 H34" stroke="#e4d2a8" strokeWidth="2" />
    </Plate>
  );
}

function MoraleIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="round" {...props}>
      <circle cx="32" cy="32" r="14" fill="#f4efe2" />
      <circle cx="27" cy="30" r="1.4" fill="#2a1c10" />
      <circle cx="37" cy="30" r="1.4" fill="#2a1c10" />
      <path d="M26 36 Q32 41 38 36" fill="none" stroke="#2a1c10" strokeWidth="1.6" />
    </Plate>
  );
}

function LuckIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="round" {...props}>
      <g fill="#8a7350">
        <circle cx="32" cy="24" r="6" />
        <circle cx="26" cy="34" r="6" />
        <circle cx="38" cy="34" r="6" />
        <circle cx="32" cy="42" r="5" />
      </g>
    </Plate>
  );
}

function SpecialtyIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="round" {...props}>
      <polygon points={starPoints(20, 34, 7)} fill="#e6d3a4" />
      <polygon points={starPoints(32, 24, 8)} fill="#f8efd4" />
      <polygon points={starPoints(44, 34, 7)} fill="#e6d3a4" />
    </Plate>
  );
}

function XpIcon(props: IconProps) {
  return (
    <Plate tone="adventure" shape="round" {...props}>
      <polygon points={starPoints(32, 32, 14)} fill="#e6d3a4" />
    </Plate>
  );
}

function ManaIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="round" {...props}>
      <path d="M26 14 H38 L36 22 L42 28 V48 H22 V28 L28 22 Z" fill="#9fd0ea" stroke="#f4efe2" strokeWidth="1.2" />
      <path d="M24 34 H40 V48 H24 Z" fill="#2a6f9a" />
    </Plate>
  );
}

function EmblemIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="round" {...props}>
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

function TrowelIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      <path d="M16 14 L30 36" stroke="#6b4423" strokeWidth="5" strokeLinecap="round" />
      <path d="M28 32 L52 48 L36 54 L24 40 Z" fill="#c5ccd4" stroke="#f4efe2" strokeWidth="1" />
      <circle cx="40" cy="46" r="1.3" fill="#5a4632" />
      <circle cx="46" cy="50" r="1" fill="#5a4632" />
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
      <path d="M14 14 L28 14 L52 52 L38 52 Z" fill="#1b3f66" stroke="#e6d3a4" strokeWidth="1.3" />
      <path d="M18 14 L24 14 L48 52 L42 52 Z" fill="#2f6d9a" />
      <circle cx="33" cy="33" r="5.5" fill="#e6d3a4" />
      <circle cx="33" cy="33" r="2.4" fill="#1b3f66" />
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

function BeltIcon(props: IconProps) {
  return (
    <Plate tone="neutral" shape="square" {...props}>
      <rect x="8" y="28" width="48" height="8" rx="2" fill="#6b4423" />
      <rect x="26" y="24" width="12" height="16" rx="1" fill="#e6d3a4" stroke="#8a6a32" />
      <path d="M32 26 V38" stroke="#8a6a32" strokeWidth="1.4" />
      <circle cx="16" cy="32" r="1" fill="#2a1c10" />
      <circle cx="22" cy="32" r="1" fill="#2a1c10" />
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

function SeamenIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="round" {...props}>
      <Bust mark={<path d="M28 40 H36 M32 37 V44" stroke="#1b3f66" strokeWidth="1.4" />} />
    </Plate>
  );
}

function LookoutsIcon(props: IconProps) {
  return (
    <Plate tone="magic" shape="round" {...props}>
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
    <Plate tone="magic" shape="round" {...props}>
      <Bust mark={<circle cx="32" cy="44" r="4" fill="none" stroke="#1b3f66" strokeWidth="1.5" />} />
    </Plate>
  );
}

function ShieldSpellIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="round" {...props}>
      <path d="M20 16 H44 L44 34 Q32 52 20 34 Z" fill="#d7e4c8" stroke="#f4efe2" strokeWidth="1.2" />
    </Plate>
  );
}

function SlowIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="round" {...props}>
      <path d="M24 18 H40 L32 32 L40 46 H24 L32 32 Z" fill="#e6d3a4" />
    </Plate>
  );
}

function StoneIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="round" {...props}>
      <rect x="18" y="28" width="12" height="10" fill="#b7b7ae" />
      <rect x="30" y="22" width="14" height="12" fill="#9aa39a" />
      <rect x="22" y="38" width="18" height="10" fill="#c5ccc4" />
    </Plate>
  );
}

function ViewEarthIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="round" {...props}>
      <path d="M12 42 Q24 30 32 40 Q42 28 54 42 V50 H12 Z" fill="#3e5a30" />
      <circle cx="32" cy="24" r="7" fill="#f4efe2" />
      <circle cx="32" cy="24" r="3" fill="#1a3a5c" />
    </Plate>
  );
}

function QuicksandIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="round" {...props}>
      <ellipse cx="32" cy="40" rx="16" ry="8" fill="#c6a15a" />
      <circle cx="26" cy="38" r="2" fill="#6b4423" />
      <circle cx="34" cy="42" r="2" fill="#6b4423" />
      <circle cx="40" cy="37" r="1.6" fill="#6b4423" />
    </Plate>
  );
}

function AntimagicIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="round" {...props}>
      <polygon points={starPoints(32, 32, 12)} fill="#e6d3a4" />
      <path d="M18 18 L46 46" stroke="#7a382c" strokeWidth="3" />
    </Plate>
  );
}

function PortalIcon(props: IconProps) {
  return (
    <Plate tone="earth" shape="round" {...props}>
      <path d="M20 48 V28 Q32 12 44 28 V48" fill="#1b3f66" stroke="#e6d3a4" strokeWidth="1.4" />
      <path d="M28 48 V34 H36 V48" fill="#e6d3a4" />
    </Plate>
  );
}

function ImplosionIcon(props: IconProps) {
  return (
    <Plate tone="combat" shape="round" {...props}>
      <circle cx="32" cy="32" r="12" fill="#2a1c10" stroke="#e6d3a4" strokeWidth="1.4" />
      <path d="M32 20 V44 M20 32 H44 M24 24 L40 40 M40 24 L24 40" stroke="#c4552a" strokeWidth="1.4" />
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
  trowel: TrowelIcon,
  brush: BrushIcon,
  belt: BeltIcon,
  hat: HatIcon,
  sash: SashIcon,
  band: BandIcon,
  deck: DeckIcon,
  pot: PotIcon,
  spellbook: SpellbookIcon,
  seamen: SeamenIcon,
  lookouts: LookoutsIcon,
  deckhands: DeckhandsIcon,
  shieldSpell: ShieldSpellIcon,
  slow: SlowIcon,
  stone: StoneIcon,
  viewEarth: ViewEarthIcon,
  quicksand: QuicksandIcon,
  antimagic: AntimagicIcon,
  portal: PortalIcon,
  implosion: ImplosionIcon,
} satisfies Record<IconName, (props: IconProps) => ReactNode>;

export function GameIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = icons[name];
  return <Icon className={className} />;
}
