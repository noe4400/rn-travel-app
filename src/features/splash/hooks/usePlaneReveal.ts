import { useCallback } from 'react';
import {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { CONTENT_FADE_END, REVEAL_DURATION_MS } from '../constants';
import {
  LAP_END_HEADING,
  planeEndScale,
  planeHolePath,
  planeScaleAt,
  planeStartScale,
  type Point,
} from '../planeHole';

type UsePlaneRevealParams = {
  screenWidth: number;
  screenHeight: number;
  /** Size of the Rive view on screen, so the window starts at the size of the Rive plane. */
  riveViewSize: number;
  /** Called once the window covers the whole screen. */
  onComplete: () => void;
};

type UsePlaneReveal = {
  /** Animated props for the `d` of the mask path that cuts the plane-shaped window. */
  holeProps: ReturnType<typeof useAnimatedProps<{ d: string }>>;
  /** Fades the splash content (wordmark, tagline, globe) while the plane grows. */
  contentStyle: ReturnType<typeof useAnimatedStyle>;
  /** Opens the window at `anchor` (where the plane ended its lap) and grows it. */
  start: (anchor: Point) => void;
};

/** The plane-shaped window that clears the splash. Reanimated drives it on the UI thread. */
export function usePlaneReveal({
  screenWidth,
  screenHeight,
  riveViewSize,
  onComplete,
}: UsePlaneRevealParams): UsePlaneReveal {
  const progress = useSharedValue(0);
  const active = useSharedValue(false);
  const anchorX = useSharedValue(0);
  const anchorY = useSharedValue(0);

  const startScale = planeStartScale(riveViewSize);
  const endScale = planeEndScale(screenWidth, screenHeight);

  const holeProps = useAnimatedProps(() => {
    // Until the reveal starts there is no window at all (an empty path cuts nothing).
    if (!active.get()) return { d: '' };
    const scale = planeScaleAt(progress.get(), startScale, endScale);
    return { d: planeHolePath({ x: anchorX.get(), y: anchorY.get() }, LAP_END_HEADING, scale) };
  });

  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, CONTENT_FADE_END], [1, 0], Extrapolation.CLAMP),
  }));

  const start = useCallback(
    (anchor: Point) => {
      anchorX.set(anchor.x);
      anchorY.set(anchor.y);
      active.set(true);
      progress.set(
        withTiming(
          1,
          { duration: REVEAL_DURATION_MS, easing: Easing.in(Easing.quad) },
          (finished) => {
            if (finished) scheduleOnRN(onComplete);
          },
        ),
      );
    },
    [active, anchorX, anchorY, progress, onComplete],
  );

  return { holeProps, contentStyle, start };
}
