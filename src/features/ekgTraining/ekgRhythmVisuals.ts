import type { ImageSourcePropType } from "react-native";
import { ekgIntroVisuals } from "./ekgIntroVisuals";

type Measures = { p: [number, number]; pr: [number, number]; qrs: [number, number] };
type Raster = { source: ImageSourcePropType; ratio: number; measures?: Measures };
type RhythmVisual = Raster & {
  detail?: Raster;
  credit: string;
  sourceUrl: string;
  licenseUrl: string;
  caption: string;
  /** Normalized x coordinates of R peaks in the full raster. */
  peaks?: number[];
};
const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/";
const ccBySa = "https://creativecommons.org/licenses/by-sa/3.0/";
const commons = (file: string) => "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(file.replaceAll(" ", "_"));
const drawing = (file: string, source: ImageSourcePropType, ratio: number, duration: number): RhythmVisual => ({
  source, ratio, sourceUrl: commons(file), credit: "Rocuronium Bromide · CC0",
  licenseUrl: cc0, caption: "Publiceret EKG-illustration · " + duration + " sek. · gitter 25 mm/s",
});
const ecgpedia = (file: string, source: ImageSourcePropType, detail: Raster): RhythmVisual => ({
  source, detail, ratio: 1650/878, sourceUrl: commons(file),
  credit: "Michael Rosengarten, MD · ECGpedia · CC BY-SA 3.0",
  licenseUrl: ccBySa, caption: "Optaget 12-aflednings-EKG · hastighed ikke angivet i kilden",
});
const normal = ekgIntroVisuals.strip;
export const ekgRhythmVisuals: Record<string, RhythmVisual> = {
  "sinus-rhythm": {
    source: normal.source, ratio: normal.ratio, sourceUrl: normal.url, licenseUrl: normal.licenseUrl, credit: normal.credit,
    caption: "Publiceret EKG-illustration · 6 sek. · 25 mm/s",
    peaks: [81,274,467,660,853,1046,1240,1434].map(x => x/1598),
    detail: { source: ekgIntroVisuals.detail.source, ratio: ekgIntroVisuals.detail.ratio, measures: {p:[199/491,229/491],pr:[199/491,242/491],qrs:[242/491,269/491]} },
  },
  "sinus-tachycardia": {
    ...drawing("Sinus Tachycardia (6 seconds).svg", require("../../../assets/ekg/guided/tachy.png"), 1600/441, 6),
    peaks: [67,195,324,453,582,711,840,969,1098,1227,1356,1485].map(x=>x/1600),
    detail: { source: require("../../../assets/ekg/guided/tachy-detail.png"), ratio:500/267, measures: {p:[141/500,170/500],pr:[141/500,183/500],qrs:[183/500,209/500]} },
  },
  "sinus-bradycardia": {
    ...drawing("Sinus Bradycardia (6 seconds).svg", require("../../../assets/ekg/guided/brady.png"), 1600/441, 6),
    peaks: [87,396,705,1015,1324].map(x=>x/1600),
    detail: { source: require("../../../assets/ekg/guided/brady-detail.png"), ratio:500/267, measures: {p:[334/500,362/500],pr:[334/500,383/500],qrs:[383/500,411/500]} },
  },
  "atrial-fibrillation": {
    ...drawing("Atrial Fibrillation.svg", require("../../../assets/ekg/guided/af.png"), 1600/544, 3),
    peaks: [140,544,863,1236,1468].map(x=>x/1600),
  },
  svt: {
    ...drawing("Supraventricular Tachycardia.svg", require("../../../assets/ekg/guided/svt.png"), 1600/544, 3),
    peaks: [37,213,389,564,740,916,1092,1267,1443].map(x=>x/1600),
  },
  "wide-complex-tachycardia": drawing("Ventricular Tachycardia.svg", require("../../../assets/ekg/guided/vt.png"),1600/544,3),
  asystole: drawing("Asystole.svg", require("../../../assets/ekg/guided/asystole.png"),1600/544,3),
  "first-degree-av-block": drawing("1st Degree AV Block.svg", require("../../../assets/ekg/guided/av-first.png"),1600/544,3),
  "av-block": {
    source: require("../../../assets/ekg/guided/av-recorded.jpg"), ratio: 1502/197,
    detail: { source: require("../../../assets/ekg/guided/av-recorded-detail.jpg"), ratio: 860/197 },
    caption: "Optaget rytmestrimmel · hastighed ikke angivet i kilden",
    credit: "James Heilman, MD · CC BY-SA 3.0",
    sourceUrl: commons("2ndDegreeType2-rhythem strip.jpg"), licenseUrl: ccBySa,
  },
  lbbb: ecgpedia("E23 (CardioNetworks ECGpedia).jpg",require("../../../assets/ekg/guided/lbbb-expert.jpg"), {
    source: require("../../../assets/ekg/guided/lbbb-expert-detail.jpg"),ratio: 1148/289,
  }),
  rbbb: ecgpedia("E22 (CardioNetworks ECGpedia).jpg",require("../../../assets/ekg/guided/rbbb-expert.jpg"), {
    source: require("../../../assets/ekg/guided/rbbb-expert-detail.jpg"),ratio: 585/256,
  }),
};
