import type { LessonCue, LessonTimeline } from "./batchTimeline";
type Point = readonly [from: number, to: number, text: string];
// Short takeaways aligned to complete phrases on the decoded, published audio.
// Do not display these for a replacement recording without reviewing its timing.
const tracks: Record<string, { sha256: string; points: readonly Point[] }> = {
  "blood-flow": {
    sha256: "15df71abe12877b5650c9081f05808a4ec5ae5bfe1fb5d413ad9d3deda6f5952",
    points: [[11.41, 15.05, "Blodet fra vævene samles i venerne."], [45.42, 47.72, "Lungevenerne fører blodet til venstre forkammer."]],
  },
  "body-directions": {
    sha256: "9d14d4d7c6b2ab399aaf43565b180eb4165cc922f42dd15ab530579c5e56ac9d",
    points: [[28.11, 31.07, "Retningsord ændrer sig ikke, når patienten lægger sig."], [56.36, 58.56, "Superficielt = nærmere overfladen."], [71.35, 74.81, "Beskriv sted, side og retning."]],
  },
  "resp-airway-structure": {
    sha256: "7dfab6c7f62817a462758a08bb154c623bc17c7f9c9d97b1321b637e12e5ebab",
    points: [[11.29, 14.85, "Næse eller mund → svælg."], [84.75, 88.47, "En tynd væskefilm mindsker friktionen."]],
  },
  "blood-anaemia": {
    sha256: "19a5e95b37250eaa135178600dca0c9bb4455ad764ac8a058d7b40068e265775",
    points: [[46.16, 50.1, "Akut blødning: tab af plasma og røde blodceller."], [61.38, 66.02, "Et tidligt normalt Hb kan skjule stort blodtab."]],
  },
};

export function reviewedPointAt(topicId: string, timeline: LessonTimeline, cue: LessonCue, time: number) {
  const track = Object.prototype.hasOwnProperty.call(tracks, topicId) ? tracks[topicId] : undefined;
  if (track?.sha256 !== timeline.sha256) return "";
  return track.points.find(([from, to]) => from >= cue.start && time >= from && time < to)?.[2] ?? "";
}
