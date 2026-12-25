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
  function play(url: string, heard: () => void) {
    release();
    const media = create();
    active = media;
    let notified = false;
    let lastTime = -1;
    const valid = () => active === media;
    const fail = () => { if (valid()) stop("error"); };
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
      // A load request, network error or instantaneous tap is not a listen.
      if (!notified && media.currentTime >= 0.4) {
        notified = true;
        heard();
      }
    };
    media.addEventListener("playing", tick);
    media.addEventListener("timeupdate", tick);
    media.addEventListener("waiting", pending);
    media.addEventListener("error", fail);
    media.addEventListener("pause", () => { if (valid() && !media.ended) interrupt(); });
    media.addEventListener("ended", () => {
      if (!valid()) return;
      if (!notified && media.currentTime >= 0.4) heard();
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
