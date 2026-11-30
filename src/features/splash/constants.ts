import { fontSizes } from '@/shared/theme';

/** Globe is sized to roughly the cap height of the "Travel" wordmark (Lobster). */
export const GLOBE_SIZE = Math.round(fontSizes.splashTitle * 0.75);

/**
 * The Rive artboard is 200 wide with the globe 50 wide (the orbit needs the
 * extra room); the SVG fallback icon draws its globe 20 of 24 units wide.
 * The Rive view is sized so both globes come out the same size on screen.
 */
const RIVE_GLOBE_RATIO = 50 / 200;
const SVG_GLOBE_RATIO = 20 / 24;
export function riveViewSize(globeSize: number): number {
  return Math.round((globeSize * SVG_GLOBE_RATIO) / RIVE_GLOBE_RATIO);
}

/** Safety timers: the animation must never keep the user on the splash. */
export const LOAD_TIMEOUT_MS = 2500;
/** The lap is 2.2s long (132 frames at 60fps); this leaves room for slow devices. */
export const FLIGHT_TIMEOUT_MS = 5000;

/** The plane-shaped window grows from the end of the lap until it covers the screen. */
export const REVEAL_DURATION_MS = 800;
/** The wordmark, tagline and globe fade out over this first part of the reveal (0..1). */
export const CONTENT_FADE_END = 0.3;
/** Never stall the reveal on a missing measurement of where the globe is. */
export const MEASURE_TIMEOUT_MS = 150;

/**
 * If the reveal never reports completion (animation cancelled, UI thread hiccup), leave anyway
 * after it should have finished, so the overlay can never block the app for good.
 */
export const REVEAL_SAFETY_MS = MEASURE_TIMEOUT_MS + REVEAL_DURATION_MS + 500;

/** Mask colors: white keeps the splash, black cuts the plane-shaped window. */
export const MASK_KEEP = 'white';
export const MASK_CUT = 'black';

/** Vertical gradient: top-center to bottom-center. */
export const GRADIENT_START = { x: 0.5, y: 0 } as const;
export const GRADIENT_END = { x: 0.5, y: 1 } as const;
