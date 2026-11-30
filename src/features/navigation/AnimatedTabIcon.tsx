import { useEffect, useRef, type ReactNode } from 'react';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { durations, resolveDuration, springs } from '@/shared/motion/timings';
import { sizes } from '@/shared/theme';

import { getIconLift } from './dotAnimation';

type AnimatedTabIconProps = { active: boolean; children: ReactNode };

/** Squashes then springs the icon back up when selected, and keeps it lifted while active. */
export function AnimatedTabIcon({ active, children }: AnimatedTabIconProps): React.JSX.Element {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const lift = useSharedValue(getIconLift(active, sizes.tabIconLift));
  const wasActive = useRef(active);

  useEffect(() => {
    const target = getIconLift(active, sizes.tabIconLift);
    const justSelected = active && !wasActive.current;
    wasActive.current = active;
    if (reduceMotion) {
      lift.value = withTiming(target, { duration: resolveDuration(durations.fast, true) });
      return;
    }
    lift.value = withSpring(target, springs.iconLift);
    // Pop only on a real inactive -> active change, never on first render.
    if (justSelected) {
      scale.value = withSequence(
        withTiming(sizes.tabIconSquash, { duration: durations.fast / 2 }),
        withSpring(1, springs.iconPop),
      );
    }
  }, [active, reduceMotion, lift, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.value }, { scale: scale.value }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}
