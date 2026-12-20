# Bupah

A hero screen in the manner of Heroes of Might and Magic III. Hover any skill, stat, spell, or possession and the bar at the bottom names the action, such as "View Advanced Tactics Info"; with nothing under the cursor the bar is empty. Hold right-click on any non-empty target to peek at its longer account while held. Left-click opens persistent details on stats, skills, and equipped gear, opens the biography from the portrait, the spell book, the (empty) quest log from the scroll, and the whole backpack from the chest, scrolls the backpack row, toggles tight/loose formation, or selects a troop stack (click again to inspect); empty slots ignore clicks. As in the game, the backpack window has no close button: click outside it.

The box layout matches the reference screenshot in [`public/reference/homm3-hero-screen.jpg`](public/reference/homm3-hero-screen.jpg): **65** recessed boxes in the same places. See [`public/reference/BOXES.md`](public/reference/BOXES.md).

His name is **Bupah**. The class line reads knight /kə-nĭg′ĭt/. He was a seaman in the navy. That is the work, not the class on this sheet.

## What he carries

Equipped: a sea captain's hat, an ambassador's sash, the Pendant of the Keeper of the Marshmallow Tree in the necklace slot, a plaid shirt in the armor slot, a wedding band in the left ring, the Ring of the Green Thumb in the right ring, brown leather boat shoes in the boots slot, a garden rake in the main hand, a paintbrush in the off hand, a canasta deck, the Everflow Pot of Long Jokes, and a geode in miscellaneous slots, a First Aid Tent, a catapult, and the spell book. The other slots are empty. The backpack holds a Futuristic Relic Finder.

The hat is the relic of that name: more movement on water, Summon Boat and Scuttle Boat, and whirlpools spare the army. It is headwear, not a rank. The sash is the major cape of that name, and surrender costs 10% less. The catapult is the war machine every hero carries. The First Aid Tent heals one allied stack each round. The shirt, the rake, the brush, the band, the Ring of the Green Thumb, the marshmallow pendant, the boat shoes, the deck, the pot, and the geode stay his own. The deck grants Luck +1; the pot grants Morale +1; the geode grants Earth Magic damage +10%.

The eight skills are Earth Magic, Canasta, Wisdom, Learning, Tactics, Diplomacy, Scholar, and Offense.

## Portrait

The frame starts with a painted portrait, a little rough, in the manner of the old hero portraits. Click the portrait to open the biography.

Secondary skills whose names match [heroes.thelazy](https://heroes.thelazy.net/) pages use that wiki's rank icons from `public/skills/`. Canasta stays drawn in code. Refresh the wiki icons with `npm run fetch-skill-icons`.

Inventory pieces that match real Heroes III artifacts, the spell book, or war machines use that wiki's inventory icons from `public/artifacts/`. Custom gear stays drawn in code, except the garden rake photo in `public/artifacts/rake.png`, the boat shoes photo in `public/artifacts/boat-shoes.png`, the geode photo in `public/artifacts/geode.png` (supplied photograph, background removed and scaled to the slot), the Futuristic Relic Finder photo in `public/artifacts/relic-finder.png` (supplied photograph, already transparent, cropped square and scaled to the slot), and the Ring of the Green Thumb photo in `public/artifacts/green-thumb.png` (supplied photograph, black field and yellow/red fringe removed, cropped square and scaled to the slot). The marshmallow pendant is drawn in code: the game files and the wiki have no such necklace. Refresh the wiki icons with `npm run fetch-artifact-icons`.

His specialty is Disguise; the icon is the wiki's Disguise spell art in `public/specialty/` (`npm run fetch-specialty-icons`).

Primary skills, morale, luck, experience, and spell points use the wiki's hero-screen icons from `public/stats/` (`npm run fetch-stat-icons`). Morale picks the value-specific art (−3…+3 eagles). Any photograph committed to the repo has to be under 1MB. `npm run build` checks.

The buttons under the backpack, and the arrows at either end of it, use the hero-screen button sheets from that wiki (`public/ui/`). The chest is copied from the reference screenshot, which is the only place that middle button appears. Refresh them with `npm run fetch-ui-icons`.

## Fonts

The sheet uses four Heroes III bitmap faces: `bigfont`, `MedFont`, `smalfont`, and `verd10b`. Convert them from a local `H3bitmap.lod` into webfonts in `public/fonts/homm/`:

```bash
uv run --with fonttools python scripts/extract-homm-fonts.py
```

`bigfont.ttf`, `medfont.ttf`, `smalfont.ttf`, and `verd10b.ttf` ship with the site. GitHub Pages serves those files; visitors do not install them. No public webfont copy of these faces turned up to serve instead.

## Sounds

Chrome clicks play the original `BUTTON.wav` from `public/sounds/`. The clip is decoded from this machine's `Heroes3.snd` so the browser can play it. Spell-book page turns stay silent: the SMK clips have no audio track. See [`public/sounds/README.md`](public/sounds/README.md).

## The plaid

The shirt is a tan windowpane plaid, brown lines on a wheat ground. The threads are in `lib/plaid.ts`.

## Run it

```bash
npm install
npm run dev
```

The dev server is on port 4723.

```bash
npm run build
```

writes a static site to `out/`, which is what GitHub Pages serves.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` builds on every push to `main` and deploys to Pages. Pull requests run the same build without publishing. In the repository settings, Pages must deploy from GitHub Actions. A branch deploy publishes this README through Jekyll and hides the hero screen. A user site (`yourname.github.io`) is served from the root. A project site is served from `/repository-name`, and the workflow sets that base path itself.

This project site is published at [https://levison.github.io/grand-hero/](https://levison.github.io/grand-hero/).
