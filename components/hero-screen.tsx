"use client";

import { useCallback, useEffect, useId, useState, type CSSProperties } from "react";
import { ArtifactRead } from "@/components/artifact-read";
import { Clickable } from "@/components/clickable";
import { DiboxPlate } from "@/components/dibox-frame";
import { GameIcon } from "@/components/icons";
import { ItemIcon } from "@/components/item-icon";
import { Portrait, PortraitControls } from "@/components/portrait";
import { StageViewport } from "@/components/stage-viewport";
import { publicPath } from "@/lib/public-path";
import {
  army,
  backpack,
  backpackButton,
  backpackScrollLeft,
  backpackScrollRight,
  biography,
  dismiss,
  doll,
  emptySlot,
  emptyTroop,
  experience,
  formations,
  hero,
  luck,
  machines,
  manaEntry,
  morale,
  primary,
  questLogButton,
  sideHeroes,
  skills,
  specialty,
  spells,
} from "@/lib/hero";
import { playButtonSound, preloadUiSounds } from "@/lib/ui-sound";
import type { Entry, PaperSlot, School, Skill } from "@/lib/types";

type Formation = "tight" | "loose";
type SpellKind = "combat" | "adventure";
type Panel = "book" | "bio" | "quest" | "pack";

const PACK_CELLS = 64;

function fmt(n: number) {
  return n.toLocaleString("en-US");
}

/**
 * An icon sitting in a painted square on hero-screen.png.
 * The icon box is the square, so its bottom-left is the square's bottom-left.
 * A right-column row is drawn 1px to the right of its square; --sq-shift pulls the icon back.
 */
function seatedSquare(
  left: number,
  top: number,
  width = 44,
  height = width,
  rowOffset = 0,
): CSSProperties {
  return {
    left: left + rowOffset,
    top,
    ["--sq-w" as string]: `${width}px`,
    ["--sq-h" as string]: `${height}px`,
    ["--sq-shift" as string]: `${-rowOffset}px`,
  };
}

function infoColumn(column: "left" | "right", top: number) {
  const right = column === "right";
  return seatedSquare(right ? 161 : 18, top, 44, 44, right ? 1 : 0);
}

function LevelLine({ level, heroClass }: { level: number; heroClass: string }) {
  const slash = heroClass.indexOf("/");
  return (
    <p className="level-line">
      {slash === -1 ? (
        <>
          Level {level} {heroClass}
        </>
      ) : (
        <>
          Level {level} {heroClass.slice(0, slash).trimEnd()}{" "}
          <span className="level-line-ipa">{heroClass.slice(slash)}</span>
        </>
      )}
    </p>
  );
}

export function HeroScreen() {
  const [hover, setHover] = useState<Entry | null>(null);
  const [info, setInfo] = useState<Entry | null>(null);
  const [peek, setPeek] = useState<Entry | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [formation, setFormation] = useState<Formation>("tight");
  const [selectedTroop, setSelectedTroop] = useState<number | null>(null);
  const [packAt, setPackAt] = useState(0);
  const [school, setSchool] = useState<School | "any">("earth");
  const [spellKind, setSpellKind] = useState<SpellKind>("combat");

  const formationEntry = formations[formation];
  const dialogMode: "peek" | "dialog" = peek ? "peek" : "dialog";
  const activeInfo = peek ?? (info?.id === "formation" ? formationEntry : info);
  const overlayOpen = Boolean(info || panel);

  // Bail out on the same target so mousemove does not re-render the sheet.
  const preview = useCallback((entry: Entry | null) => {
    setHover((current) =>
      current?.id === entry?.id && current?.hover === entry?.hover ? current : entry,
    );
  }, []);

  // A window opening or closing over the cursor does not always fire mouseleave.
  function open(entry: Entry) {
    setPeek(null);
    setHover(null);
    setInfo((current) => (current?.id === entry.id ? null : entry));
  }

  function closeInfo() {
    setInfo(null);
    setSelectedTroop(null);
    setHover(null);
  }

  function showPanel(next: Panel) {
    setInfo(null);
    setPeek(null);
    setSelectedTroop(null);
    setHover(null);
    setPanel(next);
  }

  function closePanel() {
    setPanel(null);
    setHover(null);
  }

  function showBook() {
    playButtonSound();
    showPanel("book");
  }

  const packScrolls = backpack.filter((item) => item != null).length > 5;

  function turnPack(direction: -1 | 1) {
    if (!packScrolls) return;
    setPackAt((current) => (current + direction + backpack.length) % backpack.length);
  }

  function dismissOverlays() {
    setInfo(null);
    setPeek(null);
    setPanel(null);
    setSelectedTroop(null);
    setHover(null);
  }

  useEffect(() => {
    preloadUiSounds();
  }, []);

  useEffect(() => {
    if (!peek) return;
    function clearPeek() {
      setPeek(null);
    }
    window.addEventListener("pointerup", clearPeek);
    window.addEventListener("mouseup", clearPeek);
    window.addEventListener("blur", clearPeek);
    return () => {
      window.removeEventListener("pointerup", clearPeek);
      window.removeEventListener("mouseup", clearPeek);
      window.removeEventListener("blur", clearPeek);
    };
  }, [peek]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (info) {
        setInfo(null);
        setSelectedTroop(null);
      } else if (panel) {
        setPanel(null);
      } else {
        return;
      }
      setHover(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [info, panel]);

  const progress =
    ((hero.experience - hero.experienceFloor) / (hero.nextLevel - hero.experienceFloor)) * 100;
  const line = hover?.hover;

  const shown = spells.filter(
    (spell) => (school === "any" || spell.school === school) && spell.kind === spellKind,
  );
  const midpoint = Math.ceil(shown.length / 2);
  const leftPage = shown.slice(0, midpoint);
  const rightPage = shown.slice(midpoint);

  return (
    <div
      className="desk"
      style={
        {
          ["--button-n" as string]: `url("${publicPath("/ui/button-n.png")}")`,
          ["--button-s" as string]: `url("${publicPath("/ui/button-s.png")}")`,
        } as CSSProperties
      }
      onPointerDown={(event) => {
        if (!overlayOpen) return;
        const target = event.target as HTMLElement;
        if (target.closest(".overlay, .dialog, .book-wrap, button, a, input")) return;
        dismissOverlays();
      }}
    >
      <StageViewport>
      <div className="screen">
      <div className="window">
        <div
          className="bezel"
          style={
            {
              ["--hero-screen"]: `url("${publicPath("/ui/hero-screen.png")}")`,
            } as CSSProperties
          }
        >
          <div className="panels">
            <section className="info-panel">
              <header className="who">
                <Portrait preview={preview} open={open} peek={setPeek} onBio={() => showPanel("bio")} />
                <div className="who-copy plate">
                  <h1 className="name">{hero.name}</h1>
                  <LevelLine level={hero.level} heroClass={hero.heroClass} />
                </div>
              </header>

              <div className="primaries">
                {primary.map((stat) => (
                  <Clickable key={stat.id} entry={stat} className="primary plate" preview={preview} open={open} peek={setPeek}>
                    <span className="prim-label">{stat.caption}</span>
                    <ItemIcon icon={stat.icon} image={stat.image} />
                    <span className="prim-num">{stat.value}</span>
                  </Clickable>
                ))}
              </div>

              <div className="info-grid">
                <Clickable
                  entry={specialty}
                  className="cell"
                  style={{ left: 18, top: 180 }}
                  preview={preview}
                  open={open}
                  peek={setPeek}
                >
                  <ItemIcon icon={specialty.icon} image={specialty.image} />
                  <span className="cell-text">
                    <span className="cell-kicker">Specialty</span>
                    <span className="cell-value">{specialty.caption}</span>
                  </span>
                </Clickable>
                <Clickable
                  entry={morale}
                  className="mood seated"
                  style={seatedSquare(176, 180, 52, 44)}
                  preview={preview}
                  open={open}
                  peek={setPeek}
                >
                  <ItemIcon icon={morale.icon} image={morale.image} />
                </Clickable>
                <Clickable
                  entry={luck}
                  className="mood luck seated"
                  style={seatedSquare(234, 180, 52, 44)}
                  preview={preview}
                  open={open}
                  peek={setPeek}
                >
                  <ItemIcon icon={luck.icon} image={luck.image} />
                </Clickable>
                <Clickable
                  entry={experience}
                  className="cell seated"
                  style={infoColumn("left", 228)}
                  preview={preview}
                  open={open}
                  peek={setPeek}
                >
                  <ItemIcon icon={experience.icon} image={experience.image} />
                  <span className="cell-text">
                    <span className="cell-kicker">Experience</span>
                    <span className="cell-value">{fmt(hero.experience)}</span>
                    <span className="meter" style={{ ["--p" as string]: progress }}>
                      <span />
                    </span>
                  </span>
                </Clickable>
                <Clickable
                  entry={manaEntry}
                  className="cell seated"
                  style={infoColumn("right", 228)}
                  preview={preview}
                  open={open}
                  peek={setPeek}
                >
                  <ItemIcon icon={manaEntry.icon} image={manaEntry.image} />
                  <span className="cell-text">
                    <span className="cell-kicker">Spell Points</span>
                    <span className="cell-value">
                      {manaEntry.value}/{manaEntry.value}
                    </span>
                  </span>
                </Clickable>
                {skills.map((skill, index) => (
                  <div
                    key={skill.id}
                    className="skill seated"
                    style={infoColumn(index % 2 === 1 ? "right" : "left", 276 + Math.floor(index / 2) * 48)}
                    // mouseover bubbles back from the icon after the inner button's mouseleave.
                    onMouseOver={() => preview(skill)}
                    onMouseLeave={() => preview(null)}
                  >
                    <ItemIcon icon={skill.icon} image={skill.image} />
                    <Clickable entry={skill} className="skill-hit" preview={preview} open={open} peek={setPeek}>
                      <span className="cell-text">
                        <span className="skill-level" data-level={skill.level}>
                          {skill.level}
                        </span>
                        <span className="skill-name">{skill.caption}</span>
                      </span>
                    </Clickable>
                  </div>
                ))}
              </div>
            </section>

            <section className="doll-panel">
              <div className="doll-stage">
                {doll.map((slot) => (
                  <SlotButton key={slot.id} slot={slot} preview={preview} open={open} peek={setPeek} onBook={showBook} />
                ))}
                {machines.map((slot) => (
                  <SlotButton key={slot.id} slot={slot} preview={preview} open={open} peek={setPeek} onBook={showBook} />
                ))}
              </div>
              <div className="backpack">
                <Clickable
                  entry={backpackScrollLeft}
                  className="pack-scroll pack-scroll-left"
                  preview={preview}
                  open={open}
                  peek={setPeek}
                  onActivate={() => turnPack(-1)}
                  chromeSound
                  disabled={!packScrolls}
                >
                  <ChromeIcon file={packScrolls ? "scroll-left" : "scroll-left-off"} />
                </Clickable>
                <div className="pack-row">
                  {Array.from({ length: 5 }, (_, index) => {
                    const item =
                      backpack.length === 0
                        ? null
                        : (backpack[(packAt + index) % backpack.length] ?? null);
                    return (
                      <SlotButton
                        key={`pack-${index}`}
                        slot={{
                          id: item?.id ?? `pack-${index}`,
                          kind: "pack",
                          label: "Backpack",
                          area: "",
                          item,
                        }}
                        preview={preview}
                        open={open}
                        peek={setPeek}
                        onBook={showBook}
                      />
                    );
                  })}
                </div>
                <Clickable
                  entry={backpackScrollRight}
                  className="pack-scroll pack-scroll-right"
                  preview={preview}
                  open={open}
                  peek={setPeek}
                  onActivate={() => turnPack(1)}
                  chromeSound
                  disabled={!packScrolls}
                >
                  <ChromeIcon file={packScrolls ? "scroll-right" : "scroll-right-off"} />
                </Clickable>
              </div>
              <div className="doll-commands">
                <Clickable
                  entry={questLogButton}
                  className="foot-btn"
                  preview={preview}
                  open={open}
                  peek={setPeek}
                  onActivate={() => showPanel("quest")}
                  chromeSound
                >
                  <ChromeIcon file="scroll" />
                </Clickable>
                <Clickable
                  entry={backpackButton}
                  className="foot-btn"
                  preview={preview}
                  open={open}
                  peek={setPeek}
                  onActivate={() => showPanel("pack")}
                  chromeSound
                >
                  <ChromeIcon file="chest" />
                </Clickable>
                <Clickable entry={dismiss} className="foot-btn" preview={preview} open={open} peek={setPeek} chromeSound>
                  <ChromeIcon file="dismiss" />
                </Clickable>
              </div>
            </section>
          </div>

          <section className="army-bar">
            <div className="army-plate" />
            <div className="army-row">
              {army.map((stack, index) => {
                const entry = stack?.entry ?? emptyTroop(index);
                const isSelected = Boolean(stack && selectedTroop === index);
                return (
                  <Clickable
                    key={entry.id}
                    entry={entry}
                    className={`troop${isSelected ? " is-selected" : ""}`}
                    preview={preview}
                    open={open}
                    peek={setPeek}
                    noPopup={!stack}
                    onActivate={
                      stack
                        ? () => {
                            if (selectedTroop === index) {
                              open(entry);
                            } else {
                              setSelectedTroop(index);
                            }
                          }
                        : undefined
                    }
                  >
                    {stack?.entry.image ? (
                      // Creature portraits are palette PNGs from the wiki.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="troop-art" src={publicPath(stack.entry.image)} alt="" draggable={false} />
                    ) : stack?.entry.icon ? (
                      <GameIcon name={stack.entry.icon} />
                    ) : null}
                    {stack ? <span className="count">{stack.count}</span> : null}
                  </Clickable>
                );
              })}
            </div>
            <div className="formation">
              <Clickable
                entry={formations.tight}
                className={`form-btn${formation === "tight" ? " is-on" : ""}`}
                preview={preview}
                open={open}
                peek={setPeek}
                onActivate={() => setFormation("tight")}
                chromeSound
              >
                <ChromeIcon file={formation === "tight" ? "form-tight-on" : "form-tight"} />
              </Clickable>
              <span className="form-btn" aria-hidden="true">
                <ChromeIcon file="form-tactics" />
              </span>
              <Clickable
                entry={formations.loose}
                className={`form-btn${formation === "loose" ? " is-on" : ""}`}
                preview={preview}
                open={open}
                peek={setPeek}
                onActivate={() => setFormation("loose")}
                chromeSound
              >
                <ChromeIcon file={formation === "loose" ? "form-loose-on" : "form-loose"} />
              </Clickable>
              <span className="form-btn" aria-hidden="true">
                <ChromeIcon file="form-split" />
              </span>
            </div>
          </section>
        </div>

        <aside className="side" aria-label="Hero list">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="banner" src={publicPath("/ui/banner.png")} alt="" draggable={false} />
          <div className="side-heroes">
            {sideHeroes.map((slot) =>
              slot.filled ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={slot.id}
                  className="side-portrait"
                  src={publicPath("/portrait.png")}
                  alt=""
                />
              ) : (
                <span key={slot.id} className="side-portrait is-empty" />
              ),
            )}
          </div>
        </aside>
        <button
          type="button"
          className="quit"
          aria-label="Close"
          onClick={() => {
            playButtonSound();
            dismissOverlays();
          }}
        >
          <ChromeIcon file="okay" />
        </button>
        <div className="statusbar" aria-live="polite">
          {line ? <p>{line}</p> : null}
        </div>
        <div className="frame" />
      </div>
      </div>
      </StageViewport>

      {panel === "book" ? (
        <div className="overlay" onClick={closePanel}>
          <div
            className="book-wrap"
            onClick={(event) => event.stopPropagation()}
            style={{ ["--spelback" as string]: `url("${publicPath("/ui/spelback.png")}")` }}
          >
            <div className="book">
              {/* Page-turn corners from SpelTrnL.pcx / SpelTrnR.pcx. This hero's list fits one spread. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="book-corner is-left" src={publicPath("/ui/speltrnl.png")} alt="" draggable={false} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="book-corner is-right" src={publicPath("/ui/speltrnr.png")} alt="" draggable={false} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="book-schools"
                src={publicPath(`/ui/speltab-${school}.png`)}
                alt=""
                draggable={false}
              />
              <div className="page page-left">
                {leftPage.length === 0 && rightPage.length === 0 ? (
                  <p className="empty-school">No spells of this school.</p>
                ) : (
                  leftPage.map((spell) => (
                    <SpellRow key={spell.id} spell={spell} preview={preview} open={open} peek={setPeek} />
                  ))
                )}
              </div>
              <div className="page page-right">
                {rightPage.map((spell) => (
                  <SpellRow key={spell.id} spell={spell} preview={preview} open={open} peek={setPeek} />
                ))}
              </div>
              {(
                [
                  ["air", "Air", 0],
                  ["earth", "Earth", 57],
                  ["fire", "Fire", 116],
                  ["water", "Water", 176],
                  ["any", "All schools", 236],
                ] as const
              ).map(([id, label, dy]) => (
                <button
                  key={id}
                  type="button"
                  className="book-hit"
                  style={bookBox(549, 94 + dy, 45, 35)}
                  aria-pressed={school === id}
                  aria-label={label}
                  onClick={() => setSchool(id)}
                />
              ))}
              <button
                type="button"
                className={`book-hit${spellKind === "combat" ? " is-on" : ""}`}
                style={bookBox(221, 405, 36, 56)}
                aria-pressed={spellKind === "combat"}
                aria-label="Combat spells"
                onClick={() => setSpellKind("combat")}
              />
              <button
                type="button"
                className={`book-hit${spellKind === "adventure" ? " is-on" : ""}`}
                style={bookBox(355, 405, 36, 56)}
                aria-pressed={spellKind === "adventure"}
                aria-label="Adventure spells"
                onClick={() => setSpellKind("adventure")}
              />
              <button
                type="button"
                className="book-mana"
                style={bookBox(418, 405, 36, 56)}
                aria-label={manaEntry.title}
                onClick={() => open(manaEntry)}
              >
                {manaEntry.value}
              </button>
              <button
                type="button"
                className="book-hit"
                style={bookBox(479, 405, 36, 56)}
                aria-label="Close"
                onClick={() => {
                  playButtonSound();
                  closePanel();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {panel === "bio" ? (
        <div className="overlay" onClick={closePanel}>
          <DiboxPlate className="dialog bio" onClick={(event) => event.stopPropagation()}>
            <h2>{biography.title}</h2>
            {biography.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
            <PortraitControls />
            <div className="dialog-actions">
              <button
                type="button"
                className="game-button"
                onClick={() => {
                  playButtonSound();
                  closePanel();
                }}
              >
                Close
              </button>
            </div>
          </DiboxPlate>
        </div>
      ) : null}

      {panel === "quest" ? (
        <div className="overlay" onClick={closePanel}>
          <DiboxPlate
            className="dialog quest-log"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quest-log-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="quest-log-title">{questLogButton.title}</h2>
            <ol className="quest-rows" aria-label="No quests">
              {Array.from({ length: 5 }, (_, index) => (
                <li key={index} />
              ))}
            </ol>
            <div className="dialog-actions">
              <button
                type="button"
                className="game-button"
                onClick={() => {
                  playButtonSound();
                  closePanel();
                }}
              >
                Close
              </button>
            </div>
          </DiboxPlate>
        </div>
      ) : null}

      {panel === "pack" ? (
        // The game's backpack has no close button; a click outside the grid closes it.
        <div className="overlay" onClick={closePanel}>
          <DiboxPlate
            className="dialog pack-window"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pack-window-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="pack-window-title">{backpackButton.title}</h2>
            <div className="pack-grid">
              {Array.from({ length: Math.max(PACK_CELLS, backpack.length) }, (_, index) => (
                <SlotButton
                  key={`bag-${index}`}
                  slot={{
                    id: `bag-${index}`,
                    kind: "pack",
                    label: "Backpack",
                    area: "",
                    item: backpack[index] ?? null,
                  }}
                  preview={preview}
                  open={open}
                  peek={setPeek}
                  onBook={showBook}
                />
              ))}
            </div>
          </DiboxPlate>
        </div>
      ) : null}

      {activeInfo?.reading === "artifact" ? (
        <ArtifactRead entry={activeInfo} mode={dialogMode} onClose={closeInfo} />
      ) : activeInfo ? (
        <InfoDialog
          entry={activeInfo}
          mode={dialogMode}
          skill={skills.find((skill) => skill.id === activeInfo.id)}
          formation={formation}
          onFormation={() => setFormation((current) => (current === "tight" ? "loose" : "tight"))}
          onClose={closeInfo}
        />
      ) : null}
    </div>
  );
}

function ChromeIcon({ file }: { file: string }) {
  return (
    // Button sheets are palette PNGs, not next/image sources.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={publicPath(`/ui/${file}.png`)} alt="" draggable={false} />
  );
}

function SlotButton({
  slot,
  preview,
  open,
  peek,
  onBook,
}: {
  slot: PaperSlot;
  preview: (entry: Entry | null) => void;
  open: (entry: Entry) => void;
  peek: (entry: Entry) => void;
  onBook: () => void;
}) {
  const entry = slot.item ?? emptySlot(slot);
  const isEmpty = !slot.item;
  return (
    <Clickable
      entry={entry}
      className={`slot${slot.area ? ` area-${slot.area}` : ""}${slot.opensBook ? " opens-book" : ""}`}
      preview={preview}
      open={open}
      peek={peek}
      noPopup={isEmpty}
      onActivate={slot.opensBook ? onBook : undefined}
    >
      {slot.item?.image || slot.item?.icon ? (
        <ItemIcon icon={slot.item.icon} image={slot.item.image} />
      ) : null}
    </Clickable>
  );
}

function SpellRow({
  spell,
  preview,
  open,
  peek,
}: {
  spell: (typeof spells)[number];
  preview: (entry: Entry | null) => void;
  open: (entry: Entry) => void;
  peek: (entry: Entry) => void;
}) {
  return (
    <Clickable entry={spell} className="spell" preview={preview} open={open} peek={peek}>
      <ItemIcon icon={spell.icon} image={spell.image} />
      <span>{spell.caption}</span>
      <span className="cost">{spell.cost}</span>
    </Clickable>
  );
}

function InfoDialog({
  entry,
  mode,
  skill,
  formation,
  onFormation,
  onClose,
}: {
  entry: Entry;
  mode: "dialog" | "peek";
  skill?: Skill;
  formation: Formation;
  onFormation: () => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const isPeek = mode === "peek";
  useEffect(() => {
    if (isPeek) return;
    const dialog = document.getElementById(titleId)?.closest("[role='dialog']");
    const close = dialog?.querySelector<HTMLButtonElement>("[data-close]");
    close?.focus();
  }, [entry.id, isPeek, titleId]);

  return (
    <div
      className={`overlay dialog-layer${isPeek ? " is-peek" : ""}`}
      onClick={isPeek ? undefined : onClose}
    >
      <DiboxPlate
        role="dialog"
        aria-modal={!isPeek}
        aria-labelledby={titleId}
        data-mode={mode}
        className="dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="dialog-head">
          {skill ? (
            <ItemIcon icon={skill.icon} image={skill.image} />
          ) : entry.image || entry.icon ? (
            <ItemIcon icon={entry.icon} image={entry.image} />
          ) : null}
          <h2 id={titleId}>{entry.title}</h2>
        </header>
        <p>{entry.rule}</p>
        {entry.factors?.length ? (
          <ul className="factors">
            {entry.factors.map((factor) => (
              <li key={factor.label}>
                <span>{factor.amount > 0 ? `+${factor.amount}` : factor.amount}</span>
                <span>{factor.label}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {entry.story ? <p className="story">{entry.story}</p> : null}
        {!isPeek ? (
          <div className="dialog-actions">
            {entry.id === "formation" ? (
              <button
                type="button"
                className="game-button"
                onClick={() => {
                  playButtonSound();
                  onFormation();
                }}
              >
                {formation === "tight" ? "Stand loose" : "Stand tight"}
              </button>
            ) : null}
            <button
              type="button"
              className="game-button"
              data-close
              onClick={() => {
                playButtonSound();
                onClose();
              }}
            >
              Close
            </button>
          </div>
        ) : null}
      </DiboxPlate>
    </div>
  );
}

/** Spellbook hit boxes, in the 620×595 SpelBack coordinate space. */
function bookBox(x: number, y: number, w: number, h: number): CSSProperties {
  return {
    left: `${(x / 620) * 100}%`,
    top: `${(y / 595) * 100}%`,
    width: `${(w / 620) * 100}%`,
    height: `${(h / 595) * 100}%`,
  };
}
