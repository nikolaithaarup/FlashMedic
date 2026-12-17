import Constants from "expo-constants";
import { useRef, useState } from "react";
import { Platform } from "react-native";
import { emptySupportDraft, supportProblem, type SupportDraft, type SupportPayload, type SupportReceipt } from "./support";

const newRequestId = () => typeof globalThis.crypto?.randomUUID === "function"
  ? globalThis.crypto.randomUUID()
  : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;

type State = { owner: string | null; draft: SupportDraft; requestId: string | null; busy: boolean; error: string | null; receipt: SupportReceipt | null };
const initial = (owner: string | null): State => ({ owner, draft: emptySupportDraft(), requestId: null, busy: false, error: null, receipt: null });

export function useSupportForm(owner: string | null) {
  const [stored, setStored] = useState<State>(() => initial(owner));
  const ownerRef = useRef(owner);
  ownerRef.current = owner;
  // Reset the draft on an account change (including sign-out). Navigation within an account retains it.
  const state = stored.owner === owner ? stored : initial(owner);
  if (stored.owner !== owner) setStored(state);
  const pending = useRef(new Set<string>());
  const edit = (patch: Partial<SupportDraft>) => {
    setStored(current => {
      const previous = current.owner === owner ? current : initial(owner);
      if (previous.busy) return previous;
      return { ...previous, draft: { ...previous.draft, ...patch }, requestId: null, error: null, receipt: null };
    });
  };
  const reset = () => setStored(current => current.owner === owner && !current.busy ? initial(owner) : current);
  const reportCard = (id: string, question: string) => {
    if (state.busy) return;
    const context = `Kort-ID: ${id.slice(0, 100)}\nSpørgsmål: ${question.slice(0, 300)}`;
    const before = state.draft.message.trim();
    const message = before.includes(context) ? before : `${before ? before + "\n\n" : ""}${context}\n\n`;
    edit({ category: "content", message: message.length <= 4000 ? message : before });
  };
  const submit = async () => {
    if (!owner || state.busy || pending.current.has(owner) || state.receipt) return;
    const problem = supportProblem(state.draft);
    if (problem) { setStored(current => current.owner === owner ? { ...current, error: problem } : current); return; }
    const requestId = state.requestId ?? newRequestId();
    const payload: SupportPayload = { ...state.draft, requestId, appVersion: Constants.expoConfig?.version ?? "unknown", platform: Platform.OS };
    pending.current.add(owner);
    setStored(current => current.owner === owner ? { ...current, requestId, busy: true, error: null } : current);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const url = Platform.OS === "web" ? "/api/support" : "https://flashmedic.synapsestudio.dk/api/support";
      const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), cache: "no-store", credentials: "omit", signal: controller.signal });
      const result = await response.json().catch(() => null);
      if (response.status === 429) throw new Error("Der er sendt for mange henvendelser. Prøv igen senere.");
      if (response.status === 503) throw new Error("Kontaktformularen er midlertidigt utilgængelig. Din besked er bevaret.");
      if (!response.ok || result?.status !== "received" || typeof result.reference !== "string" || !/^[a-f0-9]{24}$/.test(result.reference)) throw new Error("Beskeden kunne ikke bekræftes. Prøv igen.");
      if (ownerRef.current === owner) setStored(current => current.owner === owner && current.requestId === requestId ? { ...initial(owner), receipt: { reference: result.reference } } : current);
    } catch (error) {
      if (ownerRef.current === owner) setStored(current => current.owner === owner && current.requestId === requestId ? { ...current, busy: false, error: error instanceof Error && /^(Der er|Kontaktformularen|Beskeden)/.test(error.message) ? error.message : "Kunne ikke sende beskeden. Kontrollér forbindelsen og prøv igen." } : current);
    } finally { clearTimeout(timer); pending.current.delete(owner); }
  };
  return { ...state, edit, reset, reportCard, submit };
}
export type SupportForm = ReturnType<typeof useSupportForm>;
