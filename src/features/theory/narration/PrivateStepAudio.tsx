import type {RuntimeIdentity} from "./privateRuntime";
export type PrivateStepAudioProps = {
  identity: RuntimeIdentity; auto: boolean; suspended?: boolean;
  onMode: (active: boolean) => void; onRegions: (regions: readonly string[] | undefined) => void;
  onAdvance: () => void;
};
export function PrivateStepAudio(_props: PrivateStepAudioProps) { return null; }
