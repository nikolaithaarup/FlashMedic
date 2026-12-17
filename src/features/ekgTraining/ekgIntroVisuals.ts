import type { ImageSourcePropType } from "react-native";

type ImageVisual = {
  source: ImageSourcePropType; ratio: number; alt: string; credit: string; url: string; licenseUrl: string;
};
const recorded = {
  credit: "Bionerd · CC BY 3.0 · beskåret",
  url: "https://commons.wikimedia.org/wiki/File:Ekg_normal_bionerd.jpg",
  licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
};
const published = {
  credit: "Rocuronium Bromide · CC0 · beskåret",
  url: "https://commons.wikimedia.org/wiki/File:Normal_Sinus_Rhythm_(6_seconds).svg",
  licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
};
export const ekgIntroVisuals: Record<"twelve" | "detail" | "strip" | "leadII", ImageVisual> = {
  twelve: { ...recorded, source: require("../../../assets/ekg/intro/sinus-12-lead.jpg"), ratio: 1086/556, alt: "Optaget 12-aflednings-EKG med seks ekstremitetsafledninger til venstre og seks prækordiale afledninger til højre. Samme rytme vises fra forskellige retninger." },
  leadII: { ...recorded, source: require("../../../assets/ekg/intro/sinus-lead-II.jpg"), ratio: 509/88, alt: "Udsnit af afledning II fra det optagne EKG; ensartede P-takker før smalle QRS-komplekser." },
  detail: { ...published, source: require("../../../assets/ekg/intro/sinus-detail.png"), ratio: 491/312, alt: "Publiceret skematisk EKG, nærbillede af tre slag på tern. Hver tak kan sammenlignes med gitteret." },
  strip: { ...published, source: require("../../../assets/ekg/intro/sinus-six-seconds.png"), ratio: 1598/380, alt: "Publiceret skematisk sekssekunders EKG-strimmel i afledning II. Lodrette tidsmarkeringer markerer sekunderne; QRS ses som de høje smalle takker." },
};
