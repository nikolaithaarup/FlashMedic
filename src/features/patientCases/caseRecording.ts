import type { CaseSegment } from './caseJourney';

type Recording = { text: string; url: string };
// Intentionally empty. Only reviewed, versioned media belongs here.
// No generated speech, network probing, text submission or answer callbacks.
const approved: Readonly<Record<string, Recording>> = {};
export function clipFor(segment: CaseSegment | undefined, assets = approved) {
  if (!segment) return undefined;
  const entry = assets[segment.assetId];
  return entry?.text === segment.text ? entry.url : undefined;
}

type Clip = Pick<
  HTMLAudioElement,
  'play' | 'pause' | 'currentTime' | 'removeAttribute' | 'load' | 'onerror' | 'onended'
>;
export function casePlayback(create: (url: string) => Clip, notify: (state: 'playing' | 'idle' | 'error') => void) {
  let active: Clip | undefined;
  function stop() {
    const old = active;
    active = undefined;
    if (!old) return;
    old.onerror = null;
    old.onended = null;
    old.pause();
    old.removeAttribute('src');
    old.load();
  }
  function play(url: string) {
    stop();
    try {
      const clip = create(url);
      active = clip;
      const finish = (state: 'idle' | 'error') => {
        if (active === clip) {
          stop();
          notify(state);
        }
      };
      clip.onended = () => finish('idle');
      clip.onerror = () => finish('error');
      notify('playing');
      void clip.play().catch(() => finish('error'));
    } catch {
      stop();
      notify('error');
    }
  }
  return { play, stop };
}
