export const durations = {
  fast: 150,
  base: 250,
  slow: 400,
} as const;

export const springs = {
  dot: { damping: 9, stiffness: 220, mass: 0.8 },
  iconPop: { damping: 8, stiffness: 260, mass: 0.7 },
  iconLift: { damping: 14, stiffness: 200, mass: 0.9 },
} as const;

/** Returns 0 when the user prefers reduced motion, so animations jump to the end state. */
export function resolveDuration(ms: number, reduceMotion: boolean): number {
  return reduceMotion ? 0 : ms;
}
