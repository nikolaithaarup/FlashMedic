export const HEART_STAGE_IDS = ["overview", "sinus", "atria", "av", "his", "branches", "purkinje", "contraction"] as const;
export type HeartStageId = typeof HEART_STAGE_IDS[number];

export type NarrationStage = {
  id: HeartStageId;
  title: string;
  takeaway: string;
  /** Exact spoken words. This also supplies the full transcript. */
  transcript: string;
};

export type NarrationCue = {
  id: string;
  stage: HeartStageId;
  start: number;
  end: number;
  text: string;
};

/** Seconds must be measured against the actual, approved audio asset. */
export type AlignedNarrationCueMap = {
  schemaVersion: 1;
  scriptVersion: string;
  audioVersion: string;
  alignment: "verified-against-audio";
  duration: number;
  cues: readonly NarrationCue[];
};

export type NarrationSource = { url: string; cueMap: AlignedNarrationCueMap };
/** Called only after an explicit request to play. Never persist a signed URL. */
export type NarrationSourceResolver = () => Promise<NarrationSource>;

export type NarrationState = {
  mode: "silent" | "audio";
  status: "idle" | "loading" | "playing" | "paused" | "ended" | "error";
  stage: HeartStageId;
  caption: string;
  currentTime: number;
  duration: number;
  playbackRate: number;
  error?: string;
};

export type NarrationController = {
  getSnapshot: () => NarrationState;
  subscribe: (listener: () => void) => () => void;
  play: () => Promise<void>;
  pause: () => void;
  replay: () => Promise<void>;
  seek: (seconds: number) => void;
  setPlaybackRate: (rate: number) => void;
  goToStage: (stage: HeartStageId) => void;
  useSilentMode: () => void;
  dispose: () => void;
};
