export const durations = {
  fast: 150,
  base: 250,
  slow: 400,
} as const;

export const springs = {
  dot: { damping: 15, stiffness: 180, mass: 1 },
} as const;

/** Returns 0 when the user prefers reduced motion, so animations jump to the end state. */
export function resolveDuration(ms: number, reduceMotion: boolean): number {
  return reduceMotion ? 0 : ms;
}
