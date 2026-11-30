/** Rive animation files are bundled as assets (see metro.config.js) and imported as an asset id. */
declare module '*.riv' {
  const source: number;
  export default source;
}
