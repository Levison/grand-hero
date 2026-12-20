/**
 * Heroes III facts used on this sheet.
 * Classic Shadow of Death. `description` and `effect` are the in-game
 * right-click lines (SSTRAITS.TXT, ARTRAITS.TXT). Learning's later Horn of
 * the Abyss revision (20/40/60 and a bonus level) is the struck pair on
 * that page; this sheet uses the original 5/10/15.
 *
 * Pages:
 * Earth Magic  https://heroes.thelazy.net/index.php/Earth_Magic
 * Spell cost   https://heroes.thelazy.net/index.php/Spell
 * Wisdom       https://heroes.thelazy.net/index.php/Wisdom
 * Learning     https://heroes.thelazy.net/index.php/Learning
 * Tactics      https://heroes.thelazy.net/index.php/Tactics
 * Diplomacy    https://heroes.thelazy.net/index.php/Diplomacy
 * Scholar      https://heroes.thelazy.net/index.php/Scholar
 * Offense      https://heroes.thelazy.net/index.php/Offense
 * Sash         https://heroes.thelazy.net/index.php/Ambassador%27s_Sash
 * Hat          https://heroes.thelazy.net/index.php/Sea_Captain%27s_Hat
 * Catapult     https://heroes.thelazy.net/index.php/War_Machine
 * First Aid Tent https://heroes.thelazy.net/index.php/War_Machine
 * Spell Book   https://heroes.thelazy.net/index.php/Spell_Book
 * Disguise     https://heroes.thelazy.net/index.php/Disguise
 * Shield, Slow, Stone Skin, View Earth, Quicksand, Anti-Magic,
 * Town Portal, Implosion: same wiki, under those names.
 * Bless, Curse, Haste, Magic Arrow, Fireball, Dispel, Teleport, Blind:
 * same wiki, under those names (Dispel and Teleport are Water Magic).
 *
 * There is no belt slot on this sheet. The plaid shirt, garden rake,
 * paintbrush, wedding band, Ring of the Green Thumb, marshmallow pendant,
 * boat shoes, canasta deck, Everflow Pot, geode, and Futuristic Relic Finder
 * are not those artifacts either.
 * Sea Captain's Hat is the relic of that name, so the helm uses its effect.
 * Every hero carries a Catapult; it is a war machine, not an artifact.
 * The First Aid Tent is a purchased war machine in the C slot.
 */

export type SkillRank = "Basic" | "Advanced" | "Expert";

export type GameSkill = {
  name: string;
  level: SkillRank;
  /** One line for the status bar. */
  short: string;
  /** In-game right-click text at this hero's rank. */
  description: string;
};

export type GameArtifact = {
  name: string;
  artifactClass: "Treasure" | "Minor" | "Major" | "Relic" | "Combination";
  slot: string;
  short: string;
  effect: string;
};

export const gameSkills = {
  earthMagic: {
    name: "Earth Magic",
    level: "Advanced",
    short: "Earth spells cost less, and they are cast at the greater effect.",
    description:
      "Advanced Earth Magic allows your hero to cast Earth spells at reduced cost and increased effectiveness.",
  },
  wisdom: {
    name: "Wisdom",
    level: "Expert",
    short: "He can learn spells of the fifth level.",
    description: "Expert Wisdom allows your hero to learn fifth level spells.",
  },
  learning: {
    name: "Learning",
    level: "Advanced",
    short: "Experience gained is increased by 10%.",
    description: "Advanced Learning increases a hero's earned experience by 10%.",
  },
  tactics: {
    name: "Tactics",
    level: "Advanced",
    short: "He may arrange troops before battle, up to five rows out.",
    description:
      "Advanced Tactics allows you to rearrange your troops just before combat, within five hex rows of the commanding hero.",
  },
  diplomacy: {
    name: "Diplomacy",
    level: "Expert",
    short: "Wandering monsters are more apt to flee, talk, or join, and surrender costs 60% less.",
    description:
      "Expert Diplomacy allows you to negotiate with monsters who are weaker than your group, and reduces the cost of surrendering by 60%.",
  },
  scholar: {
    name: "Scholar",
    level: "Advanced",
    short: "On meeting, heroes teach each other spells of the third level and below.",
    description:
      "Advanced Scholar allows heroes to teach each other any spell up to 3rd level, effectively trading spells between spell books.",
  },
  offense: {
    name: "Offense",
    level: "Advanced",
    short: "Hand-to-hand damage is increased by 20%.",
    description:
      "Advanced Offense increases all hand-to-hand damage inflicted by the hero's troops by 20%.",
  },
} satisfies Record<string, GameSkill>;

export const gameArtifacts = {
  ambassadorsSash: {
    name: "Ambassador's Sash",
    artifactClass: "Major",
    slot: "Cape",
    short: "Major, cape. Surrender costs 10% less.",
    effect:
      "Worn about the shoulders, the Ambassador's Sash reduces the cost of surrendering.",
  },
  seaCaptainsHat: {
    name: "Sea Captain's Hat",
    artifactClass: "Relic",
    slot: "Helmet",
    short: "Relic, helmet. More movement on water, two boat spells, and whirlpools spare the army.",
    effect:
      "When worn, this hat increases your movement at sea, allows you to summon and destroy boats, and protects you from whirlpools.",
  },
} satisfies Record<string, GameArtifact>;

export const gameMachines = {
  catapult: {
    name: "Catapult",
    short: "War machine. Siege combat only; damages castle walls.",
    effect: "Use this war machine to target your enemy's fortifications in combat.",
  },
  firstAidTent: {
    name: "First Aid Tent",
    short: "War machine. Heals 1–25 hit points of one allied stack each round.",
    effect: "The First Aid Tent provides healing to your troops during each round of combat.",
  },
} as const;
