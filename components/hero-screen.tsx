"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import { Clickable } from "@/components/clickable";
import { FormationGlyph, GameIcon, HeroSilhouette, SlotMark } from "@/components/icons";
import { ItemIcon } from "@/components/item-icon";
import { Portrait } from "@/components/portrait";
import { SkillIcon } from "@/components/skill-icon";
import { StageViewport } from "@/components/stage-viewport";
import { publicPath } from "@/lib/public-path";
import {
  army,
  backpack,
  backpackScrollLeft,
  backpackScrollRight,
  biography,
  biographyButton,
  defaultStatus,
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
  schools,
  sideHeroes,
  skills,
  specialty,
  spells,
} from "@/lib/hero";
import { playButtonSound, preloadUiSounds } from "@/lib/ui-sound";
import type { Entry, PaperSlot, School, Skill } from "@/lib/types";

type Formation = "tight" | "loose";
type SpellKind = "combat" | "adventure";

function fmt(n: number) {
  return n.toLocaleString("en-US");
}

export function HeroScreen() {
  const [hover, setHover] = useState<Entry | null>(null);
  const [info, setInfo] = useState<Entry | null>(null);
  const [bookOpen, setBookOpen] = useState(false);
  const [bioOpen, setBioOpen] = useState(false);
  const [formation, setFormation] = useState<Formation>("tight");
  const [packAt, setPackAt] = useState(0);
  const [school, setSchool] = useState<School>("earth");
  const [spellKind, setSpellKind] = useState<SpellKind>("combat");

  const formationEntry = formations[formation];
  const activeInfo = info?.id === "formation" ? formationEntry : info;
  const overlayOpen = Boolean(info || bookOpen || bioOpen);

  function open(entry: Entry) {
    setInfo((current) => (current?.id === entry.id ? null : entry));
  }

  function showBook() {
    playButtonSound();
    setBioOpen(false);
    setInfo(null);
    setBookOpen(true);
  }

  function showBio() {
    setBookOpen(false);
    setInfo(null);
    setBioOpen(true);
  }

  function turnPack(direction: -1 | 1) {
    if (backpack.length === 0) return;
    setPackAt((current) => (current + direction + backpack.length) % backpack.length);
  }

  function dismissOverlays() {
    setInfo(null);
    setBookOpen(false);
    setBioOpen(false);
    setHover(null);
  }

  useEffect(() => {
    preloadUiSounds();
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (info) setInfo(null);
      else if (bookOpen) setBookOpen(false);
      else if (bioOpen) setBioOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [info, bookOpen, bioOpen]);

  const progress =
    ((hero.experience - hero.experienceFloor) / (hero.nextLevel - hero.experienceFloor)) * 100;
  const line = hover?.hover ?? activeInfo?.hover ?? defaultStatus;

  const shown = spells.filter((spell) => spell.school === school && spell.kind === spellKind);
  const midpoint = Math.ceil(shown.length / 2);
  const leftPage = shown.slice(0, midpoint);
  const rightPage = shown.slice(midpoint);

  return (
    <div
      className="desk"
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
              ["--leather-tex"]: `url("${publicPath("/textures/diboxbck.png")}")`,
            } as CSSProperties
          }
        >
          <div className="character-frame" aria-hidden="true">
            <FrameCorner />
            <FrameCorner className="tr" />
            <FrameCorner className="bl" />
            <FrameCorner className="br" />
          </div>
          <div className="panels">
            <section className="info-panel">
              <header className="who">
                <Portrait preview={setHover} open={open} />
                <div className="who-copy">
                  <h1 className="name">{hero.name}</h1>
                  <p className="level-line">
                    Level {hero.level} {hero.heroClass}
                  </p>
                </div>
              </header>

              <div className="primaries">
                {primary.map((stat) => (
                  <Clickable key={stat.id} entry={stat} className="primary" preview={setHover} open={open}>
                    <span className="prim-label">{stat.caption}</span>
                    <ItemIcon icon={stat.icon} image={stat.image} />
                    <span className="prim-num">{stat.value}</span>
                  </Clickable>
                ))}
              </div>

              <div className="info-grid">
                <Clickable entry={specialty} className="cell" preview={setHover} open={open}>
                  <ItemIcon icon={specialty.icon} image={specialty.image} />
                  <span className="cell-text">
                    <span className="cell-kicker">Specialty</span>
                    <span className="cell-value">{specialty.caption}</span>
                  </span>
                </Clickable>
                <Clickable entry={morale} className="mood" preview={setHover} open={open}>
                  <ItemIcon icon={morale.icon} image={morale.image} />
                </Clickable>
                <Clickable entry={luck} className="mood luck" preview={setHover} open={open}>
                  <ItemIcon icon={luck.icon} image={luck.image} />
                </Clickable>
                <Clickable entry={experience} className="cell" preview={setHover} open={open}>
                  <ItemIcon icon={experience.icon} image={experience.image} />
                  <span className="cell-text">
                    <span className="cell-kicker">Experience</span>
                    <span className="cell-value">{fmt(hero.experience)}</span>
                    <span className="meter" style={{ ["--p" as string]: progress }}>
                      <span />
                    </span>
                  </span>
                </Clickable>
                <Clickable entry={manaEntry} className="cell" preview={setHover} open={open}>
                  <ItemIcon icon={manaEntry.icon} image={manaEntry.image} />
                  <span className="cell-text">
                    <span className="cell-kicker">Spell Points</span>
                    <span className="cell-value">
                      {manaEntry.value}/{manaEntry.value}
                    </span>
                  </span>
                </Clickable>
                {skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="skill"
                    onMouseEnter={() => setHover(skill)}
                    onMouseLeave={() => setHover(null)}
                  >
                    <SkillIcon id={skill.id} icon={skill.icon} image={skill.image} />
                    <Clickable entry={skill} className="skill-hit" preview={setHover} open={open}>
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
                <HeroSilhouette className="silhouette" />
                {doll.map((slot) => (
                  <SlotButton key={slot.id} slot={slot} preview={setHover} open={open} onBook={showBook} />
                ))}
                {machines.map((slot) => (
                  <SlotButton key={slot.id} slot={slot} preview={setHover} open={open} onBook={showBook} />
                ))}
              </div>
              <div className="backpack">
                <Clickable
                  entry={backpackScrollLeft}
                  className="pack-scroll pack-scroll-left"
                  preview={setHover}
                  open={open}
                  onActivate={() => turnPack(-1)}
                  chromeSound
                >
                  <ChromeIcon file="scroll-left" />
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
                        preview={setHover}
                        open={open}
                        onBook={showBook}
                      />
                    );
                  })}
                </div>
                <Clickable
                  entry={backpackScrollRight}
                  className="pack-scroll pack-scroll-right"
                  preview={setHover}
                  open={open}
                  onActivate={() => turnPack(1)}
                  chromeSound
                >
                  <ChromeIcon file="scroll-right" />
                </Clickable>
              </div>
              <div className="doll-commands">
                <Clickable
                  entry={biographyButton}
                  className="foot-btn"
                  preview={setHover}
                  open={open}
                  onActivate={showBio}
                  chromeSound
                >
                  <ChromeIcon file="scroll" />
                </Clickable>
                <Clickable
                  entry={questLogButton}
                  className="foot-btn"
                  preview={setHover}
                  open={open}
                  chromeSound
                >
                  <ChromeIcon file="chest" />
                </Clickable>
                <Clickable entry={dismiss} className="foot-btn" preview={setHover} open={open} chromeSound>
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
                return (
                  <Clickable key={entry.id} entry={entry} className="troop" preview={setHover} open={open}>
                    {stack?.entry.icon ? (
                      <GameIcon name={stack.entry.icon} />
                    ) : (
                      <SlotMark kind="troop" plain />
                    )}
                    {stack ? <span className="count">{stack.count}</span> : null}
                  </Clickable>
                );
              })}
            </div>
            <div className="formation">
              <Clickable
                entry={formations.tight}
                className={`form-btn${formation === "tight" ? " is-on" : ""}`}
                preview={setHover}
                open={open}
                chromeSound
              >
                <FormationGlyph kind="tight" />
              </Clickable>
              <span className="form-btn form-idle" aria-hidden="true">
                <FormationGlyph kind="loose" />
              </span>
              <Clickable
                entry={formations.loose}
                className={`form-btn${formation === "loose" ? " is-on" : ""}`}
                preview={setHover}
                open={open}
                chromeSound
              >
                <FormationGlyph kind="loose" />
              </Clickable>
              <span className="form-btn form-idle" aria-hidden="true">
                <FormationGlyph kind="split" />
              </span>
            </div>
          </section>
        </div>

        <aside className="side" aria-label="Hero list">
          <span className="banner" aria-hidden="true" />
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
            setInfo(null);
            setBookOpen(false);
            setBioOpen(false);
          }}
        >
          <svg viewBox="0 0 28 22" aria-hidden="true">
            <path d="M2 12 L10 19 L26 2" fill="none" stroke="currentColor" strokeWidth="3" />
          </svg>
        </button>
        <div className="statusbar" aria-live="polite">
          <p>{line}</p>
        </div>
        <div className="frame" />
      </div>
      </div>
      </StageViewport>

      {bookOpen ? (
        <div className="overlay" onClick={() => setBookOpen(false)}>
          <div className="book-wrap" onClick={(event) => event.stopPropagation()}>
            <div className="school-tabs" role="tablist" aria-label="Schools">
              {schools.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="tab"
                  role="tab"
                  aria-selected={school === item.id}
                  style={{ ["--tab" as string]: item.color }}
                  onClick={() => setSchool(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="book">
              <div className="page">
                {leftPage.length === 0 && rightPage.length === 0 ? (
                  <p className="empty-school">No spells of this school.</p>
                ) : (
                  leftPage.map((spell) => (
                    <SpellRow key={spell.id} spell={spell} preview={setHover} open={open} />
                  ))
                )}
              </div>
              <div className="page">
                {rightPage.map((spell) => (
                  <SpellRow key={spell.id} spell={spell} preview={setHover} open={open} />
                ))}
              </div>
            </div>
            <div className="book-tabs">
              <button
                type="button"
                className="tab"
                aria-pressed={spellKind === "combat"}
                onClick={() => setSpellKind("combat")}
              >
                Combat
              </button>
              <button
                type="button"
                className="tab"
                aria-pressed={spellKind === "adventure"}
                onClick={() => setSpellKind("adventure")}
              >
                Adventure
              </button>
              <button
                type="button"
                className="game-button"
                onClick={() => {
                  playButtonSound();
                  setBookOpen(false);
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {bioOpen ? (
        <div className="overlay" onClick={() => setBioOpen(false)}>
          <article className="dialog bio" onClick={(event) => event.stopPropagation()}>
            <h2>{biography.title}</h2>
            {biography.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
            <div className="dialog-actions">
              <button
                type="button"
                className="game-button"
                onClick={() => {
                  playButtonSound();
                  setBioOpen(false);
                }}
              >
                Close
              </button>
            </div>
          </article>
        </div>
      ) : null}

      {activeInfo ? (
        <InfoDialog
          entry={activeInfo}
          skill={skills.find((skill) => skill.id === activeInfo.id)}
          formation={formation}
          onFormation={() => setFormation((current) => (current === "tight" ? "loose" : "tight"))}
          onClose={() => setInfo(null)}
        />
      ) : null}
    </div>
  );
}

function FrameCorner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" aria-hidden="true">
      <path d="M4 32 V10 Q4 4 10 4 H32" fill="none" stroke="#f0d48a" strokeWidth="2" />
      <path d="M8 24 Q8 8 24 8" fill="none" stroke="#e6c56a" strokeWidth="1.2" />
      <path d="M12 18 Q14 12 20 12" fill="none" stroke="#c6a15a" strokeWidth="1" />
    </svg>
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
  onBook,
}: {
  slot: PaperSlot;
  preview: (entry: Entry | null) => void;
  open: (entry: Entry) => void;
  onBook: () => void;
}) {
  const entry = slot.item ?? emptySlot(slot);
  return (
    <Clickable
      entry={entry}
      className={`slot${slot.area ? ` area-${slot.area}` : ""}${slot.opensBook ? " opens-book" : ""}`}
      preview={preview}
      open={open}
      onActivate={slot.opensBook ? onBook : undefined}
    >
      {slot.item?.image || slot.item?.icon ? (
        <ItemIcon icon={slot.item.icon} image={slot.item.image} />
      ) : (
        <SlotMark kind={slot.kind} plain />
      )}
    </Clickable>
  );
}

function SpellRow({
  spell,
  preview,
  open,
}: {
  spell: (typeof spells)[number];
  preview: (entry: Entry | null) => void;
  open: (entry: Entry) => void;
}) {
  return (
    <Clickable entry={spell} className="spell" preview={preview} open={open}>
      <ItemIcon icon={spell.icon} image={spell.image} />
      <span>{spell.caption}</span>
      <span className="cost">{spell.cost}</span>
    </Clickable>
  );
}

function InfoDialog({
  entry,
  skill,
  formation,
  onFormation,
  onClose,
}: {
  entry: Entry;
  skill?: Skill;
  formation: Formation;
  onFormation: () => void;
  onClose: () => void;
}) {
  const titleId = useId();
  useEffect(() => {
    const dialog = document.getElementById(titleId)?.closest("[role='dialog']");
    const close = dialog?.querySelector<HTMLButtonElement>("[data-close]");
    close?.focus();
  }, [entry.id, titleId]);

  return (
    <div className="overlay dialog-layer" onClick={onClose}>
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="dialog-head">
          {skill ? (
            <SkillIcon id={skill.id} icon={skill.icon} image={skill.image} />
          ) : entry.image || entry.icon ? (
            <ItemIcon icon={entry.icon} image={entry.image} />
          ) : entry.mark ? (
            <SlotMark kind={entry.mark} />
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
      </article>
    </div>
  );
}
