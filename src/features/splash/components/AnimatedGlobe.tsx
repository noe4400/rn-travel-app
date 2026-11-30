import { Fit, RiveView, useRive, useRiveFile, useRiveTrigger, useViewModelInstance } from '@rive-app/react-native';
import { useEffect, useRef, type Ref } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';

// Relative on purpose: the `@/*` alias maps to `src/*`, so Metro cannot resolve `@/assets/*`.
import splashGlobeFile from '../../../../assets/rive/splash-globe.riv';

import { riveViewSize } from '../constants';
import { Globe } from './Globe';

// splashGlobeFile is built from rive/splash-globe/scene.rml. View model "SplashGlobe":
//   fly  (trigger) we fire it to start the flight
//   done (trigger) the file fires it when the lap has finished (plane back at the orbit start)

type AnimatedGlobeProps = {
  /** The globe's root view, so the splash can find where it is on screen. */
  ref?: Ref<HostInstance>;
  /** Size of the globe icon in the layout; the animation's orbit overflows it. */
  size: number;
  /** Color of the fallback icon shown until the animation is ready (or if it fails). */
  color: string;
  /** Set to true to start the flight. Fires once. */
  fly: boolean;
  onReady: () => void;
  onFailed: () => void;
  onDone: () => void;
};

/**
 * The globe, animated with Rive. Occupies exactly `size` in the layout, so the
 * wordmark never shifts. Shows the static SVG globe until Rive is ready, and
 * keeps showing it if Rive fails.
 */
export function AnimatedGlobe({
  ref,
  size,
  color,
  fly,
  onReady,
  onFailed,
  onDone,
}: AnimatedGlobeProps): React.JSX.Element {
  const { riveFile, error: fileError } = useRiveFile(splashGlobeFile);
  const { instance, error: instanceError } = useViewModelInstance(riveFile, { async: true });
  const { riveViewRef, setHybridRef } = useRive();

  const { trigger: fireFly, error: flyError } = useRiveTrigger('fly', instance, {});
  const { error: doneError } = useRiveTrigger('done', instance, { onTrigger: onDone });

  const viewReady = riveViewRef != null;
  const failed =
    riveViewRef === null || Boolean(fileError ?? instanceError ?? flyError ?? doneError);

  useEffect(() => {
    if (failed) onFailed();
  }, [failed, onFailed]);

  useEffect(() => {
    if (viewReady && instance) onReady();
  }, [viewReady, instance, onReady]);

  const flown = useRef(false);
  useEffect(() => {
    if (!fly || !viewReady || !instance || flown.current) return;
    flown.current = true;
    fireFly();
    // A host-side change only shows once the state machine advances.
    riveViewRef.playIfNeeded();
  }, [fly, viewReady, instance, fireFly, riveViewRef]);

  const viewSize = riveViewSize(size);
  const offset = (size - viewSize) / 2;

  return (
    <View ref={ref} style={{ width: size, height: size }} pointerEvents="none">
      <View style={[StyleSheet.absoluteFill, viewReady && !failed && styles.hidden]}>
        <Globe size={size} color={color} />
      </View>
      {riveFile && instance ? (
        <RiveView
          file={riveFile}
          stateMachineName="Splash"
          dataBind={instance}
          fit={Fit.Contain}
          hybridRef={setHybridRef}
          style={[styles.rive, { width: viewSize, height: viewSize, left: offset, top: offset }]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { opacity: 0 },
  rive: { position: 'absolute' },
});
