export type Tone = "combat" | "magic" | "adventure" | "earth" | "neutral";

export type IconName =
  | "earth"
  | "canasta"
  | "wisdom"
  | "learning"
  | "tactics"
  | "diplomacy"
  | "scholar"
  | "offense"
  | "attack"
  | "defense"
  | "power"
  | "knowledge"
  | "morale"
  | "luck"
  | "specialty"
  | "xp"
  | "mana"
  | "emblem"
  | "shirt"
  | "rake"
  | "brush"
  | "hat"
  | "sash"
  | "band"
  | "marshmallow"
  | "boatShoes"
  | "deck"
  | "pot"
  | "spellbook"
  | "catapult"
  | "tent"
  | "seamen"
  | "lookouts"
  | "deckhands"
  | "grandElves"
  | "shieldSpell"
  | "slow"
  | "stone"
  | "viewEarth"
  | "quicksand"
  | "antimagic"
  | "portal"
  | "implosion"
  | "bless"
  | "curse"
  | "haste"
  | "magicArrow"
  | "fireball"
  | "dispel"
  | "teleport"
  | "blind";

export type SlotKind =
  | "helm"
  | "cape"
  | "neck"
  | "weapon"
  | "shield"
  | "armor"
  | "ring"
  | "boots"
  | "misc"
  | "ballista"
  | "ammo"
  | "tent"
  | "catapult"
  | "spellbook"
  | "pack"
  | "troop";

export type MoraleFactor = {
  label: string;
  amount: number;
};

export type Entry = {
  id: string;
  title: string;
  hover: string;
  rule: string;
  story?: string;
  /** Leather item window, the artifact right-click plate. */
  reading?: "artifact";
  icon?: IconName;
  /** Bundled raster path under public/, when the drawn icon is replaced. */
  image?: string;
  caption?: string;
  factors?: MoraleFactor[];
};

export type Numbered = Entry & { value: number };

export type Skill = Entry & {
  level: "Basic" | "Advanced" | "Expert";
  tone: Tone;
  caption: string;
  icon: IconName;
  /** Set when a heroes.thelazy icon matches this skill's name and rank. */
  image?: string;
};

export type School = "earth" | "air" | "water" | "fire";

export type Spell = Entry & {
  level: number;
  cost: number;
  kind: "combat" | "adventure";
  school: School;
  caption: string;
  icon: IconName;
};

export type PaperSlot = {
  id: string;
  kind: SlotKind;
  label: string;
  area: string;
  item: Entry | null;
  opensBook?: boolean;
};

export type Stack = {
  entry: Entry;
  count: number;
};
