import type { ReactNode, Ref } from "react";
import type { VisualTargets } from "./regionTiming";
import type { LessonHighlight, LessonTimeline, StepRegionMap } from "./batchTimeline";
import type { QuestionPromptClip } from "./reviewedQuestionPrompts";
import type { LessonTextMode } from "./presentation";
export type LessonAudioControls = {
  play: (stepId?: string, withOpening?: boolean) => void;
  playPrompt: (clip: QuestionPromptClip) => void;
  clock: () => number;
  stop: () => void;
  skip: (direction: 1 | -1) => boolean;
};
export type CardiacMediaPreparation = "loading" | "ready" | "fallback" | "failed";
export type LessonAudioProps = {
  controls: Ref<LessonAudioControls>;
  topicId: string;
  playbackUrl?: string;
  reviewedTimeline?: LessonTimeline;
  steps: StepRegionMap;
  visualTargets?: VisualTargets;
  currentStepId: string;
  onHighlight: (value: LessonHighlight | null) => void;
  onRead: () => void;
  onEnded: () => void;
  onCaption: (value: string) => void;
  onError: (value: string) => void;
  visible: boolean;
  textMode: LessonTextMode;
  onTextMode: (value: LessonTextMode) => void;
  onPointsAvailable?: (value: boolean | null) => void;
  onPoints?: (value: readonly string[]) => void;
  onPromptPlaying?: (value: boolean) => void;
  onPlaybackActive?: (value: boolean) => void;
  onMediaPreparation?: (value: CardiacMediaPreparation) => void;
  renderFooter: (buttons?: ReactNode, seekPanel?: ReactNode) => ReactNode;
};
export function LessonAudio(_props: LessonAudioProps) {
  return null;
}
