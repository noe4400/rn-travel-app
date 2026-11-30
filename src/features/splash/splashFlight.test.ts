import { decideFlightAction, type FlightInput } from './splashFlight';

const base: FlightInput = {
  appReady: true,
  reduceMotion: false,
  rive: 'ready',
  done: false,
  timedOut: false,
};

describe('decideFlightAction', () => {
  it('flies once the app and the animation are ready', () => {
    expect(decideFlightAction(base)).toBe('fly');
  });

  it('waits while the animation is still loading', () => {
    expect(decideFlightAction({ ...base, rive: 'loading' })).toBe('wait');
  });

  it('waits until the app is ready, even if the animation is', () => {
    expect(decideFlightAction({ ...base, appReady: false })).toBe('wait');
  });

  it('waits until the OS has answered the reduced motion question', () => {
    expect(decideFlightAction({ ...base, reduceMotion: null })).toBe('wait');
  });

  it('reveals when the animation reports the lap is done', () => {
    expect(decideFlightAction({ ...base, done: true })).toBe('reveal');
  });

  it('keeps revealing if a timer runs out after done', () => {
    expect(decideFlightAction({ ...base, done: true, timedOut: true })).toBe('reveal');
  });

  it('skips the flight with reduced motion', () => {
    expect(decideFlightAction({ ...base, reduceMotion: true })).toBe('finish');
  });

  it('skips the flight when the animation failed to load', () => {
    expect(decideFlightAction({ ...base, rive: 'failed' })).toBe('finish');
  });

  it('finishes on timeout while still loading', () => {
    expect(decideFlightAction({ ...base, rive: 'loading', timedOut: true })).toBe('finish');
  });

  it('finishes on timeout when done never arrives mid-flight', () => {
    expect(decideFlightAction({ ...base, timedOut: true })).toBe('finish');
  });
});
