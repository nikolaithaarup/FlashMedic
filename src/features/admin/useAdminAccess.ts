import { useEffect, useState } from "react";
import { AppState, Platform } from "react-native";
import { auth } from "../../firebase/firebase";
import { isAdminCandidate, requestAdmin } from "./adminClient";

type Access = "checking" | "allowed" | "denied";
type State = { owner: string; access: Access };
const invalidate = new Set<(owner: string) => void>();

// A revoked credential on any dashboard request also removes its shortcut.
export function revokeAdminAccess(owner: string) {
  for (const listener of invalidate) listener(owner);
}

/** Only retrieves a yes/no capability. No dashboard data outside AdminScreen. */
export function useAdminAccess(owner: string | null): Access {
  const [state, setState] = useState<State | null>(null);
  useEffect(() => {
    setState(null);
    if (!owner) return;
    let active = true;
    let controller: AbortController | null = null;
    let timer: ReturnType<typeof setTimeout>;
    const cancel = () => {
      clearTimeout(timer);
      controller?.abort();
    };
    const deny = (uid: string) => {
      if (uid !== owner || !active) return;
      cancel();
      setState({ owner, access: "denied" });
    };
    const check = () => {
      if (!active) return;
      cancel();
      if (!isAdminCandidate(owner)) return deny(owner);
      controller = new AbortController();
      const { signal } = controller;
      timer = setTimeout(() => deny(owner), 12000);
      requestAdmin(owner, { operation: "capability" }, signal).then(() => {
        if (active && !signal.aborted && isAdminCandidate(owner)) {
          clearTimeout(timer);
          setState({ owner, access: "allowed" });
        }
      }).catch(() => { if (!signal.aborted) deny(owner); });
    };
    invalidate.add(deny);
    const stop = auth.onIdTokenChanged(check);
    const resume = AppState.addEventListener("change", status => {
      if (status === "active") check();
    });
    if (Platform.OS === "web") window.addEventListener("online", check);
    return () => {
      active = false;
      cancel();
      stop();
      resume?.remove();
      invalidate.delete(deny);
      if (Platform.OS === "web") window.removeEventListener("online", check);
    };
  }, [owner]);
  if (!owner) return "denied";
  if (state?.owner !== owner) return "checking";
  return isAdminCandidate(owner) ? state.access : "denied";
}
