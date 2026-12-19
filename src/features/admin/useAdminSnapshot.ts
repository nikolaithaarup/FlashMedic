import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { auth } from "../../firebase/firebase";
import type { AdminHistory, AdminOverview, AdminUsers } from "./contract";
import { AccessDenied, isAdminCandidate, requestAdmin } from "./adminClient";
import { revokeAdminAccess } from "./useAdminAccess";

type Snapshot =
  | { kind: "loading" | "error" | "denied" }
  | { kind: "overview"; data: AdminOverview }
  | { kind: "history"; data: AdminHistory }
  | { kind: "users"; data: AdminUsers };

type PageRequest = { operation: "users"; query: string; page: number } | { operation: "history"; page: number };

// Drop sensitive rows on sign-out, account switch or backgrounding. Restoring
// the tab requests a fresh server-authorized page, never a saved response.
export function useAdminSnapshot(owner: string, request: PageRequest | null, revision: number): Snapshot {
  const [stored, setStored] = useState<{
    owner: string; request: PageRequest | null; revision: number; snapshot: Snapshot;
  }>();
  useEffect(() => {
    let controller: AbortController | null = null;
    let timer: ReturnType<typeof setTimeout>;
    let active = true;
    const update = (snapshot: Snapshot) => {
      if (active) setStored({ owner, request, revision, snapshot });
    };
    const cancel = () => {
      controller?.abort();
      clearTimeout(timer);
    };
    const reload = () => {
      if (!active) return;
      cancel();
      if (!isAdminCandidate(owner)) return update({ kind: "denied" });
      update({ kind: "loading" });
      if (AppState.currentState && AppState.currentState !== "active") return;
      controller = new AbortController();
      const { signal } = controller;
      timer = setTimeout(() => {
        cancel();
        update({ kind: "error" });
      }, 20000);
      const load = async (): Promise<Snapshot> => {
        if (request?.operation === "users") return { kind: "users", data: await requestAdmin(owner, request, signal) };
        if (request?.operation === "history") return { kind: "history", data: await requestAdmin(owner, request, signal) };
        return { kind: "overview", data: await requestAdmin(owner, { operation: "overview" }, signal) };
      };
      load().then(snapshot => {
        if (signal.aborted) return;
        clearTimeout(timer);
        update(snapshot);
      }).catch(error => {
        if (signal.aborted) return;
        clearTimeout(timer);
        if (error instanceof AccessDenied) {
          revokeAdminAccess(owner);
          update({ kind: "denied" });
        } else update({ kind: "error" });
      });
    };
    const stop = auth.onAuthStateChanged(reload);
    const listener = AppState.addEventListener("change", reload);
    return () => {
      active = false;
      cancel();
      stop();
      listener?.remove();
    };
  }, [owner, request, revision]);
  if (!isAdminCandidate(owner)) return { kind: "denied" };
  return stored?.owner === owner && stored.request === request && stored.revision === revision
    ? stored.snapshot : { kind: "loading" };
}
