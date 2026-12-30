import React, { useState } from "react";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../constants/theme";
import type { ExamStation as Station } from "./model";
import { stations } from "./catalogue";
import { criteria, repeatMissed, type Draw, type Progress, type OralRun } from "./engine";
import { visuals } from "./visuals";
import { Checks } from "./Tasks.web";
import { Visual } from "./Visual.web";

export const byNo = (no: number) => stations.find((s) => s.no === no)!;
const modes = { theory: "Teori", quiz: "Opgaver", oral: "Svar højt", kit: "Praktik" };
export function Library({
  data,
  open,
  draw,
}: {
  data: Progress;
  open: (s: Station) => void;
  draw: () => void;
}) {
  const [query, setQuery] = useState("");
  const match = query.trim().toLocaleLowerCase("da");
  const list = stations.filter(
    (s) =>
      !match ||
      String(s.no) === match ||
      [s.name, ...(s.no === 9 ? ["pacing capture"] : []), ...s.oral.map((o) => o[0] + " " + o[1])].join(" ").toLocaleLowerCase("da").includes(match),
  );
  const last = data.last && data.cards[data.last] ? byNo(data.last) : undefined;
  const d = data.draw;
  const finished = d && d.run.revisit.length === d.run.prompts.length;
  return (
    <>
      <p className="note">Udkast til faglig gennemgang. Øv praktikken med en vejleder. Egenvurdering og rigtige svar giver ingen klinisk godkendelse.</p>
      <button className="draw" onClick={draw}>
        <svg aria-hidden width="62" height="62" viewBox="0 0 70 70" fill="none">
          {[-25, -9, 8, 24].map((deg, i) => (
            <g key={deg} transform={"rotate(" + deg + " 35 58)"}>
              <rect
                x="17"
                y="8"
                width="36"
                height="48"
                rx="6"
                fill={i === 3 ? "#8af5df" : "#13434b"}
                stroke="#7ee8d7"
                strokeWidth="2"
              />
              {i === 3 && (
                <path
                  d="M22 33h6l4-9 5 17 4-11 3 3h4"
                  stroke="#03414a"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          ))}
        </svg>
        <span>
          <b>
            {!d
              ? "Træk 4 stationer"
              : finished
                ? "Se din runde"
                : d.started
                  ? "Fortsæt din runde"
                  : "Dine 4 stationer"}
          </b>
          <small>
            {!d
              ? "Øv dig mundtligt til svendeprøven."
              : finished
                ? "Se, hvad du vil øve, eller træk igen."
                : d.started
                  ? d.run.revisit.length + " af " + d.run.prompts.length + " besvaret"
                  : "Vælg længde og begynd."}
          </small>
        </span>
        <Feather name="arrow-right" size={22} color={C.accent.focus} />
      </button>
      {last && (
        <button className="resume" onClick={() => open(last)}>
          Fortsæt · {last.name} <span aria-hidden>›</span>
        </button>
      )}
      <div className="indexLine">
        <h2>Vælg en station</h2>
        <label className="finder">
          <Feather name="search" color={C.text.secondary} size={16} />
          <input
            aria-label="Søg i stationer og spørgsmål"
            placeholder="Søg"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      {!list.length && <p role="status">Ingen stationer matcher. Prøv et andet ord.</p>}
      <div className="stationList">
        {list.map((s) => {
          const c = data.cards[s.no];
          const complete = c && c.rounds > 0;
          return (
            <button key={s.no} data-station={s.no} className="station" onClick={() => open(s)}>
              <span className={"ordinal" + (complete ? " complete" : "")}>
                {String(s.no).padStart(2, "0")}
              </span>
              <span>
                {s.name}
                <small>
                  {complete
                    ? "✓ Opgaver gennemført"
                    : c
                      ? modes[c.mode] + " · " + c.read.length + " af " + s.oral.length + " læst"
                      : s.oral.length + " spørgsmål" + (s.checklist?.length ? " · Praktik" : "")}
                </small>
              </span>
              <span aria-hidden>›</span>
            </button>
          );
        })}
      </div>
      <p className="note">
        Øvelser til svendeprøven. Spørgsmålene er skrevet til FlashMedic. Antal og rækkefølge er til træning.
        Fremgang gemmes kun i denne browser.
      </p>
    </>
  );
}

export function References({ s, refs, image }: { s: Station; refs?: number[]; image?: string }) {
  const ids = image
    ? [image]
    : refs
      ? []
      : [
          ...new Set(
            [...s.tasks.map((t) => t.visual), ...s.oral.map((o) => o[5])].filter((x): x is string => !!x),
          ),
        ];
  return (
    <details>
      <summary>{refs ? "Kilder til svaret" : "Kilder og illustrationer"}</summary>
      <p>{s.limits}</p>
      <ul>
        {(refs ?? s.sources.map((_, i) => i + 1)).map((n) => {
          const [label, url] = s.sources[n - 1];
          return (
            <li key={n}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            </li>
          );
        })}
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
export function DrawOverview({
  draw,
  length,
  reset,
}: {
  draw: Draw;
  length: (all: boolean) => void;
  reset: () => void;
}) {
  return (
    <>
      <h2>Du har trukket</h2>
      <ol className="tickets">
        {draw.numbers.map((no, i) => (
          <li key={no}>
            <span className="ordinal">{i + 1}</span>
            {byNo(no).name}
          </li>
        ))}
      </ol>
      <h3>Hvor mange spørgsmål vil du have?</h3>
      <div className="segments" role="group" aria-label="Antal spørgsmål pr. station">
        <button aria-pressed={!draw.all} onClick={() => length(false)}>
          3 pr. station
        </button>
        <button aria-pressed={draw.all} onClick={() => length(true)}>
          Alle spørgsmål
        </button>
      </div>
      <p className="muted">
        Svar højt, før du ser eksemplet. Nogle stationer slutter med en praktisk opgave. Du kan gemme den til
        senere.
      </p>
      <button className="link" onClick={reset}>
        Træk om
      </button>
    </>
  );
}
export function OralQuestion({
  s,
  index,
  marked,
  change,
}: {
  s: Station;
  index: number;
  marked: number[] | null;
  change: (v: number[]) => void;
}) {
  const o = s.oral[index],
    kit = index < 0;
  return marked === null ? (
    <>
      <p className="eyebrow">{kit ? "Vis og forklar" : "Svar højt"}</p>
      <h2 className="spoken">{kit ? s.intro : o[1]}</h2>
      {kit ? (
        <>
          <h3>Øvelsesudstyr</h3>
          <p>{s.kit}</p>
          <p className="muted">
            Vis det for en makker under vejledning. Er du alene, kan du fortælle, hvad du vil gøre, og gemme
            øvelsen til senere.
          </p>
        </>
      ) : (
        <p className="muted">Brug dine egne ord. Du kan også lade en makker stille spørgsmålet.</p>
      )}
    </>
  ) : (
    <>
      <h2>{kit ? "Hvad fik du vist?" : "Hvad fik du med?"}</h2>
      {!kit && <p className="muted">{o[1]}</p>}
      <Checks items={criteria(s, index)} marked={marked} onChange={change} />
      <p className="note">De punkter, du ikke krydser af, kan du øve igen.</p>
      {kit ? (
        <p>{s.limits}</p>
      ) : (
        <>
          <h3>Et svar kan lyde sådan</h3>
          <p>{o[2]}</p>
          {o[5] && <Visual id={o[5]} guide />}
          <References s={s} refs={o[4]} image={o[5]} />
        </>
      )}
    </>
  );
}
export function OralSummary({ run }: { run: OralRun }) {
  const left = repeatMissed(run).prompts.length;
  const numbers = [...new Set(run.prompts.map((p) => p.no))];
  return (
    <>
      <h2>{left ? "Det vil du øve igen" : "Du kom hele vejen rundt"}</h2>
      <p>
        {left
          ? left + " af " + run.prompts.length + " opgaver har punkter, du gerne vil gentage."
          : "Du har selv markeret alle punkter."}
      </p>
      {numbers.map((no) => {
        const s = byNo(no);
        const list = run.prompts.flatMap((p, i) =>
          p.no === no && run.revisit[i].length
            ? [
                <div key={p.index} className="review">
                  <strong>{p.index === -1 ? "Praktik" : s.oral[p.index][0]}</strong>
                  <ul>
                    {run.revisit[i].map((j) => (
                      <li key={j}>{criteria(s, p.index)[j]}</li>
                    ))}
                  </ul>
                </div>,
              ]
            : [],
        );
        return (
          <div key={no}>
            <h3>{s.name}</h3>
            {list.length ? list : <p className="muted">Alle punkter markeret.</p>}
          </div>
        );
      })}
      <p className="note">
        Det her er din egen vurdering. En vejleder skal se dig udføre de praktiske færdigheder.
      </p>
    </>
  );
}
