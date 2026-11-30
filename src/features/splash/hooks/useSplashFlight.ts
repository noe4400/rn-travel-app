import { useCallback, useEffect, useRef, useState } from 'react';

import { useReduceMotion } from '@/shared/motion';

import { FLIGHT_TIMEOUT_MS, LOAD_TIMEOUT_MS } from '../constants';
import { decideFlightAction, type RiveStatus } from '../splashFlight';

type UseSplashFlightParams = {
  /** The app has everything it needs to leave the splash. */
  appReady: boolean;
  /** Called exactly once, when the splash can be removed from the screen. */
  onFinish: () => void;
};

type UseSplashFlight = {
  /** True while the plane should be flying its lap. Pass to `AnimatedGlobe`. */
  flying: boolean;
  /** True once the lap is done: time to grow the plane and clear the splash. */
  revealing: boolean;
  onRiveReady: () => void;
  onRiveFailed: () => void;
  onRiveDone: () => void;
  /** The reveal has covered the screen. Removes the splash. */
  onRevealed: () => void;
};

/**
 * Runs the splash: waits for readiness, starts the lap, then either reveals
 * (lap done) or leaves straight away (reduced motion, failure, timeout).
 * Calls `onFinish` once.
 */
export function useSplashFlight({ appReady, onFinish }: UseSplashFlightParams): UseSplashFlight {
  const reduceMotion = useReduceMotion();
  const [rive, setRive] = useState<RiveStatus>('loading');
  const [done, setDone] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const action = decideFlightAction({ appReady, reduceMotion, rive, done, timedOut });
  const flying = action === 'fly';
  const revealing = action === 'reveal';

  const finished = useRef(false);
  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  const finishOnce = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onFinishRef.current();
  }, []);

  useEffect(() => {
    if (action === 'finish') finishOnce();
  }, [action, finishOnce]);

  // One safety timer per step: loading, then flying. The animation must never trap the user here.
  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), flying ? FLIGHT_TIMEOUT_MS : LOAD_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, [flying]);

  const onRiveReady = useCallback(() => setRive('ready'), []);
  const onRiveFailed = useCallback(() => setRive('failed'), []);
  const onRiveDone = useCallback(() => setDone(true), []);

  return { flying, revealing, onRiveReady, onRiveFailed, onRiveDone, onRevealed: finishOnce };
}
