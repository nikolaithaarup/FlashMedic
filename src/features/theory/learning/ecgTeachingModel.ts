import { createTimeline, ecgAmplitude, getRhythm } from "../../ekgTraining/game/rhythmModel";

export type EcgComponent = "p" | "qrs" | "t";
export type TeachingRegion = {
  id: EcgComponent;
  label: string;
  start: number;
  end: number;
  peak: number;
  explanation: string;
};

/**
 * One static excerpt of the existing synthetic sinus model. The coloured windows
 * highlight components for teaching; their edges are not diagnostic onset/offset
 * measurements. P centres on pTimes; R and T use the model's normal-beat offsets.
 */
export function createTeachingTrace() {
  const rhythm = getRhythm("sinus");
  const trace = createTimeline(rhythm, 41, -2, 4);
  const beat = trace.beats.find(item => item.time >= 0.5);
  if (!beat || beat.kind !== "normal" || beat.pr === undefined) throw new Error("Sinus teaching beat is missing");
  const p = trace.pTimes.find(item => Math.abs(item.time - (beat.time - beat.pr!)) < 1e-8);
  if (!p) throw new Error("Sinus teaching P-wave is missing");
  const from = beat.time - 0.33;
  const to = beat.time + 0.45;
  const regions: readonly TeachingRegion[] = [
    { id: "p", label: "P", start: p.time - 0.075, end: p.time + 0.075, peak: p.time,
      explanation: "Atriernes depolarisering: elektrisk aktivering før deres kontraktion." },
    { id: "qrs", label: "QRS", start: beat.time - 0.05, end: beat.time + 0.065, peak: beat.time,
      explanation: "Ventriklernes depolarisering. Kurven måler ikke slagvolumen eller blodflow." },
    { id: "t", label: "T", start: beat.time + 0.10, end: beat.time + 0.38, peak: beat.time + 0.235,
      explanation: "Ventriklernes repolarisering: elektrisk tilbagevenden mod hviletilstanden." },
  ];
  const points = Array.from({ length: 321 }, (_, index) => {
    const time = from + (to - from) * index / 320;
    return { time, amplitude: ecgAmplitude(time, trace, rhythm) };
  });
  return { from, to, points, regions };
}
