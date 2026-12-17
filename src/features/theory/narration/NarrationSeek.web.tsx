import React from "react";
import { Typography } from "../../../../constants/theme";
import type { NarrationSeekProps } from "./NarrationSeek";
export default function NarrationSeek({ currentTime, duration, onSeek, disabled }: NarrationSeekProps) {
  return <input type="range" aria-label="Placering i fortællingen" aria-valuetext={`${Math.floor(currentTime)} af ${Math.ceil(duration)} sekunder`}
    min={0} max={Math.max(duration, .1)} step={.1} value={currentTime} disabled={disabled}
    onChange={event => onSeek(Number(event.currentTarget.value))}
    style={{ width: "100%", minWidth: 0, height: 44, margin: 0, accentColor: "#5eead4", fontFamily: Typography.families.sans }} />;
}
