export type Playback = {
  status: "idle" | "loading" | "playing" | "ended" | "error" | "interrupted";
  fraction: number;
};
export const initialPlayback: Playback = { status: "idle", fraction: 0 };

// A fresh element per request lets us disregard delayed media events even on a
// rapid A → B → A switch. Start directly in the tap handler for mobile Safari.
export function createPlayer(update: (state: Playback) => void, create = () => new Audio(), timeout = 15000) {
  let active: HTMLAudioElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function release() {
    clearTimeout(timer);
    const previous = active;
    active = undefined;
    if (!previous) return;
    previous.pause();
    previous.removeAttribute("src");
    previous.load();
  }
  function stop(status: Playback["status"] = "idle") {
    release();
    update({ status, fraction: status === "ended" ? 1 : 0 });
  }
  function interrupt() {
    if (active) stop("interrupted");
  }
  function play(url: string, heard: () => void, requiredSeconds?: number) {
    release();
    const media = create();
    active = media;
    let notified = false;
    let lastTime = -1;
    const valid = () => active === media;
    const fail = () => { if (valid()) stop("error"); };
    const checkListen = () => {
      if (!valid() || notified || media.seeking || media.muted || media.volume === 0) return;
      const target = requiredSeconds ?? media.duration;
      if (!Number.isFinite(target) || target <= 0 || media.currentTime < target) return;
      // Check the uninterrupted prefix of this element's played ranges. Seeking
      // past an unheard portion, waiting for data or replaying a fragment cannot
      // contribute elapsed time. The 50 ms tolerance covers decoder startup.
      const played = media.played;
      if (!played?.length || played.start(0) > 0.05 || played.end(0) < target) return;
      notified = true;
      heard();
    };
    const pending = () => {
      if (!valid()) return;
      clearTimeout(timer);
      timer = setTimeout(fail, timeout);
      update({ status: "loading", fraction: 0 });
    };
    const tick = () => {
      if (!valid() || media.paused) return;
      if (media.currentTime === lastTime) return;
      lastTime = media.currentTime;
      clearTimeout(timer);
      timer = setTimeout(fail, timeout);
      const fraction = Number.isFinite(media.duration) && media.duration > 0 ? media.currentTime / media.duration : 0;
      update({ status: "playing", fraction: Math.min(1, fraction) });
      checkListen();
    };
    media.addEventListener("playing", tick);
    media.addEventListener("timeupdate", tick);
    media.addEventListener("waiting", pending);
    media.addEventListener("error", fail);
    media.addEventListener("seeking", () => { if (valid()) interrupt(); });
    media.addEventListener("volumechange", () => {
      if (valid() && (media.muted || media.volume === 0)) interrupt();
    });
    media.addEventListener("pause", () => { if (valid() && !media.ended) interrupt(); });
    media.addEventListener("ended", () => {
      if (!valid()) return;
      checkListen();
      if (valid()) stop("ended");
    });
    pending();
    try {
      media.src = url;
      void media.play().catch(fail);
    } catch { fail(); }
  }
  return { play, stop, interrupt, dispose: release };
}
