import { durations } from '@/shared/motion/timings';

import { getDotDelay, getDotTarget, getIconLift } from './dotAnimation';

describe('getDotTarget', () => {
  it('is 1 when active and 0 otherwise', () => {
    expect(getDotTarget(true)).toBe(1);
    expect(getDotTarget(false)).toBe(0);
  });
});

describe('getDotDelay', () => {
  it('makes the incoming dot wait for the outgoing one to shrink', () => {
    expect(getDotDelay(true, false)).toBe(durations.fast);
  });

  it('never delays the outgoing dot', () => {
    expect(getDotDelay(false, false)).toBe(0);
  });

  it('has no delay under reduced motion', () => {
    expect(getDotDelay(true, true)).toBe(0);
  });
});

describe('getIconLift', () => {
  it('lifts the icon up while active and rests at zero otherwise', () => {
    expect(getIconLift(true, 3)).toBe(-3);
    expect(getIconLift(false, 3)).toBe(0);
  });
});
