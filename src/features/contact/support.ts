export const SUPPORT_CATEGORIES = [
  { id: "technical", label: "Teknisk problem", hint: "Hvor i appen opstår problemet, og hvad sker der?" },
  { id: "content", label: "Fejl i fagligt indhold", hint: "Angiv gerne fag, emne og hvilket svar eller hvilken forklaring det gælder." },
  { id: "idea", label: "Forslag til forbedringer", hint: "Hvad kunne gøre FlashMedic bedre for dig?" },
  { id: "account", label: "Login og konto", hint: "Beskriv problemet uden at dele adgangskoder eller login-koder." },
  { id: "other", label: "Andet", hint: "Hvad kan vi hjælpe dig med?" },
] as const;
export type SupportCategory = (typeof SUPPORT_CATEGORIES)[number]["id"];
export type SupportDraft = { category: SupportCategory | ""; email: string; message: string };
export const SUPPORT_MESSAGE_LIMIT = 4000;
export const SUPPORT_EMAIL = "nikolai_91@live.com";
export const SUPPORT_INBOX = "https://console.firebase.google.com/project/flashmedic-edf96/firestore/databases/-default-/data/~2Fsupport_messages";
export const emptySupportDraft = (): SupportDraft => ({ category: "", email: "", message: "" });
export const supportEmailValid = (email: string) => !email || (email.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) && !/[\r\n]/.test(email));
export function supportProblem(draft: SupportDraft): string | null {
  if (!SUPPORT_CATEGORIES.some(c => c.id === draft.category)) return "Vælg først, hvad din henvendelse drejer sig om.";
  if (!draft.message.trim() || draft.message.length > SUPPORT_MESSAGE_LIMIT) return "Skriv en besked på højst 4.000 tegn.";
  if (!supportEmailValid(draft.email.trim())) return "Kontrollér e-mailadressen, eller lad feltet stå tomt.";
  return null;
}
export type SupportPayload = SupportDraft & { requestId: string; appVersion: string; platform: string };
export type SupportReceipt = { reference: string };
