/** Jest stand-in for `react-native-worklets`: there is only one thread, so "schedule on RN" is a plain call. */
export function scheduleOnRN<Args extends unknown[]>(fn: (...args: Args) => void, ...args: Args): void {
  fn(...args);
}
