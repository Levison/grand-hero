"use client";

import { useEffect, useId, useState } from "react";
import { Clickable } from "@/components/clickable";
import { GameIcon, SlotMark } from "@/components/icons";
import { Portrait } from "@/components/portrait";
import {
  army,
  backpack,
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
  schools,
  skills,
  specialty,
  spellbook,
  spells,
} from "@/lib/hero";
import type { Entry, PaperSlot, School } from "@/lib/types";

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
  const [school, setSchool] = useState<School>("earth");
  const [spellKind, setSpellKind] = useState<SpellKind>("combat");

  const formationEntry = formations[formation];
  const activeInfo = info?.id === "formation" ? formationEntry : info;

  function open(entry: Entry) {
    setInfo((current) => (current?.id === entry.id ? null : entry));
  }

  function showBook() {
    setBioOpen(false);
    setInfo(null);
    setBookOpen(true);
  }

  function showBio() {
    setBookOpen(false);
    setInfo(null);
    setBioOpen(true);
  }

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
    <div className="desk">
      <div className="window">
        <div className="caption">Hero</div>
        <div className="sheet">
          <section className="identity">
            <Portrait preview={setHover} open={open} />
            <h1 className="name">{hero.name}</h1>
            <p className="level-line">
              Level {hero.level} {hero.heroClass}
            </p>
            <Clickable entry={specialty} className="specialty" preview={setHover} open={open}>
              <GameIcon name="specialty" />
              <span>{specialty.caption}</span>
            </Clickable>
            <Clickable entry={experience} className="meter-block" preview={setHover} open={open}>
              <span className="kicker">Experience</span>
              <span className="meter" style={{ ["--p" as string]: progress }}>
                <span />
              </span>
              <span className="meter-num">{fmt(hero.experience)}</span>
            </Clickable>
            <Clickable entry={manaEntry} className="meter-block" preview={setHover} open={open}>
              <span className="kicker">Spell points</span>
              <span className="meter-num">
                {manaEntry.value}/{manaEntry.value}
              </span>
            </Clickable>
            <div className="stats">
              {primary.map((stat) => (
                <Clickable key={stat.id} entry={stat} className="stat" preview={setHover} open={open}>
                  <GameIcon name={stat.icon!} />
                  <span className="stat-label">{stat.caption}</span>
                  <span className="stat-num">{stat.value}</span>
                </Clickable>
              ))}
              <Clickable entry={morale} className="stat" preview={setHover} open={open}>
                <GameIcon name="morale" />
                <span className="stat-label">Morale</span>
                <span className="stat-num">+{morale.value}</span>
              </Clickable>
              <Clickable entry={luck} className="stat" preview={setHover} open={open}>
                <GameIcon name="luck" />
                <span className="stat-label">Luck</span>
                <span className="stat-num">+{luck.value}</span>
              </Clickable>
            </div>
          </section>

          <section className="skills-col">
            <h2 className="kicker">Secondary skills</h2>
            <div className="skills">
              {skills.map((skill) => (
                <Clickable key={skill.id} entry={skill} className="skill" preview={setHover} open={open}>
                  <GameIcon name={skill.icon} />
                  <span className="skill-name">{skill.caption}</span>
                  <span className="skill-level" data-level={skill.level}>
                    {skill.level}
                  </span>
                </Clickable>
              ))}
            </div>
            <h2 className="kicker pack-heading">Backpack</h2>
            <p className="aside">Carried, not worn. A loose thing grants nothing.</p>
            <div className="pack">
              {backpack.map((item, index) => (
                <SlotButton
                  key={item?.id ?? `pack-${index}`}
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
              ))}
            </div>
          </section>

          <section className="doll-col">
            <h2 className="kicker">Equipped</h2>
            <div className="doll">
              {doll.map((slot) => (
                <SlotButton key={slot.id} slot={slot} preview={setHover} open={open} onBook={showBook} />
              ))}
            </div>
            <div className="machines">
              {machines.map((slot) => (
                <SlotButton key={slot.id} slot={slot} preview={setHover} open={open} onBook={showBook} />
              ))}
            </div>
          </section>

          <section className="army">
            <h2 className="kicker">Army</h2>
            <div className="army-row">
              {army.map((stack, index) => {
                const entry = stack?.entry ?? emptyTroop(index);
                return (
                  <Clickable key={entry.id} entry={entry} className="troop" preview={setHover} open={open}>
                    {stack?.entry.icon ? (
                      <GameIcon name={stack.entry.icon} />
                    ) : (
                      <SlotMark kind="troop" />
                    )}
                    {stack ? <span className="count">{stack.count}</span> : null}
                    {stack?.entry.caption ? (
                      <span className="slot-caption">{stack.entry.caption}</span>
                    ) : null}
                  </Clickable>
                );
              })}
            </div>
          </section>

          <div className="commands">
            <Clickable
              entry={biographyButton}
              className="game-button"
              preview={setHover}
              open={open}
              onActivate={showBio}
            >
              Biography
            </Clickable>
            <Clickable
              entry={spellbook}
              className="game-button"
              preview={setHover}
              open={open}
              onActivate={showBook}
            >
              Spell Book
            </Clickable>
            <Clickable entry={formationEntry} className="game-button" preview={setHover} open={open}>
              Formation: {formation === "tight" ? "Tight" : "Loose"}
            </Clickable>
            <Clickable entry={dismiss} className="game-button" preview={setHover} open={open}>
              Dismiss
            </Clickable>
          </div>
        </div>
      </div>

      <div className="statusbar" aria-live="polite">
        <p>{line}</p>
      </div>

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
              <button type="button" className="game-button" onClick={() => setBookOpen(false)}>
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
              <button type="button" className="game-button" onClick={() => setBioOpen(false)}>
                Close
              </button>
            </div>
          </article>
        </div>
      ) : null}

      {activeInfo ? (
        <InfoDialog
          entry={activeInfo}
          formation={formation}
          onFormation={() => setFormation((current) => (current === "tight" ? "loose" : "tight"))}
          onClose={() => setInfo(null)}
        />
      ) : null}
    </div>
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
      {slot.item?.icon ? <GameIcon name={slot.item.icon} /> : <SlotMark kind={slot.kind} />}
      {slot.item?.caption ? <span className="slot-caption">{slot.item.caption}</span> : null}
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
      <GameIcon name={spell.icon} />
      <span>{spell.caption}</span>
      <span className="cost">{spell.cost}</span>
    </Clickable>
  );
}

function InfoDialog({
  entry,
  formation,
  onFormation,
  onClose,
}: {
  entry: Entry;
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
          {entry.icon ? <GameIcon name={entry.icon} /> : entry.mark ? <SlotMark kind={entry.mark} /> : null}
          <h2 id={titleId}>{entry.title}</h2>
        </header>
        <p>{entry.rule}</p>
        {entry.story ? <p className="story">{entry.story}</p> : null}
        <div className="dialog-actions">
          {entry.id === "formation" ? (
            <button type="button" className="game-button" onClick={onFormation}>
              {formation === "tight" ? "Stand loose" : "Stand tight"}
            </button>
          ) : null}
          <button type="button" className="game-button" data-close onClick={onClose}>
            Close
          </button>
        </div>
      </article>
    </div>
  );
}
