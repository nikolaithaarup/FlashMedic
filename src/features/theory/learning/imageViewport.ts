/** Positions in lesson metadata are percentages of the complete original.
 * Render the image and project the targets from this same rectangle. Only
 * the viewport clips, so zooming never stretches the anatomical artwork. */
export type Point = { x: number; y: number };
type Size = { width: number; height: number };
export type ImageView = { zoom: number; center: Point };
export const wholeImage: ImageView = { zoom: 1, center: { x: 50, y: 50 } };
export const maxZoom = 4;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function imageBox(source: Size, width: number, maxHeight: number) {
  const scale = Math.min(width / source.width, maxHeight / source.height);
  const height = source.height * scale;
  return { width, height, imageWidth: source.width * scale };
}
type Box = ReturnType<typeof imageBox>;

export function imageFrame(box: Box, view: ImageView) {
  const zoom = clamp(view.zoom, 1, maxZoom);
  const width = box.imageWidth * zoom;
  const height = box.height * zoom;
  const offset = (space: number, length: number, center: number) => length <= space
    ? (space - length) / 2
    : clamp(space / 2 - length * center / 100, space - length, 0);
  const left = offset(box.width, width, view.center.x);
  const top = offset(box.height, height, view.center.y);
  return { left, top, width, height };
}
type Frame = ReturnType<typeof imageFrame>;

/** Frame the highlighted group with context on every side. A manual zoom of
 * one is always an overview. Never use an assessment answer as a crop hint. */
export function focusImage(box: Box, points: readonly Point[], preferredZoom?: number): ImageView {
  if (!points.length) return wholeImage;
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  const natural = points.length === 1 ? 1.8 : points.length === 2 ? 1.65 : points.length === 3 ? 1.4 : 1;
  const desired = preferredZoom ?? natural;
  const fit = Math.min(
    (box.width - 44) / (box.imageWidth * (right - left) / 100 || 1),
    (box.height - 44) / (box.height * (bottom - top) / 100 || 1),
  );
  const zoom = Math.min(desired, fit, maxZoom);
  if (!Number.isFinite(zoom) || zoom < 1.12) return wholeImage;
  return { zoom, center: { x: (left + right) / 2, y: (top + bottom) / 2 } };
}

/** Pan relative to the visible window, starting at its actual (clamped)
 * centre. This makes the first button press work even at an image edge. */
export function panImage(box: Box, view: ImageView, dx: number, dy: number): ImageView {
  const frame = imageFrame(box, view);
  return { zoom: view.zoom, center: {
    x: ((.5 + dx) * box.width - frame.left) / frame.width * 100,
    y: ((.5 + dy) * box.height - frame.top) / frame.height * 100,
  } };
}

export const markerSize = 44;
const half = markerSize / 2;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
function segmentDistance(p: Point, a: Point, b: Point) {
  const x = b.x - a.x, y = b.y - a.y;
  const ratio = clamp(((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1), 0, 1);
  return Math.hypot(p.x - a.x - x * ratio, p.y - a.y - y * ratio);
}
function sideOfLine(a: Point, b: Point, p: Point) {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

type Target = { index: number; anchor: Point };
type Pin = Target & { button: Point; diameter: number };
const directions = Array.from({ length: 16 }, (_, i) => ({
  x: Math.cos(i * Math.PI / 8), y: Math.sin(i * Math.PI / 8),
}));

/** Give badges their own 44 pt hit areas beside (never over) the precise
 * source points. Prefer short outward leaders and avoid crossing other
 * markers or leaders. Preserve each original index when panning off-screen. */
export function placePins(box: Box, frame: Frame, regions: readonly Point[], avoid: readonly Point[] = []): Pin[] {
  const targets = regions.map((r, index) => ({ index, anchor: {
    x: frame.left + r.x * frame.width / 100,
    y: frame.top + r.y * frame.height / 100,
  } })).filter(({ anchor: p }) => p.x >= 0 && p.x <= box.width && p.y >= 0 && p.y <= box.height);
  // Start at the most constrained edge. Letter order stays fixed.
  const edge = ({ anchor: p }: Target) => Math.min(p.x, p.y, box.width - p.x, box.height - p.y);
  targets.sort((a, b) => edge(a) - edge(b));
  const placed: Pin[] = [];
  for (const target of targets) {
    const { anchor } = target;
    let best = Infinity;
    let button = anchor;
    const candidate = (x: number, y: number) => {
      const p = { x: clamp(x, half, box.width - half), y: clamp(y, half, box.height - half) };
      const length = distance(p, anchor);
      if (length < 27 || placed.some(pin =>
        Math.abs(pin.button.x - p.x) < markerSize && Math.abs(pin.button.y - p.y) < markerSize)) return;
      let cost = length + Math.min(Math.abs(p.x - anchor.x), Math.abs(p.y - anchor.y)) * .2;
      if ((p.x - anchor.x) * (anchor.x - box.width / 2) + (p.y - anchor.y) * (anchor.y - box.height / 2) < 0) cost += 14;
      for (const tap of avoid) cost += Math.max(0, 31 - distance(p, tap)) * 150;
      for (const other of targets) if (other !== target) {
        cost += Math.max(0, 28 - distance(p, other.anchor)) * 100;
        cost += Math.max(0, 10 - segmentDistance(other.anchor, anchor, p)) * 8;
      }
      for (const other of placed) {
        cost += Math.max(0, 23 - segmentDistance(other.button, anchor, p)) * 10;
        cost += Math.max(0, 23 - segmentDistance(p, other.anchor, other.button)) * 10;
        if (sideOfLine(anchor, p, other.anchor) * sideOfLine(anchor, p, other.button) < 0 &&
          sideOfLine(other.anchor, other.button, anchor) * sideOfLine(other.anchor, other.button, p) < 0) cost += 140;
      }
      if (cost < best) { best = cost; button = p; }
    };
    for (const radius of [34, 46, 60, 78, 100, 126]) {
      for (const dir of directions) candidate(anchor.x + dir.x * radius, anchor.y + dir.y * radius);
      if (best < radius) break;
    }
    // A very small viewport might leave no room. A letter remains selectable
    // through the alternative buttons below, without covering a second pin.
    if (!Number.isFinite(best)) continue;
    const nearest = Math.min(...targets.filter(t => t !== target).map(t => distance(t.anchor, anchor)));
    placed.push({ ...target, button, diameter: clamp(nearest - 1, 4, 10) });
  }
  return placed.sort((a, b) => a.index - b.index);
}
