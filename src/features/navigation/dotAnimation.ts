import { durations, resolveDuration } from '@/shared/motion/timings';

/** Dot scale the tab should settle at. */
export function getDotTarget(active: boolean): 0 | 1 {
  return active ? 1 : 0;
}

/**
 * Delay before a dot starts animating. The incoming dot waits for the outgoing
 * one to shrink, so the two never overlap and the dot never appears to slide.
 */
export function getDotDelay(active: boolean, reduceMotion: boolean): number {
  return active ? resolveDuration(durations.fast, reduceMotion) : 0;
}

/** Vertical offset of a tab icon: lifted (negative) while active, resting otherwise. */
export function getIconLift(active: boolean, lift: number): number {
  return active ? -lift : 0;
}
