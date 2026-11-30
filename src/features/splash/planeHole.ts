/**
 * Geometry for the splash exit: a plane-shaped window that opens where the Rive
 * plane ends its lap and grows until it covers the whole screen.
 *
 * The numbers mirror rive/splash-globe/scene.rml; if the scene changes, change them together.
 * Pure functions marked as worklets so Reanimated can run them on the UI thread every frame.
 */

export type Point = { x: number; y: number };

/** "Plane Path" vertices in the scene, in plane-local units. Nose points along +x. */
const PLANE_POINTS: readonly Point[] = [
  { x: 9, y: 0 },
  { x: -6, y: 6 },
  { x: -2.5, y: 0 },
  { x: -6, y: -6 },
];

const ARTBOARD_SIZE = 200;
/** Where the plane is when the lap ends (= the orbit's start), from the artboard centre, in artboard units. */
const LAP_END_OFFSET: Point = { x: -13.92, y: -28.81 };
/** Direction the plane is heading at that point: the orbit's tilt, in radians. */
export const LAP_END_HEADING = -0.45;
/** Scale of the plane in the scene at the end of the lap (it is on the back of the orbit, so smaller). */
const LAP_END_PLANE_SCALE = 0.75;

/** Screen position of the plane when the lap ends. */
export function planeAnchor(globeCenter: Point, riveViewSize: number): Point {
  const unit = riveViewSize / ARTBOARD_SIZE;
  return {
    x: globeCenter.x + LAP_END_OFFSET.x * unit,
    y: globeCenter.y + LAP_END_OFFSET.y * unit,
  };
}

/** Screen pixels per plane-local unit at the start of the reveal: matches the Rive plane exactly. */
export function planeStartScale(riveViewSize: number): number {
  return (riveViewSize / ARTBOARD_SIZE) * LAP_END_PLANE_SCALE;
}

/**
 * Scale at which the window covers the whole screen wherever it starts.
 * The notch at the plane's tail is 2.5 units behind the anchor, so the notch must
 * land beyond the farthest screen corner: scale >= diagonal / 2.5. The factor adds margin.
 */
export function planeEndScale(screenWidth: number, screenHeight: number): number {
  return Math.hypot(screenWidth, screenHeight) * 0.5;
}

/** Grows at a constant rate (doubling every so often), which reads as steady approach. */
export function planeScaleAt(progress: number, start: number, end: number): number {
  'worklet';
  return start * Math.pow(end / start, progress);
}

/** SVG path of the plane at `anchor`, turned by `heading` radians, `scale` pixels per unit. */
export function planeHolePath(anchor: Point, heading: number, scale: number): string {
  'worklet';
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);
  let d = '';
  for (let i = 0; i < PLANE_POINTS.length; i++) {
    const p = PLANE_POINTS[i];
    const x = anchor.x + (p.x * cos - p.y * sin) * scale;
    const y = anchor.y + (p.x * sin + p.y * cos) * scale;
    d += (i === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2) + ' ';
  }
  return d + 'Z';
}
