import React from "react";
import { Illustration } from "../Illustration";
import { focusForNarration } from "./targets";
import type { LearningStep } from "../types";

/** Keep the same decoded plate as the lesson moves from overview to detail.
 * Region IDs and the recording's timing data both refer to the full original. */
export function TopicFigure({ step, maxHeight, expanded, spoken, narratedLayout = false }: {
  step: LearningStep; maxHeight: number; expanded: boolean; spoken?: readonly string[]; narratedLayout?: boolean;
}) {
  const plate = step.illustration;
  return plate ? <Illustration id={plate.id} teachingStepId={step.id} focus={spoken ? focusForNarration(step) : plate.focus} compactDetails={narratedLayout} narrationFocus={spoken}
    caption={expanded&&!narratedLayout ? undefined : plate.caption} maxHeight={maxHeight} /> : null;
}
