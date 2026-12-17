import React, { useState } from "react";
import type { Option, Task } from "./model";
import type { Draft } from "./engine";

export function toggle<T>(values: T[], item: T) {
  return values.includes(item) ? values.filter((x) => x !== item) : [...values, item];
}
function shuffled(options: Option[]) {
  const out = [...options];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

type InputProps = { task: Task; spots: Option[]; draft: Draft; change: (a: Draft) => void };
export function TaskInput({ task, spots, draft, change }: InputProps) {
  // Remount for each new checkpoint, never on a resize or selection.
  const [choices] = useState(() =>
    task.kind === "match" ? shuffled(task.targets) : "options" in task ? shuffled(task.options) : spots,
  );
  switch (task.kind) {
    case "say":
      return (
        <p className="muted">
          Svar højt med dine egne ord. Der optages ingen lyd. Bagefter sammenligner du selv.
        </p>
      );
    case "measure":
      return (
        <label className="field">
          Dit svar i {task.unit}
          <input
            inputMode="decimal"
            autoComplete="off"
            maxLength={14}
            placeholder="Tal"
            value={draft.number}
            onChange={(e) => change({ ...draft, number: e.target.value })}
          />
          {draft.number && !/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(draft.number.trim()) && (
            <small role="alert">Skriv kun tal. Du kan bruge komma eller punktum.</small>
          )}
        </label>
      );
    case "match":
      return (
        <div className="matches">
          {task.options.map(([id, text]) => (
            <label key={id}>
              {text}
              <span className="matchValue">
                <select
                  aria-label={text}
                  value={draft.matches[id] ?? ""}
                  onChange={(e) => change({ ...draft, matches: { ...draft.matches, [id]: e.target.value } })}
                >
                  <option value="">Vælg …</option>
                  {choices.map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <span aria-hidden className="selection">
                  {choices.find(([k]) => k === draft.matches[id])?.[1] ?? "Vælg …"}
                </span>
              </span>
            </label>
          ))}
        </div>
      );
    default: {
      const order = task.kind === "order",
        many = order || task.kind === "tray";
      const instructions = order
        ? "Tryk i rækkefølge. Tryk igen for at fjerne et trin."
        : task.visual === "pvk"
          ? "Tryk på udstyret eller vælg i listen. Tryk igen for at fjerne."
          : many
            ? "Vælg alle relevante."
            : task.kind === "spot"
              ? "Tryk på figuren eller vælg nedenfor."
              : "Vælg ét svar.";
      return (
        <div>
          <p className="muted">{instructions}</p>
          <div className="choices" role="group" aria-label={instructions}>
            {choices.map(([id, text]) => {
              const index = draft.picks.indexOf(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={index >= 0}
                  data-pick={id}
                  onClick={() => change({ ...draft, picks: many ? toggle(draft.picks, id) : [id] })}
                >
                  <span className={many ? "box" : "box round"} aria-hidden>
                    {index < 0 ? "" : order ? index + 1 : "✓"}
                  </span>
                  <span>
                    {order && index >= 0 && <span className="sr">Trin {index + 1}. </span>}
                    {text}
                  </span>
                </button>
              );
            })}
          </div>
          {order && (
            <div className="sr" role="status">
              {draft.picks.map((id, i) => i + 1 + ". " + choices.find(([key]) => key === id)?.[1]).join(", ")}
            </div>
          )}
        </div>
      );
    }
  }
}

export function Checks({
  items,
  marked,
  onChange,
}: {
  items: string[];
  marked: number[];
  onChange: (v: number[]) => void;
}) {
  return (
    <div className="choices">
      {items.map((item, i) => (
        <label key={item}>
          <input type="checkbox" checked={marked.includes(i)} onChange={() => onChange(toggle(marked, i))} />
          {item}
        </label>
      ))}
    </div>
  );
}
