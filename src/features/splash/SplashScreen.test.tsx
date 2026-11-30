import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Dimensions } from 'react-native';

import { reanimatedMock } from '../../../test/reanimatedMock';
import { riveMock } from '../../../test/riveMock';
import { strings } from '@/shared/i18n/strings';
import { ThemeProvider } from '@/shared/theme';

import { FLIGHT_TIMEOUT_MS, LOAD_TIMEOUT_MS, MEASURE_TIMEOUT_MS, REVEAL_SAFETY_MS } from './constants';
import { SplashScreen } from './SplashScreen';

function renderSplash(onFinish: () => void, ready = true): ReturnType<typeof render> {
  return render(
    <ThemeProvider>
      <SplashScreen ready={ready} onFinish={onFinish} />
    </ThemeProvider>,
  );
}

beforeEach(() => {
  jest.useFakeTimers();
  riveMock.reset();
  reanimatedMock.reset();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('SplashScreen', () => {
  it('shows the wordmark and the tagline', async () => {
    await renderSplash(jest.fn());

    expect(screen.getByText(strings.splash.title)).toBeTruthy();
    expect(screen.getByText(strings.splash.tagline)).toBeTruthy();
  });

  it('starts the flight when ready, and does not leave while the plane is still flying', async () => {
    const onFinish = jest.fn();
    await renderSplash(onFinish);

    expect(riveMock.fired).toEqual(['fly']);
    expect(riveMock.playIfNeeded).toHaveBeenCalled();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('leaves only once the reveal reports it has covered the screen', async () => {
    reanimatedMock.holdCompletion = true;
    const onFinish = jest.fn();
    await renderSplash(onFinish);

    // The lap ends and the reveal opens, but the plane is still growing: the splash stays.
    await act(async () => riveMock.emitDone());
    await act(async () => jest.advanceTimersByTime(MEASURE_TIMEOUT_MS));
    expect(reanimatedMock.held).toHaveLength(1);
    expect(onFinish).not.toHaveBeenCalled();

    // The window covers the screen: the splash is removed, once.
    await act(async () => reanimatedMock.finishHeld());
    expect(onFinish).toHaveBeenCalledTimes(1);

    // The safety net firing later must not report a second finish.
    await act(async () => jest.advanceTimersByTime(REVEAL_SAFETY_MS));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('opens the reveal only once, even if the window is resized while it runs', async () => {
    reanimatedMock.holdCompletion = true;
    await renderSplash(jest.fn());

    await act(async () => riveMock.emitDone());
    await act(async () => jest.advanceTimersByTime(MEASURE_TIMEOUT_MS));
    expect(reanimatedMock.held).toHaveLength(1);

    // A resize (split screen, rotation) changes width and height, which re-creates the reveal callback.
    await act(async () => {
      Dimensions.set({ window: { width: 500, height: 900, scale: 2, fontScale: 1 } });
    });
    await act(async () => jest.advanceTimersByTime(MEASURE_TIMEOUT_MS * 4));

    expect(reanimatedMock.held).toHaveLength(1);
  });

  it('stops its timers when the splash unmounts mid-reveal', async () => {
    reanimatedMock.holdCompletion = true;
    const onFinish = jest.fn();
    const { unmount } = await renderSplash(onFinish);

    await act(async () => riveMock.emitDone());
    await unmount();
    await act(async () => jest.advanceTimersByTime(REVEAL_SAFETY_MS));

    expect(onFinish).not.toHaveBeenCalled();
  });

  it('leaves anyway if the reveal never reports completion', async () => {
    reanimatedMock.holdCompletion = true;
    const onFinish = jest.fn();
    await renderSplash(onFinish);

    await act(async () => riveMock.emitDone());
    await act(async () => jest.advanceTimersByTime(REVEAL_SAFETY_MS - 1));
    expect(onFinish).not.toHaveBeenCalled();

    await act(async () => jest.advanceTimersByTime(1));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('does not start the flight until the app is ready', async () => {
    const onFinish = jest.fn();
    await renderSplash(onFinish, false);

    expect(riveMock.fired).toEqual([]);
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('skips the flight and leaves right away with reduced motion', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    const onFinish = jest.fn();
    await renderSplash(onFinish);

    expect(riveMock.fired).toEqual([]);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('leaves right away, keeping the static globe, when the animation fails to load', async () => {
    riveMock.config.fileError = true;
    const onFinish = jest.fn();
    await renderSplash(onFinish);

    expect(riveMock.fired).toEqual([]);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('leaves after the load timeout if the animation never becomes ready', async () => {
    riveMock.config.neverReady = true;
    const onFinish = jest.fn();
    await renderSplash(onFinish);
    expect(onFinish).not.toHaveBeenCalled();

    await act(async () => jest.advanceTimersByTime(LOAD_TIMEOUT_MS));

    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('leaves after the flight timeout if done never arrives', async () => {
    const onFinish = jest.fn();
    await renderSplash(onFinish);
    expect(riveMock.fired).toEqual(['fly']);

    await act(async () => jest.advanceTimersByTime(FLIGHT_TIMEOUT_MS));

    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('calls onFinish only once even if done arrives after a timeout', async () => {
    const onFinish = jest.fn();
    await renderSplash(onFinish);

    await act(async () => jest.advanceTimersByTime(FLIGHT_TIMEOUT_MS));
    await act(async () => riveMock.emitDone());

    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});
