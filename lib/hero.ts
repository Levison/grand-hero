import { gameArtifacts, gameMachines, gameSkills } from "@/lib/game";
import type {
  Entry,
  Numbered,
  PaperSlot,
  Skill,
  Spell,
  Stack,
} from "@/lib/types";

/**
 * Bupah. The class line is the word knight with the pronunciation he uses.
 * He was a seaman in the navy. That is the work, not the class on this sheet.
 *
 * Experience is 29,200 (80 × 365 days). On the Heroes III table that is
 * level 14 (floor 28,784 → next 34,140). Skill ranks on the sheet still
 * add as if he were level 18 (19 ranks: two at level 1, then one per level);
 * XP and the skill-rank story diverge on purpose for this private sheet.
 *
 * Primary points shown are the level-18 growth (Attack 6, Defense 6,
 * Power 4, Knowledge 7 before gear), not recomputed for level 14.
 */
export const hero = {
  name: "Bupah",
  heroClass: "Knight /kə-nĭg′ĭt/",
  level: 14,
  experience: 29200,
  experienceFloor: 28784,
  nextLevel: 34140,
};

const attackBase = 6;
const defenseBase = 6;
const power = 4;
const knowledgeBase = 7;
const attackBonus = 1;
const shirtDefenseBonus = 1;
const bandDefenseBonus = 1;
const defenseBonus = shirtDefenseBonus + bandDefenseBonus;
const knowledgeBonus = 1;
/** Geode in a miscellaneous slot. Applied to earth damage spells. */
const earthDamageBonus = 0.1;
/** Pot in a misc slot, and two that are only his. The helm uses the Sea Captain's Hat relic effect. */
const moraleFactors = [
  { label: "Everflow Pot of Long Jokes", amount: 1 },
  { label: "looked at Noodle", amount: 1 },
  { label: "not bad for an old guy", amount: 1 },
];
const moraleValue = moraleFactors.reduce((sum, factor) => sum + factor.amount, 0);
/** Canasta Deck in a miscellaneous slot. The cape uses the Ambassador's Sash effect. */
const luckFactors = [
  { label: "told a bad joke", amount: -2 },
  { label: "Canasta Deck", amount: 1 },
];
const luckValue = luckFactors.reduce((sum, factor) => sum + factor.amount, 0);

/** Heroes III clamps morale to −3…+3; each step has its own eagle count. */
function moraleIcon(value: number) {
  const clamped = Math.max(-3, Math.min(3, Math.trunc(value)));
  if (clamped === 0) return "/stats/morale_0.png";
  if (clamped > 0) return `/stats/morale_${clamped}.png`;
  return `/stats/morale_neg${Math.abs(clamped)}.png`;
}

/** Heroes III clamps luck to −3…+3. Each step has its own full icon. */
function luckIcon(value: number) {
  const clamped = Math.max(-3, Math.min(3, Math.trunc(value)));
  if (clamped === 0) return "/stats/luck_0.png";
  if (clamped > 0) return `/stats/luck_${clamped}.png`;
  return `/stats/luck_neg${Math.abs(clamped)}.png`;
}

function luckTitle(value: number) {
  if (value > 0) return `Luck +${value}`;
  if (value < 0) return `Luck ${value}`;
  return "Luck 0";
}

const attack = attackBase + attackBonus;
const defense = defenseBase + defenseBonus;
const knowledge = knowledgeBase + knowledgeBonus;
const mana = knowledge * 10;
const implosionBase = power * 75 + 200;
const implosionDamage = Math.round(implosionBase * (1 + earthDamageBonus));

function fmt(n: number) {
  return n.toLocaleString("en-US");
}

// Status-bar wording follows the game's HEROSCRN.TXT (HotA build).
function view(name: string) {
  return `View ${name} Info`;
}

/** The class as the game prints it in "%s the %s"; heroClass carries the pronunciation. */
const gameClass = "Knight";
const heroTitle = `${hero.name} the ${gameClass}`;

function rankWord(value: number) {
  if (value > 0) return "Good";
  if (value < 0) return "Bad";
  return "Neutral";
}

export const specialty: Entry = {
  id: "specialty",
  title: "Disguise",
  caption: "Disguise",
  icon: "specialty",
  image: "/specialty/disguise.png",
  hover: "View Special Ability Info",
  rule: "Makes all units in your army look like your most powerful unit to enemies trying to view your hero. Numbers in each group appear as zero.",
};

export const experience: Entry = {
  id: "experience",
  title: "Experience",
  icon: "xp",
  image: "/stats/xp.png",
  hover: view("Experience"),
  rule: `Level ${hero.level}. Next level: ${fmt(hero.nextLevel)}. Current experience: ${fmt(hero.experience)}.`,
  story:
    "This sheet starts him on Offense and Tactics, the ring and the watch, and spends the later levels on diplomacy, canasta, wisdom, and the ground.",
};

export const manaEntry: Numbered = {
  id: "mana",
  title: "Spell Points",
  caption: "Spell points",
  icon: "mana",
  image: "/stats/mana.png",
  value: mana,
  hover: view("Spell Points"),
  rule: "Spell points are required to cast spells. The maximum number of spell points is 10 times your Knowledge. It is occasionally possible to have more than your maximum spell points from special events or locations.",
  story: "A full well. He is not a battlemage, and he does not need to be.",
};

export const primary: Numbered[] = [
  {
    id: "attack",
    title: `Attack ${attack}`,
    caption: "Attack",
    icon: "attack",
    image: "/stats/attack.png",
    value: attack,
    hover: view("Attack Skill"),
    rule: "Attack skill is a bonus added to the attack skill of any troops your hero commands, allowing them to inflict more damage in combat.",
  },
  {
    id: "defense",
    title: `Defense ${defense}`,
    caption: "Defense",
    icon: "defense",
    image: "/stats/defense.png",
    value: defense,
    hover: view("Defense Skill"),
    rule: "Defense skill is a bonus added to the defense skill of any troops your hero commands, allowing them to resist more damage in combat.",
  },
  {
    id: "power",
    title: `Spell Power ${power}`,
    caption: "Power",
    icon: "power",
    image: "/stats/power.png",
    value: power,
    hover: view("Spell Power"),
    rule: "Spell power determines the duration or strength of a spell.",
    story: `Four is enough to cast, and not enough to make Implosion the point of him. At this Power that spell would deal ${implosionBase} damage, ${implosionDamage} with the geode. He does not open with it.`,
  },
  {
    id: "knowledge",
    title: `Knowledge ${knowledge}`,
    caption: "Knowledge",
    icon: "knowledge",
    image: "/stats/knowledge.png",
    value: knowledge,
    hover: view("Knowledge"),
    rule: "Knowledge determines how many spell points your hero may have. Under normal circumstances, a hero is limited to 10 spell points per level of Knowledge.",
    story:
      "Seven of this is his, and one is the paintbrush: attention, the long look before the mark.",
  },
];

export const morale: Numbered = {
  id: "morale",
  title: `Morale +${moraleValue}`,
  caption: "Morale",
  icon: "morale",
  image: moraleIcon(moraleValue),
  value: moraleValue,
  hover: view(`${rankWord(moraleValue)} Morale`),
  rule: "Good morale may give your armies extra attacks in combat.",
  factors: moraleFactors,
  story:
    "The pot of long jokes, and two more that are only his. He looked at Noodle. Not bad for an old guy.",
};

export const luck: Numbered = {
  id: "luck",
  title: luckTitle(luckValue),
  caption: "Luck",
  icon: "luck",
  image: luckIcon(luckValue),
  value: luckValue,
  hover: view(`${rankWord(luckValue)} Luck`),
  rule: "Bad luck sometimes falls on your armies in combat, causing their attacks to only do half damage.",
  factors: luckFactors,
  story:
    "The deck is still in a miscellaneous slot, but the last joke from the pot landed wrong, and the clovers count it.",
};

export const skills: Skill[] = [
  {
    id: "earth",
    title: "Advanced Earth Magic",
    caption: "Earth Magic",
    level: "Advanced",
    tone: "earth",
    icon: "earth",
    image: "/skills/earth.png",
    hover: view("Advanced Earth Magic"),
    rule: gameSkills.earthMagic.description,
  },
  {
    id: "canasta",
    title: "Expert Canasta",
    caption: "Canasta",
    level: "Expert",
    tone: "adventure",
    icon: "canasta",
    hover: view("Expert Canasta"),
    rule: "When two allied stacks share a flank, each gains +2 Attack. Once each combat, the first retaliatory strike made by this army may be taken back and played again.",
    story:
      "The real game is the one he plays well. Two decks, a partnership, and a canasta of seven before anyone goes out. The deck itself sits in a miscellaneous slot, where the luck can work.",
  },
  {
    id: "wisdom",
    title: "Expert Wisdom",
    caption: "Wisdom",
    level: "Expert",
    tone: "magic",
    icon: "wisdom",
    image: "/skills/wisdom.png",
    hover: view("Expert Wisdom"),
    rule: gameSkills.wisdom.description,
  },
  {
    id: "learning",
    title: "Advanced Learning",
    caption: "Learning",
    level: "Advanced",
    tone: "adventure",
    icon: "learning",
    image: "/skills/learning.png",
    hover: view("Advanced Learning"),
    rule: gameSkills.learning.description,
  },
  {
    id: "tactics",
    title: "Advanced Tactics",
    caption: "Tactics",
    level: "Advanced",
    tone: "combat",
    icon: "tactics",
    image: "/skills/tactics.png",
    hover: view("Advanced Tactics"),
    rule: gameSkills.tactics.description,
  },
  {
    id: "diplomacy",
    title: "Expert Diplomacy",
    caption: "Diplomacy",
    level: "Expert",
    tone: "adventure",
    icon: "diplomacy",
    image: "/skills/diplomacy.png",
    hover: view("Expert Diplomacy"),
    rule: gameSkills.diplomacy.description,
  },
  {
    id: "scholar",
    title: "Advanced Scholar",
    caption: "Scholar",
    level: "Advanced",
    tone: "magic",
    icon: "scholar",
    image: "/skills/scholar.png",
    hover: view("Advanced Scholar"),
    rule: gameSkills.scholar.description,
  },
  {
    id: "offense",
    title: "Advanced Offense",
    caption: "Offense",
    level: "Advanced",
    tone: "combat",
    icon: "offense",
    image: "/skills/offense.png",
    hover: view("Advanced Offense"),
    rule: gameSkills.offense.description,
  },
];

const shirt: Entry = {
  id: "shirt",
  reading: "artifact",
  title: "Plaid Shirt",
  caption: "Plaid Shirt",
  icon: "shirt",
  hover: view("Plaid Shirt"),
  rule: "Defense +1.",
};

const rake: Entry = {
  id: "rake",
  reading: "artifact",
  title: "Garden Rake",
  caption: "Garden Rake",
  icon: "rake",
  image: "/artifacts/rake.png",
  hover: view("Garden Rake"),
  rule: "Attack +1.",
};

const brush: Entry = {
  id: "brush",
  reading: "artifact",
  title: "Paintbrush",
  caption: "Paintbrush",
  icon: "brush",
  hover: view("Paintbrush"),
  rule: "Knowledge +1.",
};

const hat: Entry = {
  id: "hat",
  reading: "artifact",
  title: "Sea Captain's Hat",
  caption: "Captain's Hat",
  icon: "hat",
  image: "/artifacts/hat.gif",
  hover: view("Sea Captain's Hat"),
  rule: gameArtifacts.seaCaptainsHat.effect,
};

const sash: Entry = {
  id: "sash",
  reading: "artifact",
  title: "Ambassador's Sash",
  caption: "Ambassador's Sash",
  icon: "sash",
  image: "/artifacts/sash.gif",
  hover: view("Ambassador's Sash"),
  rule: gameArtifacts.ambassadorsSash.effect,
};

const band: Entry = {
  id: "band",
  reading: "artifact",
  title: "Wedding Band",
  caption: "Wedding Band",
  icon: "band",
  hover: view("Wedding Band"),
  rule: "Defense +1.",
};

/**
 * Supplied photograph, black field and yellow/red fringe removed, cropped
 * square and scaled to the slot.
 */
const greenThumb: Entry = {
  id: "green-thumb",
  reading: "artifact",
  title: "Ring of the Green Thumb",
  caption: "Green Thumb",
  image: "/artifacts/green-thumb.png",
  hover: view("Ring of the Green Thumb"),
  rule: "No combat bonus. A gold vine set with green stones, worn on the right hand.",
  story: "The rake does the beds. This sits opposite the wedding band, for the garden.",
};

const marshmallow: Entry = {
  id: "marshmallow",
  reading: "artifact",
  title: "Pendant of the Keeper of the Marshmallow Tree",
  caption: "Marshmallow",
  icon: "marshmallow",
  hover: view("Pendant of the Keeper of the Marshmallow Tree"),
  rule: "No combat bonus. A marshmallow on a string, worn about the neck.",
  story: "One marshmallow, threaded. He keeps the tree.",
};

const boatShoes: Entry = {
  id: "boat-shoes",
  reading: "artifact",
  title: "Brown Leather Boat Shoes",
  caption: "Boat Shoes",
  icon: "boatShoes",
  image: "/artifacts/boat-shoes.png",
  hover: view("Brown Leather Boat Shoes"),
  rule: "No combat bonus. Soft brown leather, worn in the boots slot.",
};

const deck: Entry = {
  id: "deck",
  reading: "artifact",
  title: "Canasta Deck",
  caption: "Canasta Deck",
  icon: "deck",
  hover: view("Canasta Deck"),
  rule: "Luck +1. Equipped in a miscellaneous slot.",
};

const pot: Entry = {
  id: "pot",
  reading: "artifact",
  title: "Everflow Pot of Long Jokes",
  caption: "Everflow Pot",
  icon: "pot",
  hover: view("Everflow Pot of Long Jokes"),
  rule: "Morale +1, and the joke is still going. Equipped in a miscellaneous slot.",
};

/**
 * Supplied photograph, black field removed and scaled to the slot:
 * https://chatgpt.com/s/m_6b25fa63540c81918aa0f9318e876dbc
 */
const geode: Entry = {
  id: "geode",
  reading: "artifact",
  title: "Diamond Hill Geode",
  caption: "Geode",
  image: "/artifacts/geode.png",
  hover: view("Geode"),
  rule: "Earth Magic damage +10%. Equipped in a miscellaneous slot.",
};

/**
 * Supplied photograph, already on a transparent field, cropped square and
 * scaled to the slot.
 */
const relicFinder: Entry = {
  id: "relic-finder",
  reading: "artifact",
  title: "Futuristic Relic Finder",
  caption: "Relic Finder",
  image: "/artifacts/relic-finder.png",
  hover: view("Futuristic Relic Finder"),
  rule: "No combat bonus. Carried in the backpack.",
  story: "A coil, a shaft, and a box with numbers. It listens for what the ground still holds.",
};

export const spellbook: Entry = {
  id: "spellbook",
  reading: "artifact",
  title: "Spell Book",
  caption: "Spell Book",
  icon: "spellbook",
  image: "/artifacts/spellbook.gif",
  hover: "View Spells",
  rule: "Left-click on the spell book to view your spells.",
};

const catapult: Entry = {
  id: "catapult",
  reading: "artifact",
  title: "Catapult",
  caption: "Catapult",
  icon: "catapult",
  image: "/artifacts/catapult.gif",
  hover: view("Catapult"),
  rule: gameMachines.catapult.effect,
};

const tent: Entry = {
  id: "tent",
  reading: "artifact",
  title: "First Aid Tent",
  caption: "First Aid Tent",
  icon: "tent",
  image: "/artifacts/tent.gif",
  hover: view("First Aid Tent"),
  rule: gameMachines.firstAidTent.effect,
};

/** spells.def frames from H3sprite.lod, in Heroes III spell order. Disguise keeps its specialty icon. */
const SPELL_ART: Record<string, string> = {
  shield: "/spells/shield.png",
  slow: "/spells/slow.png",
  stone: "/spells/stone-skin.png",
  bless: "/spells/bless.png",
  curse: "/spells/curse.png",
  haste: "/spells/haste.png",
  "magic-arrow": "/spells/magic-arrow.png",
  dispel: "/spells/dispel.png",
  "view-earth": "/spells/view-earth.png",
  blind: "/spells/blind.png",
  quicksand: "/spells/quicksand.png",
  fireball: "/spells/fireball.png",
  teleport: "/spells/teleport.png",
  antimagic: "/spells/antimagic.png",
  portal: "/spells/town-portal.png",
  implosion: "/spells/implosion.png",
};

function spell(
  partial: Omit<Spell, "hover" | "school"> & { school?: Spell["school"]; baseCost: number },
): Spell {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { baseCost, school, ...rest } = partial;
  return {
    ...rest,
    image: rest.image ?? SPELL_ART[rest.id],
    school: school ?? "earth",
    hover: `Cast ${rest.title}`,
  };
}

export const spells: Spell[] = [
  spell({
    id: "shield",
    title: "Shield",
    caption: "Shield",
    icon: "shieldSpell",
    level: 1,
    cost: 4,
    baseCost: 5,
    kind: "combat",
    rule: "Shields a selected unit, reducing the amount of damage received from hand-to-hand attacks. Protection is twice that of Basic Shield.",
    story: "He puts something of his between the blow and the people beside him.",
  }),
  spell({
    id: "slow",
    title: "Slow",
    caption: "Slow",
    icon: "slow",
    level: 1,
    cost: 5,
    baseCost: 6,
    kind: "combat",
    rule: "Reduces the speed of the selected enemy unit. Effect is twice that of Basic Slow.",
    story: "The later man does not hurry a fight. He lets it lose its feet.",
  }),
  spell({
    id: "stone",
    title: "Stone Skin",
    caption: "Stone Skin",
    icon: "stone",
    level: 1,
    cost: 4,
    baseCost: 5,
    kind: "combat",
    rule: "Increases the selected unit's defense strength. Effect is twice that of Basic Stone Skin.",
    story:
      "A boxer's hide, and a gardener's hands. The body deciding it can take the next round.",
  }),
  spell({
    id: "bless",
    title: "Bless",
    caption: "Bless",
    icon: "bless",
    school: "water",
    level: 1,
    cost: 5,
    baseCost: 5,
    kind: "combat",
    rule: "Causes the selected unit to inflict maximum damage in combat.",
    story: "The canasta player's quiet wish: let the next card be the high one.",
  }),
  spell({
    id: "curse",
    title: "Curse",
    caption: "Curse",
    icon: "curse",
    school: "fire",
    level: 1,
    cost: 6,
    baseCost: 6,
    kind: "combat",
    rule: "Causes the selected enemy unit to inflict minimum damage in combat.",
    story: "The old fiery temper, turned outward and held for a round.",
  }),
  spell({
    id: "haste",
    title: "Haste",
    caption: "Haste",
    icon: "haste",
    school: "air",
    level: 1,
    cost: 6,
    baseCost: 6,
    kind: "combat",
    rule: "Increases the speed of the selected unit.",
    story: "Wind at the back. The watch closes a gap before the other side knows it.",
  }),
  // Magic Arrow belongs to every school. Advanced Earth Magic is his highest, so the line is the Advanced one.
  spell({
    id: "magic-arrow",
    title: "Magic Arrow",
    caption: "Magic Arrow",
    icon: "magicArrow",
    school: "air",
    level: 1,
    cost: 5,
    baseCost: 5,
    kind: "combat",
    rule: "Causes a bolt of magical energy to strike the selected unit. Damage inflicted is 10 points more than Basic Magic Arrow.",
    story: "A single straight answer. Not his specialty, but he keeps the page.",
  }),
  spell({
    id: "dispel",
    title: "Dispel",
    caption: "Dispel",
    icon: "dispel",
    school: "water",
    level: 1,
    cost: 5,
    baseCost: 5,
    kind: "combat",
    rule: "Removes all spell effects from a friendly creature.",
    story: "Wash it off. Sailors know how salt clears a stain.",
  }),
  spell({
    id: "view-earth",
    title: "View Earth",
    caption: "View Earth",
    icon: "viewEarth",
    level: 1,
    cost: 1,
    baseCost: 2,
    kind: "adventure",
    rule: "Reveals the location of all resources and mines to the caster.",
    story: "After the sea, he learned the ground. Where it holds, and where it gives.",
  }),
  spell({
    id: "disguise",
    title: "Disguise",
    caption: "Disguise",
    icon: "specialty",
    image: "/specialty/disguise.png",
    level: 2,
    cost: 4,
    baseCost: 4,
    school: "air",
    kind: "adventure",
    rule: "Makes all units in your army look like your most powerful unit to enemies trying to view your hero. Numbers in each group appear as zero.",
    story: "What the other side thinks it sees is not what marches with him.",
  }),
  spell({
    id: "blind",
    title: "Blind",
    caption: "Blind",
    icon: "blind",
    school: "fire",
    level: 2,
    cost: 10,
    baseCost: 10,
    kind: "combat",
    rule: "Blinds a creature so that it cannot move and causes it to counterattack at half its normal attack strength. Blindness persists until the unit is attacked or dispelled.",
    story: "Not every fight is seen clearly. Sometimes the other man waits in the dark.",
  }),
  spell({
    id: "quicksand",
    title: "Quicksand",
    caption: "Quicksand",
    icon: "quicksand",
    level: 2,
    cost: 6,
    baseCost: 8,
    kind: "combat",
    rule: "Randomly places six small patches of quicksand on the battlefield which are only visible to the caster and creatures native to the terrain. Walking into quicksand ends a unit's movement for the turn and makes it visible to all.",
    story: "Footwork. He knew it in a ring before he knew it as a spell.",
  }),
  spell({
    id: "fireball",
    title: "Fireball",
    caption: "Fireball",
    icon: "fireball",
    school: "fire",
    level: 3,
    cost: 15,
    baseCost: 15,
    kind: "combat",
    rule: "Causes the selected target to burst into flames, inflicting fire damage to the target and any adjacent units.",
    story: "The navy taught him respect for fire. This page is not the one he lives by.",
  }),
  spell({
    id: "teleport",
    title: "Teleport",
    caption: "Teleport",
    icon: "teleport",
    school: "water",
    level: 3,
    cost: 15,
    baseCost: 15,
    kind: "combat",
    rule: "Teleports any friendly unit to an unoccupied spot on the battlefield. Troop cannot teleport over walls or moats.",
    story: "One step that is not a step. He leaves Implosion for last and uses this to place the line.",
  }),
  spell({
    id: "antimagic",
    title: "Anti-Magic",
    caption: "Anti-Magic",
    icon: "antimagic",
    level: 3,
    cost: 12,
    baseCost: 15,
    kind: "combat",
    // The in-game sentence is missing "from".
    rule: "Protects the selected unit all but the most powerful spells.",
    story: "Some arguments he does not let in.",
  }),
  spell({
    id: "portal",
    title: "Town Portal",
    caption: "Town Portal",
    icon: "portal",
    level: 4,
    cost: 12,
    baseCost: 16,
    kind: "adventure",
    rule: "Teleports your hero to any friendly town. The town must be unoccupied.",
    story: "The way home. A father of three keeps a road back.",
  }),
  spell({
    id: "implosion",
    title: "Implosion",
    caption: "Implosion",
    icon: "implosion",
    level: 5,
    cost: 25,
    baseCost: 30,
    kind: "combat",
    rule: "Inflicts massive damage to a single creature stack. Damage inflicted is 100 points more than Basic Implosion.",
    story: "The old fire, written at the back of the book. He does not open with it.",
  }),
];

export const schools = [
  { id: "earth", label: "Earth", color: "#6d8a48" },
  { id: "air", label: "Air", color: "#d7d3c4" },
  { id: "water", label: "Water", color: "#6aa4c8" },
  { id: "fire", label: "Fire", color: "#c4552a" },
] as const;

function creature(stack: {
  id: string;
  title: string;
  /** The game names a stack in the singular on the status bar ("Select %s"). */
  singular: string;
  /** Drawn fallback. Omitted when a wiki portrait is the art. */
  icon?: Entry["icon"];
  count: number;
  attack: number;
  defense: number;
  damage: string;
  health: number;
  speed: number;
  shots?: number;
  /** In-game ability line, when the creature has one. */
  ability?: string;
  image?: string;
  story: string;
}): Stack {
  const shots = stack.shots ? `, Shots ${stack.shots}` : "";
  const stats = `Attack ${stack.attack}, Defense ${stack.defense}, Damage ${stack.damage}, Health ${stack.health}, Speed ${stack.speed}${shots}.`;
  return {
    count: stack.count,
    entry: {
      id: stack.id,
      title: stack.title,
      caption: stack.title,
      icon: stack.icon,
      image: stack.image,
      hover: `Select ${stack.singular}`,
      rule: stack.ability ? `${stack.ability} ${stats}` : stats,
      story: stack.story,
    },
  };
}

const crewNote =
  "These are the creature's own stats. In battle the hero's Attack and Defense are added as well.";

export const army: Array<Stack | null> = [
  creature({
    id: "grand-elves-left",
    title: "Grand Elves",
    singular: "Grand Elf",
    icon: "grandElves",
    image: "/creatures/grand-elf.png",
    count: 20,
    attack: 9,
    defense: 5,
    damage: "3–5",
    health: 15,
    speed: 7,
    shots: 24,
    ability: "Shoots twice.",
    story: `Rampart shooters on the left flank. ${crewNote}`,
  }),
  creature({
    id: "lookouts",
    title: "Lookouts",
    singular: "Lookout",
    icon: "lookouts",
    count: 12,
    attack: 5,
    defense: 3,
    damage: "2–3",
    health: 8,
    speed: 6,
    shots: 8,
    story: `They say what they see, once. No ammo cart is carried, so the shots are counted. ${crewNote}`,
  }),
  creature({
    id: "deckhands",
    title: "Deckhands",
    singular: "Deckhand",
    icon: "deckhands",
    count: 18,
    attack: 4,
    defense: 7,
    damage: "1–3",
    health: 18,
    speed: 4,
    story: `The work that keeps a hull whole. ${crewNote}`,
  }),
  creature({
    id: "gold-dragons",
    title: "Gold Dragons",
    singular: "Gold Dragon",
    image: "/creatures/gold-dragon.png",
    count: 7,
    attack: 27,
    defense: 27,
    damage: "40–50",
    health: 250,
    speed: 16,
    ability: "Dragon. Flies. Breath attack. Immune to spells level 1–4.",
    story: `Rampart dragons in the center of the line. ${crewNote}`,
  }),
  null,
  null,
  creature({
    id: "grand-elves-right",
    title: "Grand Elves",
    singular: "Grand Elf",
    icon: "grandElves",
    image: "/creatures/grand-elf.png",
    count: 20,
    attack: 9,
    defense: 5,
    damage: "3–5",
    health: 15,
    speed: 7,
    shots: 24,
    ability: "Shoots twice.",
    story: `Rampart shooters on the right flank. ${crewNote}`,
  }),
];

export function emptyTroop(index: number): Entry {
  return {
    id: `troop-empty-${index}`,
    title: "Empty troop slot",
    hover: "Empty",
    rule: "No creatures stand here.",
  };
}

export const doll: PaperSlot[] = [
  { id: "helm", kind: "helm", label: "Headwear", area: "helm", item: hat },
  { id: "cape", kind: "cape", label: "Cape", area: "cape", item: sash },
  { id: "neck", kind: "neck", label: "Necklace", area: "neck", item: marshmallow },
  { id: "ring-r", kind: "ring", label: "Right Ring", area: "ringr", item: greenThumb },
  { id: "weapon", kind: "weapon", label: "Main Hand", area: "weapon", item: rake },
  { id: "armor", kind: "armor", label: "Armor", area: "armor", item: shirt },
  { id: "shield", kind: "shield", label: "Off Hand", area: "shield", item: brush },
  { id: "misc-1", kind: "misc", label: "Miscellaneous", area: "misc1", item: deck },
  { id: "ring-l", kind: "ring", label: "Left Ring", area: "ringl", item: band },
  { id: "misc-2", kind: "misc", label: "Miscellaneous", area: "misc2", item: pot },
  { id: "boots", kind: "boots", label: "Boots", area: "boots", item: boatShoes },
  { id: "misc-3", kind: "misc", label: "Miscellaneous", area: "misc3", item: geode },
  { id: "misc-4", kind: "misc", label: "Miscellaneous", area: "misc4", item: null },
  { id: "misc-5", kind: "misc", label: "Miscellaneous", area: "misc5", item: null },
];

export const machines: PaperSlot[] = [
  { id: "ballista", kind: "ballista", label: "Ballista", area: "mach1", item: null },
  { id: "ammo", kind: "ammo", label: "Ammo Cart", area: "mach2", item: null },
  { id: "tent", kind: "tent", label: "First Aid Tent", area: "mach3", item: tent },
  { id: "catapult", kind: "catapult", label: "Catapult", area: "mach4", item: catapult },
  {
    id: "book",
    kind: "spellbook",
    label: "Spell Book",
    area: "book",
    item: spellbook,
    opensBook: true,
  },
];

export const backpack: Array<Entry | null> = [
  relicFinder,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
];

export function emptySlot(slot: Pick<PaperSlot, "id" | "label">): Entry {
  return {
    id: `empty-${slot.id}`,
    title: slot.label,
    hover: "Empty",
    rule: "Nothing is placed here.",
  };
}

export const formations: Record<"tight" | "loose", Entry> = {
  tight: {
    id: "formation",
    title: "Tight Formation",
    icon: "tactics",
    hover: "Set army combat formation to 'Tight'",
    rule: "Creatures are placed in close ranks, each beside the next. Loose formation leaves a gap between them.",
    story: "He keeps them tight, the way a watch stands. The order below will set them loose.",
  },
  loose: {
    id: "formation",
    title: "Loose Formation",
    icon: "tactics",
    hover: "Set army combat formation to 'Loose'",
    rule: "Creatures are placed with a gap between stacks. Tight formation closes those gaps.",
    story: "Loose, they have room to swing. He still prefers the tight watch. The order below brings them back.",
  },
};

export const dismiss: Entry = {
  id: "dismiss",
  title: "Dismiss Hero",
  hover: `Dismiss ${heroTitle}`,
  rule: "He stays on the roster.",
  story: "A father of three is not a temporary hire.",
};

/** Scroll command button under the backpack. */
export const questLogButton: Entry = {
  id: "quest-log",
  title: "Quest Log",
  hover: "View Quest Log",
  rule: "No quests are written here.",
  story: "The portrait opens the life. The scroll keeps the quests, and there are none yet.",
};

/** Chest command button under the backpack. */
export const backpackButton: Entry = {
  id: "backpack-button",
  title: "Backpack",
  hover: "Open Backpack",
  rule: "Everything carried but not worn. The Futuristic Relic Finder is in the pack.",
  story: "The chest opens the whole pack. The five pockets above are a window onto it.",
};

export const backpackScrollLeft: Entry = {
  id: "backpack-left",
  title: "Backpack",
  hover: "",
  rule: "Five pockets are showing. The arrow turns the pack back.",
  story: "What does not fit in the five pockets waits behind the left arrow.",
};

export const backpackScrollRight: Entry = {
  id: "backpack-right",
  title: "Backpack",
  hover: "",
  rule: "Five pockets are showing. The arrow turns the pack forward.",
  story: "What does not fit in the five pockets waits behind the right arrow.",
};

/** Eight hero-selector slots on the right strip, matching the reference. */
export const sideHeroes: Array<{ id: string; filled: boolean }> = [
  { id: "side-1", filled: true },
  { id: "side-2", filled: false },
  { id: "side-3", filled: false },
  { id: "side-4", filled: false },
  { id: "side-5", filled: false },
  { id: "side-6", filled: false },
  { id: "side-7", filled: false },
  { id: "side-8", filled: false },
];

export const biography = {
  title: "Biography",
  paragraphs: [
    "A seaman in the navy, and a father of three. As a younger man he boxed, and he was known for being a little fiery. His grandchildren know him diplomatic and gentle, and as a good player of canasta.",
    "This sheet reads his first skills as Offense and Tactics, the ring and the watch, and the later ones as the man they met: Diplomacy, Canasta, and Wisdom. Earth Magic is the ground after the sea. Learning and Scholar are the habit of picking a useful thing up and passing it on.",
    "He wears a sea captain's hat, an ambassador's sash, a plaid shirt, a wedding band, the Ring of the Green Thumb, brown leather boat shoes, and the Pendant of the Keeper of the Marshmallow Tree, a marshmallow on a string, and, in place of a sword and a shield, a garden rake and a paintbrush. The canasta deck, the Everflow Pot of Long Jokes, and a geode sit in the miscellaneous slots. The deck still wakes the luck, but he told one joke badly, and the clovers remember. Morale is awake in the pot. The geode adds a tenth to Earth Magic damage. He also brings a First Aid Tent for the wounded on the march, and a Futuristic Relic Finder in the pack.",
  ],
};

export function portraitEntry(kind: "bundled" | "empty"): Entry {
  if (kind === "bundled") {
    return {
      id: "portrait",
      title: "Portrait",
      icon: "emblem",
      hover: heroTitle,
      rule: "A likeness, painted a little rough, the way the old hero portraits are.",
      story: "The cap, the beard, and the striped shirt. Painted from a photograph, and left a little crude.",
    };
  }
  return {
    id: "portrait",
    title: "Portrait",
    icon: "emblem",
    hover: heroTitle,
    rule: "No portrait is set. The mark is an anchor and three stars: the sea, and three children.",
    story: "The painted likeness is missing, so the frame keeps the anchor and stars.",
  };
}
