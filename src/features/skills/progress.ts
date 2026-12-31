import { stations } from "./catalogue";
import { decode, progressKey, type Progress, type OralRun } from "./engine";

// Loaded through the review entry only. Production has no station catalogue and
// cannot validate these positional codes. Never use a guest key for an account.
export const skillsProgress = {
  key(owner: string, guest: boolean) {
    return progressKey((guest ? "guest:" : "account:") + owner);
  },
  parse(raw: string | null) {
    return decode(raw, stations);
  },
  merge(local: Progress, incoming: Progress): Progress {
    const cards = { ...incoming.cards, ...local.cards };
    for (const { no } of stations) {
      const current = local.cards[no], other = incoming.cards[no];
      if (!current || !other) continue;
      // Preserve current exercise, answer order and checklists. Joining
      // indices from different attempts could manufacture a perfect score.
      const read = Array.from(new Set([...current.read, ...other.read]));
      cards[no] = {
        ...current, read,
        rounds: Math.max(current.rounds, other.rounds),
        guided: current.guided || other.guided,
      };
    }
    return { cards, draw: local.draw ?? incoming.draw, last: local.last ?? incoming.last };
  },
  summary(raw: string | null) {
    const { cards, draw } = decode(raw, stations);
    const summary = { completed: 0, total: stations.length, answered: 0, correct: 0 };
    // revisit has one entry for every prompt answered, including empty lists
    // for complete recall. Count each missed oral prompt once across both modes.
    const missed = new Map<number, Set<number>>();
    function collect(run: OralRun, retry = false) {
      run.prompts.forEach(({ no, index }, i) => {
        if (index < 0 || !(run.revisit[i]?.length ?? retry)) return;
        const indices = missed.get(no) ?? new Set<number>();
        indices.add(index);
        missed.set(no, indices);
      });
    }
    if (draw) collect(draw.run, draw.retry);
    for (const card of Object.values(cards)) {
      if (card.rounds) summary.completed++;
      collect(card.oral);
      for (const r of card.results) {
        if (r.kind !== "decision") continue;
        summary.answered++;
        if (r.correct) summary.correct++;
      }
    }
    return {
      ...summary, revisitStations: Array.from(missed.keys()),
      reflections: Array.from(missed.values()).reduce((sum, indices) => sum + indices.size, 0),
    };
  },
};
