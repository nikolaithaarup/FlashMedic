import { collection, type Firestore } from "firebase/firestore";
import { learningConnector, type LearningSession } from "../theory/learning/learningSync";
import { moduleProgressKey } from "./course";
import type { ModuleId } from "./types";

export const moduleForkPrefix = (id: string) => /^(?:t-|r\d{1,16}-m\d{1,3}-(?:d2-)?)/.exec(id)?.[0] ?? "";\n\n// Each module has a separate listener and local outbox. Opening one module
// must never copy the other module's progress or start a theory sync.
export function moduleConnector(auth: LearningSession, db: Firestore, moduleId: ModuleId) {
  if (process.env.EXPO_PUBLIC_GUIDED_MODULE_SYNC !== "true") return undefined;
  return learningConnector(auth, db, {
    records: (database, owner) => collection(database, "flashmedic_users", owner, "guidedModules", moduleId, "evidence"),
    storageKey: owner => moduleProgressKey(moduleId, owner),
    accepts: topicId => moduleId === "vgas" ? /^gas-.+$/.test(topicId) || topicId === "vgas-final" : /^drug-.+$/.test(topicId),
    // Conflicting offline answers keep both histories. Retain the variant
    // and step mask so a forked, unfinished round resumes the same exercises.
    forkPrefix: moduleForkPrefix,
  });
}
