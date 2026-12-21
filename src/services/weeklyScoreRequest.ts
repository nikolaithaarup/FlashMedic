import { Platform } from "react-native";
import { auth } from "../firebase/firebase";

const weeklyScoreUrl = Platform.OS === "web"
  ? "/api/weekly-score"
  : "https://flashmedic.synapsestudio.dk/api/weekly-score";

export async function postWeeklyScore(
  uid: string, payload: Record<string, unknown>, signal?: AbortSignal,
): Promise<Response | null> {
  const user = auth.currentUser;
  if (!user || user.isAnonymous || user.uid !== uid) return null;
  const send = async (refresh: boolean) => {
    const token = await user.getIdToken(refresh);
    if (signal?.aborted || auth.currentUser?.uid !== uid || auth.currentUser.isAnonymous) return null;
    return fetch(weeklyScoreUrl, {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
  };
  const response = await send(false);
  return response?.status === 401 ? send(true) : response;
}
