import { modules, pendingTheory, type Cue, type Manuscript } from "./catalogue";
import { reviewedRecordingQueue } from "./recordingPolish";

// Freeze the requested scope by ID. A new lesson must never silently become
// part of the original estimate. Neither EKG nor retakes enter this queue.
export const originalQueueIds = new Set([
  "pharm-adrenergic", "pharm-cardiac-effects", "pharm-beta-blockers", "pharm-ace-arb",
  "pharm-calcium-blockers", "pharm-fentanyl-naloxone", "pharm-ketorolac-paracetamol",
  "pharm-benzodiazepines", "pharm-ondansetron", "pharm-adrenaline", "pharm-inhalers",
  "pharm-methylprednisolone", "pharm-platelet-therapy", "pharm-nitrates",
  "pharm-glucose-glucagon", "pharm-thiamin",
  "gas-sample", "gas-method", "gas-patterns", "gas-compensation", "gas-context", "gas-crp", "gas-cases",
  "drug-units", "drug-strength", "drug-percentage", "drug-dose", "drug-syringe", "drug-dilution",
  "drug-infusion", "drug-time", "drug-drops", "drug-oxygen", "drug-mixed", "drug-errors", "drug-parkland",
]);
export const recordingQueue = reviewedRecordingQueue([...pendingTheory, ...modules]);
export const clipText = (cue: Cue) => cue.parts.map(part => part.text).join("\n\n").trim();
export const characters = (cue: Cue) => [...clipText(cue)].length;
export const segmentId = (lesson: Manuscript, cue: Cue) => lesson.id + "/" + cue.stepId;

function stats(lessons: Manuscript[]) {
  const cues = lessons.flatMap(l => [...l.steps, ...l.assessment]);
  const count = cues.reduce((sum, cue) => sum + characters(cue), 0);
  return [lessons.length, cues.length, count, String(count / 2).replace(".", ",")].join(" | ");
}

export function queueReport() {
  const original = recordingQueue.filter(l => originalQueueIds.has(l.id));
  const added = recordingQueue.filter(l => !originalQueueIds.has(l.id));
  const lines = [
    "# Indtalingskø til faglig gennemgang", "",
    "Tegn tælles i den danske taletekst efter udtaleregler, inklusive mellemrum, tegnsætning og to linjeskift mellem afsnit i samme klip. Overskrifter i læseudgaven, metadata og afsluttende linjeskift i tekstfiler tæller ikke med. Kun indtalte afsnit og separate opgaveoplæg tæller med; overflødige trintitler er fjernet.",
    "",
    "Overslaget bruger [ét kreditpoint pr. tegn](https://elevenlabs.io/docs/overview/intro/) og et særskilt scenarie med 50 % MCP-rabat. Bekræft rabat, stemme og model før bestilling. Der er ikke afrundet pr. klip. Ingen omtagninger, EKG-gennemgange eller eksisterende optagelser er med.",
    "",
    "| Omfang | Lektioner | Klip | Tegn / standard | Ved 50 % |",
    "| --- | ---: | ---: | ---: | ---: |",
    ...([["pharmacology", "Farmakologi"], ["vgas", "VGAS og CRP"], ["regning", "Lægemiddelregning"]]
      .map(([category, label]) => "| " + label + " | " + stats(original.filter(l => l.category === category)) + " |")),
    "| Oprindelig kø med revideret tekst | " + stats(original) + " |",
    "| Nye lektioner | " + stats(added) + " |",
    "| Samlet | " + stats(recordingQueue) + " |",
  ];
  for (const [title, list] of [["Oprindelig kø", original], ["Nye lektioner", added]] as const) {
    lines.push("", "## " + title, "", "| Lektion | ID | Klip | Tegn |", "| --- | --- | ---: | ---: |");
    for (const lesson of list) {
      const cues = [...lesson.steps, ...lesson.assessment];
      lines.push("| " + lesson.title + " | `" + lesson.id + "` | " + cues.length + " | "
        + cues.reduce((sum, cue) => sum + characters(cue), 0) + " |");
    }
  }
  return lines.join("\n") + "\n";
}
