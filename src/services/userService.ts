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
      && ((profile.isAnonymous && profile.userId === null) || (typeof profile.userId === "string" && profile.userId.length > 0))
      ? profile : null;
  } catch {
    return null;
  }
}

// A nickname in IndexedDB is not proof of an account session. A persisted
// Firebase user is available even when the network is down.
export function profileForSession<T extends Pick<StoredUserProfile, "userId" | "isAnonymous">>(
  profile: T | null,
  user: ProfileIdentity,
): T | null {
  if (!profile) return null;
  if (!user || user.isAnonymous) return profile.isAnonymous ? profile : null;
  return !profile.isAnonymous && profile.userId === user.uid ? profile : null;
}

export async function loadStoredProfile(user: ProfileIdentity): Promise<StoredUserProfile | null> {
  if (!user) return profileForSession(parseProfile(await appStorage.getItem(PROFILE_KEY)), null);
  const owner = user.isAnonymous ? null : user.uid;
  const key = profileKey(owner);
  const local = profileForSession(parseProfile(await appStorage.getItem(key)), user);
  if (local) return local;
  const legacy = parseProfile(await appStorage.getItem(PROFILE_KEY));
  const owned = legacy && (owner === null
    ? legacy.isAnonymous && (legacy.userId === null || legacy.userId === user?.uid)
    : !legacy.isAnonymous && legacy.userId === owner);
  if (!owned) return null;
  const migrated = parseProfile(await appStorage.updateItem(key, existing => existing ?? JSON.stringify(legacy)));
  return profileForSession(migrated, user);
}

export async function saveStoredProfile(p: StoredUserProfile): Promise<void> {
  if (!p.isAnonymous && p.userId === null) throw new Error("Missing Firebase profile owner");
  const raw = JSON.stringify(p);
  await appStorage.setItems([[profileKey(p.isAnonymous ? null : p.userId), raw], [PROFILE_KEY, raw]]);
}

export async function forgetActiveProfile() {
  await appStorage.removeItem(PROFILE_KEY);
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
