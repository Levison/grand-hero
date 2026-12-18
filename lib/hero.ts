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
  heroClass: "knight /kə-nĭg′ĭt/",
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
  if (clamped === 0) return "/stats/morale_0.gif";
  if (clamped > 0) return `/stats/morale_${clamped}.gif`;
  return `/stats/morale_neg${Math.abs(clamped)}.gif`;
}

/** Heroes III clamps luck to −3…+3; negative values use their own clover art. */
function luckIcon(value: number) {
  const clamped = Math.max(-3, Math.min(3, Math.trunc(value)));
  if (clamped === 0) return "/stats/luck.gif";
  if (clamped > 0) return "/stats/luck.gif";
  return `/stats/luck_neg${Math.abs(clamped)}.gif`;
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
const implosionDamage = power * 75 + 200;

function fmt(n: number) {
  return n.toLocaleString("en-US");
}

export const defaultStatus =
  "Hover for the short account. Click for the longer one.";

export const specialty: Entry = {
  id: "specialty",
  title: "Disguise",
  caption: "Disguise",
  icon: "specialty",
  image: "/specialty/disguise.png",
  hover: "Disguise. He starts with the spell. The army looks other than it is.",
  rule: "Makes all units in your army look like your most powerful unit to enemies trying to view your hero. Numbers in each group appear as zero.",
  story:
    "A seaman learns not to show the whole hold. Three children still, and three stacks on the sheet, but the specialty is the one that keeps the odds unread.",
};

export const experience: Entry = {
  id: "experience",
  title: "Experience",
  icon: "xp",
  image: "/stats/xp.png",
  hover: `Level ${hero.level}. ${fmt(hero.experience)} experience.`,
  rule: `Level ${hero.level}. Next level: ${fmt(hero.nextLevel)}. Current experience: ${fmt(hero.experience)}.`,
  story:
    "This sheet starts him on Offense and Tactics, the ring and the watch, and spends the later levels on diplomacy, canasta, wisdom, and the ground.",
};

export const manaEntry: Numbered = {
  id: "mana",
  title: "Spell Points",
  caption: "Spell points",
  icon: "mana",
  image: "/stats/mana.gif",
  value: mana,
  hover: `Spell points ${mana}/${mana}.`,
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
    hover: `Attack ${attack}. Added to every creature's attack.`,
    rule: "Attack skill is a bonus added to the attack skill of any troops your hero commands, allowing them to inflict more damage in combat.",
    story:
      "Six of this is his, from the years he boxed and the years at sea. The seventh is the garden rake.",
  },
  {
    id: "defense",
    title: `Defense ${defense}`,
    caption: "Defense",
    icon: "defense",
    image: "/stats/defense.png",
    value: defense,
    hover: `Defense ${defense}. Added to every creature's defense.`,
    rule: "Defense skill is a bonus added to the defense skill of any troops your hero commands, allowing them to resist more damage in combat.",
    story:
      "Six of this is his. One more is a plaid shirt, and one is the wedding band.",
  },
  {
    id: "power",
    title: `Spell Power ${power}`,
    caption: "Power",
    icon: "power",
    image: "/stats/power.png",
    value: power,
    hover: `Spell Power ${power}. Sets how long a spell lasts, and how hard it hits.`,
    rule: "Spell power determines the duration or strength of a spell.",
    story: `Four is enough to cast, and not enough to make Implosion the point of him. At this Power that spell would deal ${implosionDamage} damage. He does not open with it.`,
  },
  {
    id: "knowledge",
    title: `Knowledge ${knowledge}`,
    caption: "Knowledge",
    icon: "knowledge",
    image: "/stats/knowledge.png",
    value: knowledge,
    hover: `Knowledge ${knowledge}. Ten spell points for each point, ${mana} in all.`,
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
  hover: `Morale +${moraleValue}. Good morale may grant an extra action.`,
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
  hover: `${luckTitle(luckValue)}. A bad joke cost him two; the Canasta Deck still adds one. Bad luck may deal minimum damage.`,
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
    hover: `${gameSkills.earthMagic.level} ${gameSkills.earthMagic.name}. ${gameSkills.earthMagic.short}`,
    rule: gameSkills.earthMagic.description,
  },
  {
    id: "canasta",
    title: "Expert Canasta",
    caption: "Canasta",
    level: "Expert",
    tone: "adventure",
    icon: "canasta",
    hover:
      "Expert Canasta: stacks sharing a flank gain +2 Attack, and the first counterstrike may be taken back once.",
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
    hover: `${gameSkills.wisdom.level} ${gameSkills.wisdom.name}. ${gameSkills.wisdom.short}`,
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
    hover: `${gameSkills.learning.level} ${gameSkills.learning.name}. ${gameSkills.learning.short}`,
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
    hover: `${gameSkills.tactics.level} ${gameSkills.tactics.name}. ${gameSkills.tactics.short}`,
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
    hover: `${gameSkills.diplomacy.level} ${gameSkills.diplomacy.name}. ${gameSkills.diplomacy.short}`,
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
    hover: `${gameSkills.scholar.level} ${gameSkills.scholar.name}. ${gameSkills.scholar.short}`,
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
    hover: `${gameSkills.offense.level} ${gameSkills.offense.name}. ${gameSkills.offense.short}`,
    rule: gameSkills.offense.description,
  },
];

const shirt: Entry = {
  id: "shirt",
  title: "Plaid Shirt",
  caption: "Plaid Shirt",
  icon: "shirt",
  hover: "Plaid Shirt. Defense +1.",
  rule: "Defense +1.",
  story:
    "It sits in the armor slot, which was built for plate. This one is a tan plaid: a brown windowpane on a wheat ground, a pocket on the chest, and the collar open over a light undershirt.",
};

const rake: Entry = {
  id: "rake",
  title: "Garden Rake",
  caption: "Garden Rake",
  icon: "rake",
  image: "/artifacts/rake.png",
  hover: "Garden Rake. Attack +1.",
  rule: "Attack +1.",
  story:
    "The weapon slot holds a three-prong garden rake, the claws still dark from the soil. Earth Magic is the grand version of the same motion. This is the daily one.",
};

const brush: Entry = {
  id: "brush",
  title: "Paintbrush",
  caption: "Paintbrush",
  icon: "brush",
  hover: "Paintbrush. Knowledge +1.",
  rule: "Knowledge +1.",
  story:
    "The off hand holds a paintbrush. Knowledge, here, is the long look before the mark.",
};

const hat: Entry = {
  id: "hat",
  title: "Sea Captain's Hat",
  caption: "Captain's Hat",
  icon: "hat",
  image: "/artifacts/hat.gif",
  hover: `${gameArtifacts.seaCaptainsHat.name}. ${gameArtifacts.seaCaptainsHat.short}`,
  rule: gameArtifacts.seaCaptainsHat.effect,
  story:
    "The helm holds a sea captain's hat: a white crown, a black visor, and a gold band. He was a seaman. The hat is the shape of that work, not a rank.",
};

const sash: Entry = {
  id: "sash",
  title: "Ambassador's Sash",
  caption: "Ambassador's Sash",
  icon: "sash",
  image: "/artifacts/sash.gif",
  hover: `${gameArtifacts.ambassadorsSash.name}. ${gameArtifacts.ambassadorsSash.short}`,
  rule: gameArtifacts.ambassadorsSash.effect,
  story:
    "It sits in the cape slot, which was built for a cloak. This one is an ambassador's sash, red with a gold edge. Diplomacy is already the skill. The sash is the part you can see, and what it changes is the price of giving up.",
};

const band: Entry = {
  id: "band",
  title: "Wedding Band",
  caption: "Wedding Band",
  icon: "band",
  hover: "Grammy Goodwitch",
  rule: "Defense +1.",
  story: "Grammy Goodwitch",
};

const boatShoes: Entry = {
  id: "boat-shoes",
  title: "Brown Leather Boat Shoes",
  caption: "Boat Shoes",
  icon: "boatShoes",
  image: "/artifacts/boat-shoes.png",
  hover: "Brown Leather Boat Shoes.",
  rule: "No combat bonus. Soft brown leather, worn in the boots slot.",
  story:
    "The boots slot holds a pair of brown leather boat shoes: tan laces, a stitched moccasin toe, and a pale welt. Not marching boots. The sort you wear when the day is not a battle.",
};

const deck: Entry = {
  id: "deck",
  title: "Canasta Deck",
  caption: "Canasta Deck",
  icon: "deck",
  hover: "Canasta Deck. Luck +1.",
  rule: "Luck +1. Equipped in a miscellaneous slot.",
  story:
    "Two packs. Red threes count, and a canasta is seven of a kind before anyone goes out. He plays it well. The deck sits among the miscellaneous gear, where the luck can work.",
};

const pot: Entry = {
  id: "pot",
  title: "Everflow Pot of Long Jokes",
  caption: "Everflow Pot",
  icon: "pot",
  hover: "Everflow Pot of Long Jokes. Morale +1.",
  rule: "Morale +1, and the joke is still going. Equipped in a miscellaneous slot.",
  story:
    "A pot in the manner of the everflowing vials, except what never runs out is a long joke. He tells them long. It rides in a miscellaneous slot now, so the morale is awake.",
};

export const spellbook: Entry = {
  id: "spellbook",
  title: "Spell Book",
  caption: "Spell Book",
  icon: "spellbook",
  image: "/artifacts/spellbook.gif",
  hover: "Spell Book. Earth spells at the increased effect, and cheaper for the skill. Disguise is there too. Click to open.",
  rule: "Left-click on the spell book to view your spells.",
  story:
    "Click opens the book. The pages he actually turns are mostly Shield, Slow, and Stone Skin. Disguise keeps the march unread. Implosion is in the back and stays there.",
};

const catapult: Entry = {
  id: "catapult",
  title: "Catapult",
  caption: "Catapult",
  icon: "catapult",
  image: "/artifacts/catapult.gif",
  hover: `${gameMachines.catapult.name}. ${gameMachines.catapult.short}`,
  rule: gameMachines.catapult.effect,
  story:
    "Every hero brings one. His fires at walls and gates when the fight is a siege, and stays quiet otherwise.",
};

const tent: Entry = {
  id: "tent",
  title: "First Aid Tent",
  caption: "First Aid Tent",
  icon: "tent",
  image: "/artifacts/tent.gif",
  hover: `${gameMachines.firstAidTent.name}. ${gameMachines.firstAidTent.short}`,
  rule: gameMachines.firstAidTent.effect,
  story:
    "A canvas shelter for the wounded. He bought it for the march, and it tends the top creature in a stack each round.",
};

function spell(
  partial: Omit<Spell, "hover" | "school"> & { school?: Spell["school"]; baseCost: number },
): Spell {
  const { baseCost, school: schoolOpt, ...rest } = partial;
  const school = schoolOpt ?? "earth";
  const schoolLabel = school.charAt(0).toUpperCase() + school.slice(1);
  const discount =
    school === "earth"
      ? ` (${baseCost} without Earth Magic). Cast at increased effect.`
      : ".";
  return {
    ...rest,
    school,
    hover: `${rest.caption}. Level ${rest.level} ${schoolLabel} spell, cost ${rest.cost}${discount}`,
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
  icon: Entry["icon"];
  count: number;
  attack: number;
  defense: number;
  damage: string;
  health: number;
  speed: number;
  shots?: number;
  /** In-game ability line, when the creature has one. */
  ability?: string;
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
      hover: `${stack.title}, ${stack.count}.`,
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
    icon: "grandElves",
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
    icon: "deckhands",
    count: 18,
    attack: 4,
    defense: 7,
    damage: "1–3",
    health: 18,
    speed: 4,
    story: `The work that keeps a hull whole. ${crewNote}`,
  }),
  null,
  null,
  null,
  creature({
    id: "grand-elves-right",
    title: "Grand Elves",
    icon: "grandElves",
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
    hover: "Empty troop slot.",
    rule: "No creatures stand here.",
    mark: "troop",
  };
}

export const doll: PaperSlot[] = [
  { id: "helm", kind: "helm", label: "Headwear", area: "helm", item: hat },
  { id: "cape", kind: "cape", label: "Cape", area: "cape", item: sash },
  { id: "neck", kind: "neck", label: "Necklace", area: "neck", item: null },
  { id: "ring-r", kind: "ring", label: "Right Ring", area: "ringr", item: null },
  { id: "weapon", kind: "weapon", label: "Main Hand", area: "weapon", item: rake },
  { id: "armor", kind: "armor", label: "Armor", area: "armor", item: shirt },
  { id: "shield", kind: "shield", label: "Off Hand", area: "shield", item: brush },
  { id: "misc-1", kind: "misc", label: "Miscellaneous", area: "misc1", item: deck },
  { id: "ring-l", kind: "ring", label: "Left Ring", area: "ringl", item: band },
  { id: "misc-2", kind: "misc", label: "Miscellaneous", area: "misc2", item: pot },
  { id: "boots", kind: "boots", label: "Boots", area: "boots", item: boatShoes },
  { id: "misc-3", kind: "misc", label: "Miscellaneous", area: "misc3", item: null },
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
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
];

export function emptySlot(slot: Pick<PaperSlot, "id" | "label" | "kind">): Entry {
  return {
    id: `empty-${slot.id}`,
    title: slot.label,
    hover: `${slot.label}. Empty.`,
    rule: "Nothing is placed here.",
    mark: slot.kind,
  };
}

export const formations: Record<"tight" | "loose", Entry> = {
  tight: {
    id: "formation",
    title: "Tight Formation",
    icon: "tactics",
    hover: "Tight formation. Creatures stand in close ranks.",
    rule: "Creatures are placed in close ranks, each beside the next. Loose formation leaves a gap between them.",
    story: "He keeps them tight, the way a watch stands. The order below will set them loose.",
  },
  loose: {
    id: "formation",
    title: "Loose Formation",
    icon: "tactics",
    hover: "Loose formation. Creatures stand with room between them.",
    rule: "Creatures are placed with a gap between stacks. Tight formation closes those gaps.",
    story: "Loose, they have room to swing. He still prefers the tight watch. The order below brings them back.",
  },
};

export const dismiss: Entry = {
  id: "dismiss",
  title: "Dismiss Hero",
  hover: "Dismiss hero.",
  rule: "He stays on the roster.",
  story: "A father of three is not a temporary hire.",
};

export const biographyButton: Entry = {
  id: "biography-button",
  title: "Biography",
  icon: "emblem",
  hover: "Biography. The life, as this sheet tells it.",
  rule: "A seaman in the navy, a father of three, and the man his grandchildren know.",
  story: "Click the biography button to open the full account.",
};

export const backpackScrollLeft: Entry = {
  id: "backpack-left",
  title: "Backpack",
  hover: "Scroll the backpack left.",
  rule: "Five pockets are showing. The arrow turns the pack back.",
  story: "What does not fit in the five pockets waits behind the left arrow.",
};

export const backpackScrollRight: Entry = {
  id: "backpack-right",
  title: "Backpack",
  hover: "Scroll the backpack right.",
  rule: "Five pockets are showing. The arrow turns the pack forward.",
  story: "What does not fit in the five pockets waits behind the right arrow.",
};

/** Middle command button under the backpack (chest icon on the reference screen). */
export const questLogButton: Entry = {
  id: "quest-log",
  title: "Quest Log",
  hover: "Quest log. No quests on this sheet.",
  rule: "No quests are written here. The chest matches the third command box on the Heroes III hero screen.",
  story: "The scroll opens the life. The slash keeps him on the roster. The chest is the middle box.",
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
    "He wears a sea captain's hat, an ambassador's sash, a plaid shirt, a wedding band, and brown leather boat shoes, and, in place of a sword and a shield, a garden rake and a paintbrush. The canasta deck and the Everflow Pot of Long Jokes sit in the miscellaneous slots. The deck still wakes the luck, but he told one joke badly, and the clovers remember. Morale is awake in the pot. He also brings a First Aid Tent for the wounded on the march.",
  ],
};

export function portraitEntry(kind: "bundled" | "local" | "empty"): Entry {
  if (kind === "local") {
    return {
      id: "portrait",
      title: "Portrait",
      icon: "emblem",
      hover: "Portrait.",
      rule: "A likeness, placed in the frame.",
      story: "It stays in this browser until it is cleared. Clearing brings back the painted portrait.",
    };
  }
  if (kind === "bundled") {
    return {
      id: "portrait",
      title: "Portrait",
      icon: "emblem",
      hover: "Portrait.",
      rule: "A likeness, painted a little rough, the way the old hero portraits are.",
      story: "The cap, the beard, and the striped shirt. Painted from a photograph, and left a little crude.",
    };
  }
  return {
    id: "portrait",
    title: "Portrait",
    icon: "emblem",
    hover: "Portrait. A likeness can be placed when one is found.",
    rule: "No portrait is set. The mark is an anchor and three stars: the sea, and three children.",
    story: "Place a photograph with the button under the frame, or drop one onto it. It stays in this browser.",
  };
}
