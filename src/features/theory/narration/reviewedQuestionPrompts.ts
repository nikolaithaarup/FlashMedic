import extraQuestionClips from "./reviewedQuestionExtraClips.json";

export type QuestionPromptClip = { sha256: string; from: number; to: number; text: string };

export const renalFirstQuestion = "Find det sted, hvor væsken først bliver filtreret fra blodet.";

export const foodRouteFirstQuestion = "Find nu den del af tarmen, hvor det meste af næringen optages.";

// Reviewed against the exact released audio. The following sentence names
// the correct structure, so the playable range must end before it.
const clips: Readonly<Record<string, Readonly<Record<string, QuestionPromptClip>>>> = {
  ...extraQuestionClips,
  "renal-urine-formation": {
    "theory-renal-glomerulus-location": {
      sha256: "5f73345b8c573269e259b8756e93e43d814080335e09c3761fa5c89dc4542b5c",
      from: 110.08, to: 113.60, text: renalFirstQuestion,
    },
  },
  "operations-radio": {
    "theory-ops-radio-order": {
      sha256: "88a2aeee67fa7214e43c8f57ec66f41cd5c34ca54a03e0ebf4b25ac4e64013c7",
      from: 90.47, to: 93.7, text: "Sæt en kritisk besked med check-back i rækkefølge.",
    },
  },
  "com-dialogue": {
    "theory-com-dialogue-match": {
      sha256: "6a49fdc34bbcc4b6966b3f68edfe51022aaa59c2f74ab8097635720197a0c039",
      from: 88.8, to: 91.46, text: "Par formuleringen med dens primære formål.",
    },
  },
  "transport-equipment": {
    "theory-transport-equipment-match": {
      sha256: "45335eb9c6cfca8f2f2c8aa9858a1ed8d2c183cadf12c59d02078931ec9cb344",
      from: 96.58, to: 100.16, text: "Par udstyret med dets primære formål i disse eksempler.",
    },
  },
  "transport-journey": {
    "theory-transport-journey-time": {
      sha256: "bc7bd5916ae711617e8bacb8c8761d68f99d21240fa973872aa6d14bd8470dfb",
      from: 100.7, to: 111.34, text: "I en regneøvelse kræver forflytning 10 minutter, kørsel 25 og modtagelse 15. Hvor mange minutters planlagt drift er det i alt, før nogen reserve lægges til?",
    },
  },
  "digest-accessory-organs": {
    "theory-digest-gallbladder-location": {
      sha256: "49e8ea2642c029aa1d0fd0f6048d492cbf2ef95eca726f988796b16a0841e68d",
      from: 118.52, to: 121.78, text: "Find det organ, der lagrer og koncentrerer galde.",
    },
  },
  "digest-food-route": {
    "theory-digest-small-intestine-location": {
      sha256: "1a63b137bc96c9f6e96c706082d988ca2337439c570fc0a840608d20878ae03f",
      from: 103.73, to: 107.58, text: foodRouteFirstQuestion,
    },
  },
};

export function reviewedQuestionPrompt(topicId: string, questionId: string, text: string) {
  const clip = Object.hasOwn(clips, topicId) && Object.hasOwn(clips[topicId], questionId) ? clips[topicId][questionId] : undefined;
  return clip?.text === text ? clip : undefined;
}

export function validQuestionPrompt(clip: QuestionPromptClip, sha256: string, mediaDuration: number, reviewedDuration: number) {
  return clip.sha256 === sha256 && Math.abs(mediaDuration - reviewedDuration) <= 0.20
    && Number.isFinite(clip.from) && Number.isFinite(clip.to)
    && clip.from > 0 && clip.to > clip.from && clip.to < mediaDuration;
}
