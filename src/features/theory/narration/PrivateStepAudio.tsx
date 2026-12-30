import type { RefObject, ReactNode } from "react";
import type { LessonTextMode } from "./presentation";
import type {RuntimeIdentity} from "./privateRuntime";
export type PrivateStepAudioControls = { play: () => boolean };
export type PrivateTheorySettings = {
  rate: number; captions: boolean; panel: "seek" | "settings" | null;
  textMode: LessonTextMode; onTextMode: (mode: LessonTextMode) => void;
  onRate: (rate: number) => void; onCaptions: (shown: boolean) => void;
  onPanel: (panel: "seek" | "settings" | null) => void; onRead: () => void;
  renderFooter: (buttons?: ReactNode, panel?: ReactNode) => ReactNode;
};
export type PrivateStepAudioProps = {
  identity: RuntimeIdentity; nextIdentity?:RuntimeIdentity; auto: boolean; suspended?: boolean;
  onMode: (active: boolean) => void; onRegions: (regions: readonly string[] | undefined) => void;
  onAdvance: () => void;
  hidden?: boolean; theory?: PrivateTheorySettings;
  controls?: RefObject<PrivateStepAudioControls | null>;
  onPoints?: (points: readonly string[] | undefined) => void;
  onReady?: (ready: boolean, error?: string) => void;
};
export function PrivateStepAudio(_props: PrivateStepAudioProps) { return null; }
