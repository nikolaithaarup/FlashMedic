import type { ImageSourcePropType } from "react-native";
import type { EkgInteractiveAssessment } from "./ekgInteractiveAssessments";
import type { EkgInteractiveImageDrillCard } from "./ekgImageDrills";
import recordings from "./replacementRecordings.json";

export const replacementRecordings = recordings;

export function replacementDrills(lookup: Record<string, ImageSourcePropType> = {}): EkgInteractiveImageDrillCard[] {
  return recordings.flatMap(record => {
    const image = lookup[record.assetKey];
    if (!image) return [];
    const credit = `PTB-XL 1.0.3, optagelse ${record.recordId}, Wagner m.fl., CC BY 4.0 · doi:10.13026/kfzx-aw45. Genoptegnet fra 500 Hz-data. Øvelse uden point; ikke uafhængigt klinisk godkendt.`;
    const assessment: EkgInteractiveAssessment = {
      cardId: record.id,
      imageKey: record.assetKey,
      title: record.rhythm,
      rhythmName: record.rhythm,
      keyFindings: [record.observation],
      ambulanceRelevance: "Patientens tilstand og symptomer skal vurderes separat; optagelsen indeholder ikke en aktuel klinisk vurdering.",
      sourceNote: credit,
      steps: {
        rate: { step: "rate", correctOptionId: record.bpm > 100 ? "fast" : "normal", explanation: `Omtrent ${record.bpm} ventrikelkomplekser/minut, talt på 10 sekunders rytmestribe.` },
        regularity: { step: "regularity", correctOptionId: record.regularity, explanation: record.observation },
        pWaves: { step: "pWaves", correctOptionId: record.pWaves, explanation: record.observation },
        prInterval: { step: "prInterval", correctOptionId: "not-assessable", explanation: "Et almindeligt PR-interval kan ikke bestemmes sikkert her." },
        qrsWidth: { step: "qrsWidth", correctOptionId: record.qrs, explanation: record.observation },
        rhythm: { step: "rhythm", correctOptionId: record.rhythmOption, explanation: `Kildens angivne rytme: ${record.rhythm}.` },
        clinicalMeaning: { step: "clinicalMeaning", correctOptionId: "clinical-context", explanation: "Klinisk betydning kan ikke afgøres ud fra optagelsen alene." },
      },
    };
    return [{
      id: record.id, subject: "EKG", topic: "Billeder", question: "Vurder optagelsen", answer: record.rhythm,
      difficulty: "medium", reviewStatus: "draft", imageKey: record.assetKey, image, imageCaption: credit,
      interactiveAssessment: assessment,
    }];
  });
}
