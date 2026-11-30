import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { durations, resolveDuration, springs } from '@/shared/motion/timings';
import { sizes, useTheme } from '@/shared/theme';

import { getDotDelay, getDotTarget } from './dotAnimation';

type ActiveDotProps = { active: boolean };

export function ActiveDot({ active }: ActiveDotProps): React.JSX.Element {
  const { tokens } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(getDotTarget(active));

  useEffect(() => {
    const target = getDotTarget(active);
    if (reduceMotion) {
      scale.value = withTiming(target, { duration: resolveDuration(durations.fast, true) });
    } else if (active) {
      scale.value = withDelay(getDotDelay(true, false), withSpring(target, springs.dot));
    } else {
      scale.value = withTiming(target, { duration: durations.fast });
    }
  }, [active, reduceMotion, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.dot, { backgroundColor: tokens.dot }, style]}
    />
  );
}

const styles = StyleSheet.create({
  dot: {
    width: sizes.activeDot,
    height: sizes.activeDot,
    borderRadius: sizes.activeDot / 2,
  },
});
