/**
 * Jest stand-in for `@rive-app/react-native` (mapped in jest.config.js).
 * The real module is native; tests drive the splash through this controllable fake.
 */
import { View } from 'react-native';

type TriggerHandler = () => void;

export const riveMock = {
  /** Triggers the app has fired, in order. */
  fired: [] as string[],
  playIfNeeded: jest.fn(),
  config: { fileError: false, neverReady: false },
  doneHandler: null as TriggerHandler | null,
  /** Pretend the state machine fired `done`. */
  emitDone(): void {
    riveMock.doneHandler?.();
  },
  reset(): void {
    riveMock.fired = [];
    riveMock.playIfNeeded.mockClear();
    riveMock.config = { fileError: false, neverReady: false };
    riveMock.doneHandler = null;
  },
};

// Stable identities, as the real hooks provide, so effects do not re-run every render.
const file = {};
const instance = {};
const viewRef = { playIfNeeded: () => riveMock.playIfNeeded() };
const hybridRef = { f: () => {} };

export const Fit = { Contain: 'contain' };

export function useRiveFile(): { riveFile: object | null | undefined; isLoading: boolean; error: Error | null } {
  return riveMock.config.fileError
    ? { riveFile: null, isLoading: false, error: new Error('mock file error') }
    : { riveFile: file, isLoading: false, error: null };
}

export function useViewModelInstance(source: object | null | undefined): {
  instance: object | undefined;
  isLoading: boolean;
  error: Error | null;
} {
  return { instance: source ? instance : undefined, isLoading: !source, error: null };
}

export function useRive(): {
  riveViewRef: typeof viewRef | undefined;
  setHybridRef: typeof hybridRef;
} {
  return { riveViewRef: riveMock.config.neverReady ? undefined : viewRef, setHybridRef: hybridRef };
}

export function useRiveTrigger(
  path: string,
  _instance: object | undefined,
  params?: { onTrigger?: TriggerHandler },
): { trigger: () => void; error: Error | null } {
  if (path === 'done') riveMock.doneHandler = params?.onTrigger ?? null;
  return { trigger: () => riveMock.fired.push(path), error: null };
}

export function RiveView(): React.JSX.Element {
  return <View testID="rive-view" />;
}
