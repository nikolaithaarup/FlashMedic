import { appStorage } from "../../storage/appStorage";
import { createKeyedSerialExecutor } from "../../sync/serialExecutor";
export type TrainingModule = "drug" | "ekg" | "vgas" | "cases";
type ModuleResult = { correct: number; total: number };
export type ModuleProgress = Partial<Record<TrainingModule, ModuleResult>>;
const modules: TrainingModule[] = ["drug", "ekg", "vgas", "cases"];
const serialize = createKeyedSerialExecutor();
const keyFor = (owner: string) => "flashmedic:module-results:v1:" + encodeURIComponent(owner);
function valid(value: unknown): value is ModuleResult {
  if (!value || typeof value !== "object") return false;
  const item = value as ModuleResult;
  return Number.isSafeInteger(item.correct) && Number.isSafeInteger(item.total) && item.total > 0 && item.correct >= 0 && item.correct <= item.total;
}
export async function loadModuleProgress(owner: string): Promise<ModuleProgress> {
  const raw = await appStorage.getItem(keyFor(owner));
  if (!raw) return {};
  const data = JSON.parse(raw);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid module progress");
  const result: ModuleProgress = {};
  for (const module of modules) {
    if (data[module] === undefined) continue;
    if (!valid(data[module])) throw new Error("Invalid module result");
    result[module] = data[module];
  }
  return result;
}
export async function recordModuleResult(owner: string, module: TrainingModule, correct: number, total: number) {
  if (!owner || !modules.includes(module) || !valid({ correct, total })) return;
  await serialize(keyFor(owner), async () => {
    const progress = await loadModuleProgress(owner);
    const previous = progress[module] ?? { correct: 0, total: 0 };
    progress[module] = { correct: previous.correct + correct, total: previous.total + total };
    await appStorage.setItem(keyFor(owner), JSON.stringify(progress));
  });
}
