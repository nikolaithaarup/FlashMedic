/** Adult teaching example. Volumes are ml per breath; results are litres per minute. */
export function ventilationVolumes(rate: number, tidalVolume: number, deadSpace: number) {
  if ([rate, tidalVolume, deadSpace].some(value => !Number.isFinite(value) || value < 0)) throw new Error("Invalid ventilation input");
  return {
    minute: rate * tidalVolume / 1000,
    alveolar: rate * Math.max(0, tidalVolume - deadSpace) / 1000,
    deadSpace: rate * Math.min(tidalVolume, deadSpace) / 1000,
  };
}
