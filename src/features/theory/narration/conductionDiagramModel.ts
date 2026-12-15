import { HEART_STAGE_IDS, type HeartStageId } from "./types";

export type ConductionTarget = "sinus" | "av" | "purkinje";

export type ConductionDiagramProps = {
  stage: HeartStageId;
  reducedMotion?: boolean;
  interactive?: boolean;
  selected?: ConductionTarget;
  onSelect?: (target: ConductionTarget) => void;
  compact?: boolean;
};

export type DiagramPoint = readonly [number, number];

/**
 * Original FlashMedic schematic, not a tracing of the Servier raster.
 * Physiology: heart-nhlbi-beats, heart-electrical and heart-cycle in
 * docs/theory-narrated-heart-sources.md. Coordinates are teaching positions,
 * not anatomical measurements, conduction speeds or physiological delays.
 * Patient right is viewer left. Each stage is deliberately a static reveal.
 */
export const CONDUCTION_SIZE = { width: 400, height: 310 } as const;

export const CONDUCTION_COLORS = {
  background: "#0B2630",
  muscle: "#24434D",
  cavity: "#102F39",
  outline: "#698C98",
  quietLine: "#456570",
  text: "#DCE9EE",
  mutedText: "#ACC5CF",
  electrical: "#F3CC7A",
  previous: "#B69C69",
  neutral: "#C2D5DD",
} as const;

export const CONDUCTION_TARGETS: readonly {
  id: ConductionTarget;
  label: string;
  number: string;
  point: DiagramPoint;
}[] = [
  { id: "sinus", label: "Sinusknuden", number: "1", point: [105, 80] },
  { id: "av", label: "AV-knuden", number: "2", point: [189, 138] },
  { id: "purkinje", label: "Purkinjefibrene", number: "3", point: [284, 232] },
];

export const CONDUCTION_STAGE_LABELS: Record<HeartStageId, string> = {
  overview: "Hjertets ledningssystem",
  sinus: "Sinusknuden",
  atria: "Gennem atrierne",
  av: "AV-knuden",
  his: "His’ bundt",
  branches: "Ledningsgrene",
  purkinje: "Purkinjefibre",
  contraction: "Sammentrækning",
};

/** A static teaching cue, with no numerical or animated physiological delay. */
export const AV_DELAY_ANNOTATION = {
  label: "Kort forsinkelse",
  labelPoint: [239, 51] as DiagramPoint,
  markPoint: [215, 138] as DiagramPoint,
} as const;

const stageDescriptions: Record<HeartStageId, string> = {
  overview: "Fire kamre ses i en rolig oversigt. Der er endnu ingen fremhævet elektrisk impuls.",
  sinus: "Sinusknuden er ringet ind højt i højre atrium. Her starter den normale impuls.",
  atria: "Brede felter og korte pile viser impulsens udbredelse gennem begge atriers muskelvæv. De er ikke isolerede ledninger.",
  av: "AV-knuden er ringet ind nederst i højre atrium, nær skillevæggen. Her ledes impulsen kortvarigt langsommere.",
  his: "His’ bundt er fremhævet som det korte forløb fra AV-knuden ind i skillevæggen mellem ventriklerne.",
  branches: "To fremhævede ledningsgrene løber langs skillevæggen mod hjertets spids. Pilene viser retning, ikke hastighed.",
  purkinje: "Et forgrenet net af Purkinjefibre er fremhævet langs indersiden af begge ventrikelvægge og fordeler impulsen til muskulaturen.",
  contraction: "De elektriske forløb er nedtonet. Tre brede, indadrettede pile viser ventriklernes efterfølgende mekaniske sammentrækning.",
};

export function conductionDescription(stage: HeartStageId, interactive = false, selected?: ConductionTarget) {
  const orientation = "Original, forenklet hjerteskitse set forfra. Patientens højre side er til venstre i figuren. ";
  if (!interactive) return orientation + stageDescriptions[stage];
  const selection = selected ? ` Valgt: ${CONDUCTION_TARGETS.find(target => target.id === selected)!.label}.` : " Ingen struktur er valgt.";
  return orientation + "Tre ensartede valgmarkører viser 1: sinusknuden højt i højre atrium, 2: AV-knuden nederst ved atriernes skillevæg og 3: Purkinjefibrene ved ventriklernes indvendige vægge. Vælg en markør." + selection;
}

export function hasConductionStage(stage: HeartStageId, layer: HeartStageId) {
  return HEART_STAGE_IDS.indexOf(stage) >= HEART_STAGE_IDS.indexOf(layer);
}

/** The current stage is emphasized by stroke and callout as well as colour. */
export function conductionLayerOpacity(stage: HeartStageId, layer: HeartStageId, interactive = false) {
  if (interactive) return layer === "atria" ? 0.13 : 0.55;
  if (!hasConductionStage(stage, layer)) return 0;
  if (stage === "contraction") return layer === "atria" ? 0.08 : 0.24;
  return stage === layer ? 1 : layer === "atria" ? 0.15 : 0.48;
}

export const CHAMBER_LABELS: readonly { lines: readonly [string, string]; point: DiagramPoint }[] = [
  { lines: ["Højre", "atrium"], point: [145, 100] },
  { lines: ["Venstre", "atrium"], point: [260, 100] },
  { lines: ["Højre", "ventrikel"], point: [148, 188] },
  { lines: ["Venstre", "ventrikel"], point: [259, 188] },
];

// Original geometry. The chambers are intentionally simplified and omit valves
// and major vessels so the conduction sequence remains readable on a phone.
export const HEART_OUTLINE = "M 117 54 C 88 52 75 78 79 113 C 81 135 87 146 88 165 C 84 213 122 248 178 269 C 203 280 230 291 248 282 C 285 264 319 220 323 179 C 326 153 319 133 318 110 C 316 73 293 56 266 57 C 241 56 224 66 206 74 C 186 63 154 52 117 54 Z";
export const RIGHT_ATRIUM = "M 120 68 C 99 67 90 84 92 110 C 93 131 111 143 139 142 L 178 141 C 186 140 189 132 189 121 L 185 87 C 169 77 147 68 120 68 Z";
export const LEFT_ATRIUM = "M 222 83 C 237 73 249 70 266 71 C 289 71 302 86 303 108 C 305 128 298 140 283 142 L 228 141 C 217 140 213 131 213 119 L 214 95 C 214 89 217 86 222 83 Z";
export const RIGHT_VENTRICLE = "M 105 158 C 99 177 102 204 117 221 C 136 242 168 255 198 263 L 215 268 C 203 249 189 230 182 211 C 175 190 178 171 184 157 Z";
export const LEFT_VENTRICLE = "M 220 158 C 213 177 216 199 226 222 C 234 242 240 258 243 267 C 269 253 294 223 303 195 C 307 181 306 168 302 158 Z";

export const HIS_PATH: readonly DiagramPoint[] = [[192, 144], [198, 149], [202, 156], [205, 166]];
export const BRANCH_PATHS: readonly (readonly DiagramPoint[])[] = [
  [[202, 166], [193, 184], [189, 201], [192, 220], [202, 239], [210, 250]],
  [[208, 166], [215, 183], [221, 202], [227, 222], [232, 241], [237, 253]],
];

// The main subendocardial routes and their short branches form a distributed
// network. The quiz's third marker labels a region, not a third discrete node.
export const PURKINJE_PATHS: readonly (readonly DiagramPoint[])[] = [
  [[210, 250], [199, 255], [181, 250], [157, 241], [135, 227], [118, 210], [111, 189], [111, 164]],
  [[237, 253], [246, 260], [261, 249], [278, 232], [291, 212], [298, 190], [297, 164]],
  [[119, 212], [133, 209], [144, 217]],
  [[112, 188], [118, 186], [118, 179]],
  [[136, 228], [148, 224], [158, 232]],
  [[158, 241], [166, 230], [177, 235]],
  [[184, 251], [184, 239], [192, 234]],
  [[261, 249], [254, 236], [259, 226]],
  [[278, 232], [266, 218], [270, 209]],
  [[291, 212], [284, 209], [280, 214]],
  [[297, 188], [290, 180], [292, 169]],
];

/** Unconnected arrows over broad atrial fields avoid implying internodal wires. */
export const ATRIAL_ARROWS: readonly (readonly DiagramPoint[])[] = [
  [[139, 73], [156, 77], [168, 83]],
  [[101, 100], [106, 118], [116, 128]],
  [[218, 79], [234, 73], [247, 72]],
  [[294, 93], [298, 109], [295, 124]],
];

export const CONTRACTION_ARROWS: readonly (readonly DiagramPoint[])[] = [
  [[93, 219], [122, 224]],
  [[317, 216], [288, 220]],
  [[239, 285], [235, 258]],
];

export const CALLOUTS: Partial<Record<HeartStageId, { point: DiagramPoint; leader: readonly DiagramPoint[] }>> = {
  sinus: { point: [18, 30], leader: [[109, 38], [107, 59], [106, 68]] },
  atria: { point: [202, 30], leader: [[269, 38], [269, 61]] },
  av: { point: [239, 30], leader: [[232, 44], [205, 83], [190, 126]] },
  his: { point: [245, 30], leader: [[260, 38], [332, 103], [332, 150], [229, 150], [212, 159]] },
  branches: { point: [17, 298], leader: [[168, 286], [185, 265], [194, 214]] },
  purkinje: { point: [232, 298], leader: [[271, 281], [284, 243]] },
  contraction: { point: [208, 30], leader: [] },
};

export const QUIZ_CALLOUTS: readonly { target: ConductionTarget; text: string; point: DiagramPoint; leader: readonly DiagramPoint[] }[] = [
  { target: "sinus", text: "1 · Sinusknuden", point: [15, 30], leader: [[108, 38], [106, 59]] },
  { target: "av", text: "2 · AV-knuden", point: [239, 30], leader: [[241, 38], [205, 83], [192, 119]] },
  { target: "purkinje", text: "3 · Purkinjefibre", point: [221, 298], leader: [[272, 281], [280, 251]] },
];

export const pointString = (points: readonly DiagramPoint[]) => points.map(point => point.join(",")).join(" ");

export function arrowHead(points: readonly DiagramPoint[], size = 8): readonly DiagramPoint[] {
  const end = points[points.length - 1];
  const previous = points[points.length - 2];
  const angle = Math.atan2(end[1] - previous[1], end[0] - previous[0]);
  return [
    [end[0] - Math.cos(angle - Math.PI / 5) * size, end[1] - Math.sin(angle - Math.PI / 5) * size],
    end,
    [end[0] - Math.cos(angle + Math.PI / 5) * size, end[1] - Math.sin(angle + Math.PI / 5) * size],
  ];
}
