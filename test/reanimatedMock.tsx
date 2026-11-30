/**
 * Jest stand-in for the parts of `react-native-reanimated` the app uses (mapped in jest.config.js).
 * Everything runs on one thread and animations jump straight to their end value,
 * calling their completion callback, so tests can check what happens when an animation ends.
 */
import { useState, type ComponentType } from 'react';
import { View } from 'react-native';

/** Lets a test decide when `withTiming` completes, instead of at once. */
export const reanimatedMock = {
  holdCompletion: false,
  held: [] as ((finished: boolean) => void)[],
  /** Completes every animation that was being held. */
  finishHeld(finished = true): void {
    const callbacks = reanimatedMock.held;
    reanimatedMock.held = [];
    callbacks.forEach((callback) => callback(finished));
  },
  reset(): void {
    reanimatedMock.holdCompletion = false;
    reanimatedMock.held = [];
  },
};

type SharedValue<T> = { get: () => T; set: (value: T) => void; value: T };

function createSharedValue<T>(initial: T): SharedValue<T> {
  let current = initial;
  return {
    get: () => current,
    set: (value) => {
      current = value;
    },
    get value() {
      return current;
    },
    set value(next: T) {
      current = next;
    },
  };
}

export function useSharedValue<T>(initial: T): SharedValue<T> {
  // The lazy initializer runs once, so the value keeps its identity across renders.
  const [shared] = useState(() => createSharedValue(initial));
  return shared;
}

/** Evaluated on each render, like the real hook's first run. */
export function useAnimatedProps<T>(updater: () => T): T {
  return updater();
}

export function useAnimatedStyle<T>(updater: () => T): T {
  return updater();
}

export function withTiming<T>(
  toValue: T,
  _config?: unknown,
  callback?: (finished: boolean) => void,
): T {
  if (callback) {
    if (reanimatedMock.holdCompletion) reanimatedMock.held.push(callback);
    else callback(true);
  }
  return toValue;
}

export const Easing = {
  in: (easing: (t: number) => number) => easing,
  quad: (t: number) => t * t,
};

export const Extrapolation = { CLAMP: 'clamp' } as const;

export function interpolate(
  input: number,
  inputRange: readonly [number, number],
  outputRange: readonly [number, number],
): number {
  const [inStart, inEnd] = inputRange;
  const [outStart, outEnd] = outputRange;
  const t = Math.min(1, Math.max(0, (input - inStart) / (inEnd - inStart)));
  return outStart + t * (outEnd - outStart);
}

type WithAnimatedProps = { animatedProps?: Record<string, unknown> };

/** Applies `animatedProps` as plain props, which is what the real one does on every frame. */
export function createAnimatedComponent<P extends object>(
  Component: ComponentType<P>,
): ComponentType<P & WithAnimatedProps> {
  function AnimatedComponent({ animatedProps, ...props }: P & WithAnimatedProps): React.JSX.Element {
    return <Component {...(props as P)} {...(animatedProps as Partial<P>)} />;
  }
  return AnimatedComponent;
}

const Animated = { View, createAnimatedComponent };
export default Animated;
