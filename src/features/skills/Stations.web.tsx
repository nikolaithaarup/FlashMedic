import React, { useEffect, useRef, useState } from "react";
import { PrimaryButton, ProgressHeader, Screen, SecondaryButton, ToolPageHeader } from "../../ui/primitives";
import type { SkillsProps } from "./entry";
import type { ExamStation as Station } from "./model";
import { stations } from "./catalogue";
import {
  assess,
  blankCard,
  cursor,
  drawFour,
  emptyDraft,
  evaluate,
  question,
  ready,
  record,
  repeatMissed,
  shuffle,
  solo,
  type Feedback,
  type Mode,
  type OralRun,
  type RecordCard,
} from "./engine";
import { usePractice } from "./usePractice";
import { visuals } from "./visuals";
import { Visual } from "./Visual.web";
import { Checks, TaskInput, toggle } from "./Tasks.web";
import { byNo, DrawOverview, Library, OralQuestion, OralSummary, References } from "./Exam.web";
import { css } from "./styles";
import { useExerciseExit, useUnloadWarning } from "../../ui/useExerciseExit";
import { PacingRehearsal } from "./PacingRehearsal.web";

const nato =
  "Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu".split(
    " ",
  );
function Radio() {
  const [words, setWords] = useState(() => shuffle(nato).slice(0, 4));
  const [show, reveal] = useState(false);
  return (
    <section className="radio">
      <b>Stav koden over radioen</b>
      <p aria-live="polite" className="code">
        {words.map((w) => w[0]).join(" ")}
      </p>
      {show && <p role="status">{words.join(" · ")}</p>}
      <button
        className="link"
        onClick={() => {
          if (show) setWords(shuffle(nato).slice(0, 4));
          reveal(!show);
        }}
      >
        {show ? "Ny kode" : "Vis kodeord"}
      </button>
      <details>
        <summary>Hele alfabetet</summary>
        <div className="alphabet">
          {nato.map((w) => (
            <span key={w}>
              <b>{w[0]}</b> {w}
            </span>
          ))}
        </div>
      </details>
    </section>
  );
}

function QuizSummary({ s, card }: { s: Station; card: RecordCard }) {
  const missed = card.results.flatMap((r, i) =>
    r.kind === "decision" && !r.correct ? [{ t: s.tasks[i], repair: r.recovery }] : [],
  );
  return (
    <>
      <h2>
        {s.tasks.length - missed.length} af {s.tasks.length} rigtige i første forsøg
      </h2>
      {missed.length === 0 ? (
        <p>Prøv nu at forklare stoffet uden svarmuligheder.</p>
      ) : (
        <h3>Det skal du især huske</h3>
      )}
      {missed.map(({ t, repair }) => (
        <div key={t.title} className="review">
          <strong>{t.title}</strong>
          <p>{t.why}</p>
          {repair !== undefined && (
            <small>{repair ? "Du rettede op i næste situation." : t.recovery?.why}</small>
          )}
        </div>
      ))}
      <References s={s} />
    </>
  );
}

const bar = (label: string, i: number, n: number) => (
  <ProgressHeader label={label} current={i + 1} total={n} style={{ marginBottom: 15 }} />
);
const primary = (label: string, onPress: () => void, disabled = false) => (
  <PrimaryButton style={{ flex: 1 }} label={label} onPress={onPress} disabled={disabled} />
);
const secondary = (label: string, onPress: () => void) => <SecondaryButton label={label} onPress={onPress} />;

export function Stations({ owner, onBack }: SkillsProps) {
  const { data, error, saving, save, saveDraw } = usePractice(owner);
  useUnloadWarning(saving || error);
  const [view, setView] = useState<"index" | "round" | number>("index");
  const [draft, setDraft] = useState(emptyDraft);
  const [marked, setMarked] = useState<number[] | null>(null);
  const [feedback, setFeedback] = useState<Feedback>();
  const [confirm, setConfirm] = useState(false);
  const focus = useRef<HTMLDivElement>(null);
  const s = typeof view === "number" ? byNo(view) : undefined;
  const card = (s && data?.cards[s.no]) || blankCard();
  const draw = view === "round" ? data?.draw : undefined;
  const mode = card.mode;
  const pos = s ? cursor(s, card) : null;
  const run = draw?.run ?? (s && mode === "oral" ? card.oral : undefined);
  const key = [
    view,
    mode,
    card.guide,
    pos?.index,
    pos?.repair,
    !!feedback,
    draw?.started,
    run?.revisit.length,
    marked !== null,
    confirm,
  ].join("-");
  const unsaved = Boolean(feedback || marked?.length || draft.picks.length ||
    draft.number || Object.keys(draft.matches).length);
  const requestExit = useExerciseExit(unsaved);
  const loaded = !!data;
  useEffect(() => {
    if (loaded) focus.current?.focus({ preventScroll: true });
  }, [key, loaded]);
  function reset() {
    setDraft(emptyDraft());
    setMarked(null);
    setFeedback(undefined);
    setConfirm(false);
  }
  function home() {
    reset();
    setView("index");
  }
  function back() {
    if (confirm) setConfirm(false);
    else if (view === "index") onBack();
    else requestExit(home);
  }
  function patch(p: Partial<RecordCard>) {
    if (s) save(s.no, { ...card, ...p });
  }
  function tab(next: Mode) {
    if (!s || next === mode) return;
    requestExit(() => {
      reset();
      patch({ mode: next, ...(next === "oral" && !card.oral.prompts.length ? { oral: solo(s) } : {}) });
    });
  }
  function newRound() {
    reset();
    saveDraw(drawFour(stations));
    setView("round");
  }
  let body: React.ReactNode, footer: React.ReactNode, tabs: React.ReactNode, progress: React.ReactNode;
  let title = s?.name ?? (draw ? "Din runde" : "Skillsstationer");
  if (s)
    tabs = (
      <div className="segments" role="group" aria-label="Vælg træning">
        {(["theory", "quiz", "oral", "kit"] as Mode[]).map((id, i) =>
          id === "kit" && !s.checklist?.length ? null : (
            <button key={id} aria-pressed={mode === id} onClick={() => tab(id)}>
              {["Teori", "Opgaver", "Svar højt", "Praktik"][i]}
            </button>
          ),
        )}
      </div>
    );
  if (!data) body = <p role="status">Henter stationer …</p>;
  else if (view === "index") {
    body = (
      <Library
        data={data}
        open={(station) => {
          reset();
          setView(station.no);
        }}
        draw={() => (data.draw ? setView("round") : newRound())}
      />
    );
  } else if (confirm) {
    body = (
      <>
        <h2>{draw ? "Træk fire nye stationer?" : "Start forfra?"}</h2>
        <p>
          {draw
            ? "Du erstatter den nuværende runde. Øvelser på de enkelte stationer bliver gemt."
            : "Det erstatter dine svar i denne øvelse. Du beholder din øvrige fremgang."}
        </p>
      </>
    );
    footer = (
      <>
        {secondary("Fortryd", () => setConfirm(false))}
        {primary(draw ? "Træk igen" : "Start forfra", () => {
          if (draw) return newRound();
          if (!s) return;
          reset();
          patch(mode === "oral" ? { oral: solo(s) } : { results: [] });
        })}
      </>
    );
  } else if (draw && !draw.started) {
    body = (
      <DrawOverview
        draw={draw}
        reset={newRound}
        length={(all) => {
          if (draw.all !== all) saveDraw(drawFour(stations, all, draw.numbers));
        }}
      />
    );
    footer = primary("Start runden", () => saveDraw({ ...draw, started: true }));
  } else if (run) {
    const i = run.revisit.length;
    const item = run.prompts[i];
    const setRun = (updated: OralRun, retry = false) => {
      reset();
      if (draw) saveDraw({ ...draw, run: updated, retry: retry || draw.retry });
      else patch({ oral: updated });
    };
    if (!item) {
      title = draw ? "Din opsamling" : title;
      body = (
        <>
          <OralSummary run={run} />
          {draw && (
            <button className="link" onClick={home}>
              Til alle stationer
            </button>
          )}
        </>
      );
      const repeat = repeatMissed(run);
      footer = (
        <>
          {repeat.prompts.length > 0 && secondary("Øv igen", () => setRun(repeat, true))}
          {primary(draw ? "Træk 4 nye" : "Alle spørgsmål", () => (draw ? newRound() : setRun(solo(s!))))}
        </>
      );
    } else {
      const current = byNo(item.no);
      if (draw) title = current.name;
      const label = draw
        ? draw.retry
          ? "GENTAGELSE"
          : "STATION " + (draw.numbers.indexOf(item.no) + 1) + " AF 4"
        : "MUNDTLIGT";
      progress = bar(label, i, run.prompts.length);
      const advance = (checked: number[]) => setRun(assess(run, current, checked));
      body = (
        <>
          <OralQuestion s={current} index={item.index} marked={marked} change={setMarked} />
          {item.index < 0 && marked === null && (
            <button className="link" onClick={() => advance([])}>
              Gem til praktik
            </button>
          )}
          {marked === null && (
            <button className="link subtle" onClick={() => setConfirm(true)}>
              {draw ? "Træk om" : "Start forfra"}
            </button>
          )}
        </>
      );
      const next = run.prompts[i + 1];
      footer =
        marked === null
          ? primary(item.index < 0 ? "Vis tjekliste" : "Vis svar", () => setMarked([]))
          : primary(
              !next
                ? "Se opsamling"
                : next.no !== item.no
                  ? "Næste station"
                  : !marked.length
                    ? "Gem til gentagelse"
                    : next.index < 0
                      ? "Til praktik"
                      : "Næste spørgsmål",
              () => advance(marked),
            );
    }
  } else if (s && pos) {
    if (mode === "theory") {
      const i = card.guide,
        n = s.oral.length,
        last = i === n - 1;
      const [, prompt, answer, , refs, image] = s.oral[i];
      const go = (j: number) => {
        const read = Array.from(new Set([...card.read, i]));
        patch({ read, guide: j === n ? 0 : j, guided: read.length === n, mode: j === n ? "quiz" : "theory" });
      };
      progress = bar("TEORI", i, n);
      body = (
        <>
          <h2>{prompt}</h2>
          {image && !(image === "locomotor-bone" || image === "gi-digestive") && <Visual id={image} guide />}
          <p className="lesson">{answer}</p>
          {s.no === 6 && i === 9 && <Radio />}
          {(image === "locomotor-bone" || image === "gi-digestive") && <Visual id={image} guide />}
          <details className="jump">
            <summary>Gå til et spørgsmål</summary>
            {s.oral.map(([heading], j) => (
              <button
                key={j}
                className="jumpTo"
                aria-current={j === i ? "step" : undefined}
                onClick={() => go(j)}
              >
                {j + 1}. {heading} {card.read.includes(j) ? "✓" : ""}
              </button>
            ))}
          </details>
          <References s={s} refs={refs} image={image} />
        </>
      );
      footer = (
        <>
          {i > 0 && secondary("Forrige", () => go(i - 1))}
          {primary(last ? "Til opgaver" : "Næste", () => go(i + 1))}
        </>
      );
    } else if (mode === "kit") {
      body = (
        <>
          <h2>Øv med en makker</h2>
          <p>{s.intro}</p>
          <h3>Øvelsesudstyr</h3>
          <p>{s.kit}</p>
          {s.no === 9 && <PacingRehearsal />}
          <p className="muted">Lad din makker krydse af, mens du viser og forklarer. Byt roller bagefter.</p>
          <Checks items={s.checklist!} marked={card.checks} onChange={(checks) => patch({ checks })} />
          <button className="link" disabled={!card.checks.length} onClick={() => patch({ checks: [] })}>
            Ryd krydser
          </button>
          <p className="note">{s.limits}</p>
          <References s={s} />
        </>
      );
      footer = primary("Til alle stationer", home);
    } else if (pos.done) {
      body = <QuizSummary s={s} card={card} />;
      footer = (
        <>
          {secondary("Prøv igen", () => {
            reset();
            patch({ results: [] });
          })}
          {primary("Øv mundtligt", () => tab("oral"))}
        </>
      );
    } else {
      const t = question(s, card),
        spots = t.visual ? (visuals[t.visual].options ?? []) : [];
      progress = bar(pos.repair ? "NY SITUATION" : "OPGAVER", pos.index, s.tasks.length);
      if (feedback) {
        body = (
          <div role="status" className={feedback.correct ? "feedback" : "feedback miss"}>
            <h2>{feedback.correct ? "Rigtigt" : "Tænk på det her"}</h2>
            {feedback.details.map((d, i) => (
              <p key={i}>{d}</p>
            ))}
            <p>{t.why}</p>
            {t.visual && <Visual id={t.visual} guide selected={t.kind === "spot" ? t.correct : undefined} />}
            <References s={s} />
          </div>
        );
        footer = primary(
          !feedback.correct && t.recovery
            ? "Ny situation"
            : pos.index === s.tasks.length - 1
              ? "Se opsamling"
              : "Videre",
          () => {
            save(s.no, record(s, card, { kind: "decision", correct: feedback.correct }));
            reset();
          },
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
              <summary>Få et tip</summary>
              <p>{t.guide}</p>
            </details>
            {!!(pos.index || pos.repair) && (
              <button className="link subtle" onClick={() => setConfirm(true)}>
                Start forfra
              </button>
            )}
          </>
        );
        footer = primary("Tjek svar", () => setFeedback(evaluate(t, draft, spots)), !ready(t, draft, spots));
      }
    }
  }
  return (
    <Screen
      testID="skills"
      backgroundVariant="quiet"
      focusNavigation={view !== "index"}
      keyboardAware
      scrollToTopKey={key}
      footerPlacement="bottom"
      footer={
        footer ? (
          <div
            className="fmActions"
            lang="da"
            onKeyDown={(e) => {
              if (e.key === "Escape") back();
            }}
          >
            {footer}
          </div>
        ) : undefined
      }
    >
      <style>{css}</style>
      <main
        lang="da"
        aria-busy={saving}
        data-save={error ? "error" : !loaded || saving ? "pending" : "saved"}
        className={"fmSkills" + (view !== "index" ? " focused" : "")}
        onKeyDown={(e) => {
          if (e.key === "Escape") back();
        }}
      >
        <ToolPageHeader
          compact
          title={title}
          onBack={back}
          backLabel={view === "index" ? "Hjem" : confirm ? "Fortryd" : "Alle stationer"}
          action={view === "index" ? <span className="draft">Udkast</span> : undefined}
        />
        {error && (
          <p role="alert">
            Fremgangen kan ikke gemmes. Tjek andre åbne faner. Du kan fortsætte her, indtil du forlader
            stationerne.
          </p>
        )}
        {tabs}
        <div ref={focus} tabIndex={-1} className="stage" role="group" aria-label={title}>
          {progress}
          <div key={key} className="exercise">
            {body}
          </div>
        </div>
      </main>
    </Screen>
  );
}
