export type RiveStatus = 'loading' | 'ready' | 'failed';

export type FlightInput = {
  /** The app has everything it needs to leave the splash. */
  appReady: boolean;
  /** `null` until the OS has said whether reduced motion is on. */
  reduceMotion: boolean | null;
  rive: RiveStatus;
  /** The animation reported `done`: the plane finished its lap. */
  done: boolean;
  /** The safety timer for the current step ran out. */
  timedOut: boolean;
};

export type FlightAction = 'wait' | 'fly' | 'reveal' | 'finish';

/**
 * What the splash should do right now. Pure so the "never get stuck" rules are
 * testable without React or Rive:
 * - reveal (the plane grows to clear the splash) once the lap is done, whatever the timers say
 * - finish straight away when a step timed out (the animation never blocks the app)
 * - otherwise wait until the app is ready
 * - finish straight away for reduced motion, or when the animation could not load
 * - fly while the animation is ready and has not finished
 */
export function decideFlightAction(input: FlightInput): FlightAction {
  if (input.done) return 'reveal';
  if (input.timedOut) return 'finish';
  if (!input.appReady || input.reduceMotion === null) return 'wait';
  if (input.reduceMotion || input.rive === 'failed') return 'finish';
  if (input.rive === 'ready') return 'fly';
  return 'wait';
}
