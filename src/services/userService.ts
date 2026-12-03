import { appStorage } from "../storage/appStorage";

export type StoredUserProfile = {
  userId: string | null;
  nickname: string;
  classId?: number | null;
  isAnonymous: boolean;
};

const PROFILE_KEY = "flashmedic_profile";
const API_BASE_URL = "https://flashmedic-backend.onrender.com";

type ProfileIdentity = { uid: string; isAnonymous: boolean } | null;
const profileKey = (uid: string | null) => uid === null
  ? "flashmedic:profile:guest" : "flashmedic:profile:account:" + encodeURIComponent(uid);

function parseProfile(raw: string | null): StoredUserProfile | null {
  if (!raw) return null;
  try {
    const profile = JSON.parse(raw) as StoredUserProfile;
    return profile && typeof profile.nickname === "string" && typeof profile.isAnonymous === "boolean"
      ? profile : null;
  } catch {
    return null;
  }
}

export async function loadStoredProfile(user: ProfileIdentity): Promise<StoredUserProfile | null> {
  const owner = user && !user.isAnonymous ? user.uid : null;
  const key = profileKey(owner);
  const local = parseProfile(await appStorage.getItem(key));
  if (local) return local;
  const legacy = parseProfile(await appStorage.getItem(PROFILE_KEY));
  const owned = legacy && (owner === null
    ? legacy.isAnonymous && (legacy.userId === null || legacy.userId === user?.uid)
    : !legacy.isAnonymous && legacy.userId === owner);
  if (!owned) return null;
  return parseProfile(await appStorage.updateItem(key, existing => existing ?? JSON.stringify(legacy)));
}

export async function saveStoredProfile(p: StoredUserProfile): Promise<void> {
  if (!p.isAnonymous && p.userId === null) throw new Error("Missing Firebase profile owner");
  await appStorage.setItem(profileKey(p.isAnonymous ? null : p.userId), JSON.stringify(p));
}

export async function registerProfileOnBackend(
  nickname: string,
  classId: number | null,
) {
  const classLabel = classId ? `Behandler ${classId}` : undefined;

  const res = await fetch(`${API_BASE_URL}/profiles/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nickname, classLabel }),
  });

  const text = await res.text();
  if (!res.ok) throw new Error(text || "Failed to register profile");

  const data = JSON.parse(text);
  return { userId: data.userId as string };
}
