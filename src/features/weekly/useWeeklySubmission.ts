import { useState } from "react";
import type { WeeklyEvidence } from "../../services/weeklyEvidence";
import { auth } from "../../firebase/firebase";
import { submitWeeklyResultReliably } from "../../services/weeklyPendingUploadService";
import type { ResolvedWeeklyBundle, WeeklyGameKind } from "../../services/weeklyKeyResolution";

// Bind a run to the session that opened it. Completing a guest run must never
// create an Auth account or transfer a score to a later sign-in.
export function useWeeklySubmission(game: WeeklyGameKind, nickname: string | null | undefined) {
  const [owner] = useState(() => auth.currentUser?.isAnonymous ? null : auth.currentUser?.uid);
  const [message, setMessage] = useState("");
  async function submit(score: number, resolution: ResolvedWeeklyBundle | null, preview: boolean, evidence: WeeklyEvidence) {
    if (preview) return setMessage("Forhåndsvisning · uden for ranglisten");
    if (!owner) return setMessage("Gæstespil · uden for ranglisten");
    if (!resolution || auth.currentUser?.uid !== owner) {
      return setMessage("Resultatet kunne ikke sendes til ranglisten.");
    }
    try {
      const upload = await submitWeeklyResultReliably({
        uid: owner, nickname: nickname ?? "Ukendt", resolution, game, score, evidence,
      });
      if (upload.status === "pending") setMessage("Gemt på enheden. Vi prøver igen, når du åbner Ugens udfordringer.");
      if (upload.status === "local") setMessage("Resultatet er kun vist her.");
    } catch {
      setMessage("Resultatet kunne ikke gemmes til ranglisten.");
    }
  }
  return { message, submit };
}
