import React, { useEffect, useRef, useState } from "react";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../constants/theme";
import { PrimaryButton, ProgressHeader, Screen, SecondaryButton, ToolPageHeader } from "../../ui/primitives";
import { ProgressCircle } from "../theory/learning/ProgressCircle";
import type { SkillsProps } from "./entry";
import type { Group, Station } from "./model";
import { groups, stations } from "./catalogue";
import {
  blankCard,
  cursor,
  emptyDraft,
  evaluate,
  question,
  ready,
  record,
  type Feedback,
  type Progress,
  type RecordCard,
} from "./engine";
import { usePractice } from "./usePractice";
import { visuals } from "./visuals";
import { Visual } from "./Visual.web";
import { Checks, TaskInput, toggle } from "./Tasks.web";
import { css } from "./styles";

const symbols: Record<Group, React.ComponentProps<typeof Feather>["name"]> = {
  assessment: "clipboard",
  airway: "wind",
  monitor: "activity",
  access: "droplet",
  trauma: "shield",
  special: "users",
};

function Library({ data, open }: { data: Progress; open: (s: Station) => void }) {
  const last = stations.find((s) => s.id === data.last);
  const [expanded, setExpanded] = useState<Group | undefined>(last?.group);
  return (
    <>
      <p className="muted">Vælg en station. Øv dig på telefonen, og tag tjeklisten med til dukken.</p>
      {last && !cursor(last, data.cards[last.id] ?? blankCard()).done && (
        <button className="resume" onClick={() => open(last)}>
          Fortsæt med {last.name}
          <span aria-hidden>›</span>
        </button>
      )}
      <div className="groups">
        {groups.map((g) => {
          const active = expanded === g.id;
          const count = g.items.filter((s) => data.cards[s.id]?.rounds).length;
          return (
            <section key={g.id} data-group={g.id}>
              <button
                className="group"
                aria-expanded={active}
                aria-controls={"stations-" + g.id}
                onClick={(e) => {
                  const section = e.currentTarget.parentElement;
                  setExpanded(active ? undefined : g.id);
                  if (!active) requestAnimationFrame(() => section?.scrollIntoView({ block: "nearest" }));
                }}
              >
                <Feather name={symbols[g.id]} size={21} color={C.accent.focus} />
                <span>
                  {g.name}
                  <small>
                    {count} af {g.items.length} øvet
                  </small>
                </span>
                <Feather name={active ? "chevron-up" : "chevron-down"} size={20} color={C.text.secondary} />
              </button>
              <div id={"stations-" + g.id} hidden={!active}>
                {g.items.map((s) => {
                  const c = data.cards[s.id] ?? blankCard();
                  const p = cursor(s, c);
                  const state = p.done
                    ? "complete"
                    : p.index || p.repair
                      ? "practice"
                      : c.guided || c.guide
                        ? "learning"
                        : "not-started";
                  return (
                    <button key={s.id} data-station={s.id} className="station" onClick={() => open(s)}>
                      <ProgressCircle
                        size={34}
                        label={s.name}
                        fraction={p.index / s.tasks.length}
                        state={state}
                      />
                      <span>
                        {s.name}
                        <small>
                          {p.done
                            ? "Øvet · Se opsamling"
                            : p.index || p.repair
                              ? "Fortsæt ved opgave " + (p.index + 1)
                              : s.tasks.length + " opgaver"}
                        </small>
                      </span>
                      <span aria-hidden>›</span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <p className="note">
        Klinisk udkast til undervisning. Få en instruktør til at vurdere dine greb. Kun din fremgang på denne
        enhed bliver gemt.
      </p>
    </>
  );
}

function References({ s }: { s: Station }) {
  const ids = [...new Set(s.tasks.flatMap((t) => (t.visual ? [t.visual] : [])))];
  return (
    <details>
      <summary>Kilder og illustrationer</summary>
      <p>
        Øvelsen er skrevet til elever. Den er hverken en lokal instruks eller et officielt bedømmelsesskema.
      </p>
      <ul>
        {s.sources.map(([label, url]) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          </li>
        ))}
      </ul>
      {ids.map((id) => {
        const v = visuals[id];
        return (
          <p key={id}>
            <strong>{v.title}</strong> ·{" "}
            {v.url ? (
              <a href={v.url} target="_blank" rel="noopener noreferrer">
                {v.credit}
              </a>
            ) : (
              v.credit
            )}{" "}
            ·{" "}
            {v.licenseUrl ? (
              <a href={v.licenseUrl} target="_blank" rel="noopener noreferrer">
                {v.license}
              </a>
            ) : (
              v.license
            )}
            <small>{v.changes}</small>
          </p>
        );
      })}
    </details>
  );
}

function Review({ s, card }: { s: Station; card: RecordCard }) {
  const misses = card.results.flatMap((r, i) =>
    r.kind === "decision" && !r.correct ? [{ task: s.tasks[i], repair: r.recovery }] : [],
  );
  const revisit = card.results.flatMap((r, i) => {
    const task = s.tasks[i];
    return r.kind === "reflection" && task.kind === "say" ? r.revisit.map((n) => task.rubric[n]) : [];
  });
  return (
    <>
      <h2>Det kan du øve videre</h2>
      <h3>Beslutninger</h3>
      {!misses.length && <p>Dine valg passede til situationen.</p>}
      {misses.map(({ task, repair }) => (
        <div key={task.title} className="review">
          <strong>{task.title}</strong>
          <p>{task.why}</p>
          {repair !== undefined && (
            <small>{repair ? "Du rettede op i næste situation." : task.recovery?.why}</small>
          )}
        </div>
      ))}
      <h3>Din egen vurdering</h3>
      {revisit.length ? (
        <ul>
          {revisit.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      ) : (
        <p>Du fik alle dine talepunkter med.</p>
      )}
      <p className="note">
        Kun øvelsen på skærmen er gennemført. Vis nu teknikken for en makker eller instruktør.
      </p>
    </>
  );
}

type Page = "brief" | "guide" | "run" | "check" | "summary";
export function Stations({ owner, onBack }: SkillsProps) {
  const { data, error, save } = usePractice(owner);
  const [s, select] = useState<Station>();
  const [page, setPage] = useState<Page>("brief");
  const [returnPage, from] = useState<"brief" | "summary">("brief");
  const [draft, setDraft] = useState(emptyDraft);
  const [rubric, setRubric] = useState<number[] | null>(null);
  const [feedback, setFeedback] = useState<Feedback>();
  const [confirm, setConfirm] = useState(false);
  const focus = useRef<HTMLDivElement>(null);
  const card = (s && data?.cards[s.id]) || blankCard();
  const pos = s ? cursor(s, card) : { index: 0, repair: false, done: false };
  const key = [
    s?.id,
    page,
    page === "guide" ? card.guide : pos.index,
    pos.repair,
    rubric !== null,
    !!feedback,
    confirm,
  ].join("-");
  const loaded = !!data;
  useEffect(() => {
    if (loaded) focus.current?.focus({ preventScroll: true });
  }, [key, loaded]);
  function go(p: Page) {
    setDraft(emptyDraft());
    setRubric(null);
    setFeedback(undefined);
    setConfirm(false);
    setPage(p);
  }
  function back() {
    if (!s) return onBack();
    if (confirm) return setConfirm(false);
    if (page === "brief") select(undefined);
    go(page === "check" ? returnPage : "brief");
  }
  let body: React.ReactNode, footer: React.ReactNode, progress: React.ReactNode;
  if (!data) body = <p role="status">Henter øvelser …</p>;
  else if (!s)
    body = (
      <Library
        data={data}
        open={(station) => {
          select(station);
          go("brief");
        }}
      />
    );
  else {
    const store = (next: RecordCard) => save(s.id, next);
    const practice = () => go(pos.done ? "summary" : "run");
    const again = () => {
      store({ ...card, results: [] });
      go("run");
    };
    const check = () => {
      from(page === "summary" ? "summary" : "brief");
      go("check");
    };
    const n = s.tasks.length;
    const bar = (label: string, i: number) => (
      <ProgressHeader label={label} current={i + 1} total={n} style={{ marginBottom: 14 }} />
    );
    if (page === "brief") {
      body = (
        <>
          <h2>{s.patient}</h2>
          <p>{s.goal}</p>
          <h3>Udstyr</h3>
          <p>{s.kit}</p>
          <div className="actions">
            <PrimaryButton
              label={
                pos.done ? "Se opsamling" : pos.index || pos.repair ? "Fortsæt øvelsen" : "Øv uden hjælp"
              }
              onPress={practice}
            />
            <SecondaryButton
              label={card.guide ? "Fortsæt gennemgang" : "Gå trin for trin"}
              onPress={() => go("guide")}
            />
            <button className="link" onClick={check}>
              Tjekliste til makker
            </button>
          </div>
          <p className="note">{s.limits}</p>
          <References s={s} />
        </>
      );
    } else if (page === "guide") {
      const t = s.tasks[card.guide],
        last = card.guide === n - 1;
      progress = bar("GENNEMGANG", card.guide);
      body = (
        <>
          <h2>{t.title}</h2>
          <p>{t.guide}</p>
          {t.visual && <Visual id={t.visual} guide />}
          <details>
            <summary>Prøv at forklare det</summary>
            <p>{t.scene}</p>
            <p>{t.prompt}</p>
            <p>{t.why}</p>
          </details>
        </>
      );
      footer = (
        <>
          {card.guide > 0 && (
            <SecondaryButton label="Forrige" onPress={() => store({ ...card, guide: card.guide - 1 })} />
          )}
          <PrimaryButton
            style={{ flex: 1 }}
            label={
              last
                ? pos.done
                  ? "Til stationen"
                  : pos.index || pos.repair
                    ? "Fortsæt øvelsen"
                    : "Øv uden hjælp"
                : "Næste trin"
            }
            onPress={() => {
              store({ ...card, guide: last ? 0 : card.guide + 1, guided: last || card.guided });
              if (last) go(pos.done ? "brief" : "run");
            }}
          />
        </>
      );
    } else if (page === "check") {
      body = (
        <>
          <h2>Vis det på dukken</h2>
          <p className="muted">Lad din makker krydse af, mens du viser og forklarer. Byt roller bagefter.</p>
          <Checks
            items={s.checklist}
            marked={card.checks}
            onChange={(checks) => store({ ...card, checks })}
          />
          <button
            className="link"
            disabled={!card.checks.length}
            onClick={() => store({ ...card, checks: [] })}
          >
            Ryd krydser
          </button>
          <p className="note">Brug øvelsesudstyr under vejledning. Krydserne er kun til jer.</p>
        </>
      );
      footer = (
        <PrimaryButton
          style={{ flex: 1 }}
          label={pos.done ? "Prøv igen" : "Til stationen"}
          onPress={pos.done ? again : back}
        />
      );
    } else if (page === "summary" || pos.done) {
      body = (
        <>
          <Review s={s} card={card} />
          <References s={s} />
        </>
      );
      footer = (
        <>
          <SecondaryButton label="Prøv igen" onPress={again} />
          <PrimaryButton style={{ flex: 1 }} label="Tjekliste" onPress={check} />
        </>
      );
    } else {
      const t = question(s, card);
      const spots = t.visual ? (visuals[t.visual].options ?? []) : [];
      progress = bar(pos.repair ? "NY SITUATION" : "ØVELSE", pos.index);
      const advance = () => {
        if (t.kind === "say") {
          if (!rubric) return;
          const next = record(s, card, {
            kind: "reflection",
            revisit: t.rubric.map((_, i) => i).filter((i) => !rubric.includes(i)),
          });
          store(next);
          go(cursor(s, next).done ? "summary" : "run");
        } else if (feedback) {
          const next = record(s, card, { kind: "decision", correct: feedback.correct });
          store(next);
          go(cursor(s, next).done ? "summary" : "run");
        }
      };
      if (confirm) {
        body = (
          <>
            <h2>Start øvelsen forfra?</h2>
            <p>Dine svar i dette forsøg bliver ryddet. Du beholder tjeklisten og gennemgangen.</p>
          </>
        );
        footer = (
          <>
            <SecondaryButton label="Fortryd" onPress={() => setConfirm(false)} />
            <PrimaryButton style={{ flex: 1 }} label="Start forfra" onPress={again} />
          </>
        );
      } else if (t.kind === "say" && rubric) {
        body = (
          <>
            <h2>Hvad fik du med?</h2>
            <p className="muted">Sæt kryds ved det, du nævnte. Brug gerne andre ord.</p>
            <Checks items={t.rubric} marked={rubric} onChange={setRubric} />
            <h3>Sådan kan det lyde</h3>
            <p>{t.example}</p>
            <p className="muted">{t.why}</p>
          </>
        );
        footer = (
          <PrimaryButton
            style={{ flex: 1 }}
            label={
              !rubric.length
                ? "Gem uden krydser"
                : pos.index === n - 1
                  ? "Se opsamling"
                  : "Gem egen vurdering"
            }
            onPress={advance}
          />
        );
      } else if (feedback) {
        body = (
          <div role="status" className={feedback.correct ? "feedback" : "feedback miss"}>
            <h2>{feedback.correct ? "Det passer her" : "Stop op et øjeblik"}</h2>
            {feedback.details.map((d) => (
              <p key={d}>{d}</p>
            ))}
            <p>{t.why}</p>
            {t.visual && <Visual id={t.visual} guide selected={t.kind === "spot" ? t.correct : undefined} />}
          </div>
        );
        footer = (
          <PrimaryButton
            style={{ flex: 1 }}
            label={
              !feedback.correct && t.recovery
                ? "Se hvad der sker"
                : pos.index === n - 1
                  ? "Se opsamling"
                  : "Videre"
            }
            onPress={advance}
          />
        );
      } else {
        body = (
          <>
            <p className="scene">{t.scene}</p>
            <h2>{t.prompt}</h2>
            {t.visual && (
              <Visual
                id={t.visual}
                selected={draft.picks[0]}
                tray={
                  t.kind === "tray" && t.visual === "pvk"
                    ? { items: t.options, picks: draft.picks }
                    : undefined
                }
                onPick={
                  t.kind === "spot"
                    ? (id) => setDraft({ ...draft, picks: [id] })
                    : t.kind === "tray" && t.visual === "pvk"
                      ? (id) => setDraft({ ...draft, picks: toggle(draft.picks, id) })
                      : undefined
                }
              />
            )}
            <TaskInput key={key} task={t} spots={spots} draft={draft} change={setDraft} />
            <details>
              <summary>Patient og udstyr</summary>
              <p>{s.patient}</p>
              <p>{s.kit}</p>
              {pos.index + Number(pos.repair) > 0 && (
                <button className="link" onClick={() => setConfirm(true)}>
                  Start forfra
                </button>
              )}
            </details>
          </>
        );
        footer = (
          <PrimaryButton
            style={{ flex: 1 }}
            label={t.kind === "say" ? "Vis eksempel og vurder selv" : "Tjek svar"}
            disabled={!ready(t, draft, spots)}
            onPress={() => (t.kind === "say" ? setRubric([]) : setFeedback(evaluate(t, draft, spots)))}
          />
        );
      }
    }
  }
  return (
    <Screen
      testID="skills"
      backgroundVariant="quiet"
      focusNavigation={!!s}
      keyboardAware
      scrollToTopKey={key}
      footerPlacement="bottom"
      footer={footer ? <div className="fmActions">{footer}</div> : undefined}
    >
      <style>{css}</style>
      <main
        lang="da"
        className={"fmSkills" + (s ? " focused" : "")}
        onKeyDown={(e) => {
          if (e.key === "Escape") back();
        }}
      >
        <ToolPageHeader
          compact
          title={s?.name ?? "Skillsstationer"}
          onBack={back}
          backLabel={!s ? "Hjem" : page === "brief" ? "Alle stationer" : "Tilbage"}
          action={<span className="draft">Udkast</span>}
        />
        {error && (
          <p role="alert">
            Fremgangen kan ikke gemmes. Tjek andre åbne faner. Du kan fortsætte her, indtil du forlader
            stationerne.
          </p>
        )}
        <div tabIndex={-1} ref={focus} className="stage" role="group" aria-label={s?.name ?? "Vælg station"}>
          {progress}
          {body}
        </div>
      </main>
    </Screen>
  );
}
