import { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, Text, useWindowDimensions, View, type HostInstance } from 'react-native';
import Animated, { createAnimatedComponent } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Mask, Path, Rect, Stop } from 'react-native-svg';

import { strings } from '@/shared/i18n/strings';
import { fontFamilies, fontSizes, spacing, useTheme } from '@/shared/theme';

import { AnimatedGlobe } from './components/AnimatedGlobe';
import {
  GLOBE_SIZE,
  GRADIENT_END,
  GRADIENT_START,
  MASK_CUT,
  MASK_KEEP,
  MEASURE_TIMEOUT_MS,
  REVEAL_SAFETY_MS,
  riveViewSize,
} from './constants';
import { usePlaneReveal } from './hooks/usePlaneReveal';
import { useSplashFlight } from './hooks/useSplashFlight';
import { planeAnchor, type Point } from './planeHole';

const AnimatedPath = createAnimatedComponent(Path);

const GRADIENT_ID = 'splashGradient';
const MASK_ID = 'splashMask';

type SplashScreenProps = {
  /** Everything the app needs before leaving the splash has loaded. Defaults to true. */
  ready?: boolean;
  /** Called once, when the splash has cleared the screen and can be unmounted. */
  onFinish: () => void;
};

/**
 * The splash, drawn as an overlay above the app. The plane flies its lap around
 * the globe, then a plane-shaped window grows from where it ended until it
 * covers the screen, uncovering the app underneath.
 */
export function SplashScreen({ ready = true, onFinish }: SplashScreenProps): React.JSX.Element {
  const { tokens } = useTheme();
  const { width, height } = useWindowDimensions();
  const globeRef = useRef<HostInstance>(null);

  const { flying, revealing, onRiveReady, onRiveFailed, onRiveDone, onRevealed } = useSplashFlight({
    appReady: ready,
    onFinish,
  });

  const globeViewSize = riveViewSize(GLOBE_SIZE);
  const { holeProps, contentStyle, start } = usePlaneReveal({
    screenWidth: width,
    screenHeight: height,
    riveViewSize: globeViewSize,
    onComplete: onRevealed,
  });

  const revealStarted = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const beginReveal = useCallback(() => {
    // Once only, even if the window size changes while revealing.
    if (revealStarted.current) return;
    revealStarted.current = true;

    let opened = false;
    const open = (globeCenter: Point): void => {
      if (opened) return;
      opened = true;
      start(planeAnchor(globeCenter, globeViewSize));
    };
    globeRef.current?.measureInWindow((x, y, w, h) => open({ x: x + w / 2, y: y + h / 2 }));
    timers.current.push(
      // If the measurement never comes back, open from the screen centre rather than stall.
      setTimeout(() => open({ x: width / 2, y: height / 2 }), MEASURE_TIMEOUT_MS),
      // If the reveal never reports completion, leave anyway: the overlay must not block the app.
      setTimeout(onRevealed, REVEAL_SAFETY_MS),
    );
  }, [start, globeViewSize, width, height, onRevealed]);

  useEffect(() => {
    if (revealing) beginReveal();
  }, [revealing, beginReveal]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient
            id={GRADIENT_ID}
            x1={GRADIENT_START.x}
            y1={GRADIENT_START.y}
            x2={GRADIENT_END.x}
            y2={GRADIENT_END.y}>
            <Stop offset={0} stopColor={tokens.gradientStart} />
            <Stop offset={1} stopColor={tokens.gradientEnd} />
          </LinearGradient>
          <Mask id={MASK_ID} x={0} y={0} width={width} height={height} maskUnits="userSpaceOnUse">
            <Rect x={0} y={0} width={width} height={height} fill={MASK_KEEP} />
            <AnimatedPath animatedProps={holeProps} fill={MASK_CUT} />
          </Mask>
        </Defs>
        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill={`url(#${GRADIENT_ID})`}
          mask={`url(#${MASK_ID})`}
        />
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, styles.content, contentStyle]} pointerEvents="none">
        <View style={styles.wordmarkRow}>
          <Text style={[styles.title, { color: tokens.textOnPhoto }]}>{strings.splash.title}</Text>
          <AnimatedGlobe
            ref={globeRef}
            size={GLOBE_SIZE}
            color={tokens.textOnPhoto}
            fly={flying}
            onReady={onRiveReady}
            onFailed={onRiveFailed}
            onDone={onRiveDone}
          />
        </View>
        <Text style={[styles.tagline, { color: tokens.textOnPhoto }]}>
          {strings.splash.tagline}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontFamily: fontFamilies.lobster,
    fontSize: fontSizes.splashTitle,
  },
  tagline: {
    fontFamily: fontFamilies.robotoMedium,
    fontSize: fontSizes.splashTagline,
    textAlign: 'center',
  },
});
