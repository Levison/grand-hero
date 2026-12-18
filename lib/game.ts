/**
 * Heroes III facts used on this sheet, paraphrased.
 * Classic Shadow of Death numbers. Learning's later Horn of the Abyss
 * revision (20/40/60 and a bonus level) is the struck pair on that page;
 * this sheet uses the original 5/10/15.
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
 * paintbrush, wedding band, boat shoes, canasta deck, and Everflow Pot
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
  /** Official in-game description at this hero's rank (thelazy.net). */
  description: string;
  /** The parchment account. */
  effect: string;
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
      "Allows your hero to cast earth spells at reduced cost and increased effectiveness.",
    effect:
      "Earth spells cost less by their level: 1, 2, 3, 4, and 5 spell points off levels one through five. That discount is the same at Basic, Advanced, and Expert. Advanced casts each spell at its increased effect, the middle strength. The book shows what he pays.",
  },
  wisdom: {
    name: "Wisdom",
    level: "Expert",
    short: "He can learn spells of the fifth level.",
    description: "Allows your hero to learn fifth level spells.",
    effect:
      "Expert Wisdom lets him learn fifth-level spells. Basic opens the third level, Advanced the fourth, Expert the fifth. The first and second levels can be learned without the skill. A spell already in the book can be cast without it.",
  },
  learning: {
    name: "Learning",
    level: "Advanced",
    short: "Experience gained is increased by 10%.",
    description: "Increases the hero's earned experience points by 10%.",
    effect:
      "Experience gained is increased by 10%. Basic Learning is 5%, Advanced 10%, Expert 15%.",
  },
  tactics: {
    name: "Tactics",
    level: "Advanced",
    short: "He may arrange troops before battle, up to five rows out.",
    description:
      "Allows the hero to rearrange their troops within 5 rows of the commanding hero before combat. It negates two levels of an enemy hero's Tactics skill.",
    effect:
      "Before combat he may arrange his troops within five rows of his side. Advanced Tactics negates two levels of an enemy hero's Tactics. Basic reaches three rows and negates one level. Expert reaches seven rows and negates three.",
  },
  diplomacy: {
    name: "Diplomacy",
    level: "Expert",
    short: "Wandering monsters are more apt to flee, talk, or join, and surrender costs 60% less.",
    description:
      "Even further improves the chances that wandering monsters flee, negotiate, or join, and reduces the cost of surrendering by 60%.",
    effect:
      "Expert Diplomacy improves, once more, the chance that wandering monsters flee, negotiate, or join, and reduces the cost of surrender by 60%. Basic is 20%, Advanced 40%. A Library of Enlightenment will receive him from level 4.",
  },
  scholar: {
    name: "Scholar",
    level: "Advanced",
    short: "On meeting, heroes teach each other spells of the third level and below.",
    description:
      "Allows heroes to teach each other any spell up to 3rd level, effectively trading spells between spell books.",
    effect:
      "When he meets another hero, each may teach the other any spell of the third level or below. Basic Scholar reaches the second level, Advanced the third, Expert the fourth.",
  },
  offense: {
    name: "Offense",
    level: "Advanced",
    short: "Hand-to-hand damage is increased by 20%.",
    description:
      "Increases all hand-to-hand damage inflicted by the hero's troops by 20%.",
    effect:
      "Hand-to-hand damage dealt by his troops is increased by 20%. Basic Offense is 10%, Advanced 20%, Expert 30%. The bonus raises the base of the blow.",
  },
} satisfies Record<string, GameSkill>;

export const gameArtifacts = {
  ambassadorsSash: {
    name: "Ambassador's Sash",
    artifactClass: "Major",
    slot: "Cape",
    short: "Major, cape. Surrender costs 10% less.",
    effect:
      "Major, cape. The cost of surrender is reduced by 10%. It is a piece of the Diplomat's Cloak.",
  },
  seaCaptainsHat: {
    name: "Sea Captain's Hat",
    artifactClass: "Relic",
    slot: "Helmet",
    short: "Relic, helmet. More movement on water, two boat spells, and whirlpools spare the army.",
    effect:
      "Relic, helmet. While it is worn he has 500 more movement on water, he can cast Summon Boat and Scuttle Boat, and a whirlpool spares the army.",
  },
} satisfies Record<string, GameArtifact>;

export const gameMachines = {
  catapult: {
    name: "Catapult",
    short: "War machine. Siege combat only; damages castle walls.",
    effect:
      "Every hero carries a Catapult. In a siege it fires at the walls and gates. It does not join creature-bank or shipwreck fights, and it does not affect movement.",
  },
  firstAidTent: {
    name: "First Aid Tent",
    short: "War machine. Heals 1–25 hit points of one allied stack each round.",
    effect:
      "War machine, slot C. Each round it heals 1–25 hit points of the top creature in an allied stack, and acts last. Without the First Aid skill the computer chooses the stack. It does not join creature-bank or shipwreck fights, and it does not affect movement.",
  },
} as const;
