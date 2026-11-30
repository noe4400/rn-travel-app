This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

Repo rules for code, structure, and tests: `docs/engineering-rules.md`. Read it before writing code.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

This project uses **pnpm** (`pnpm-lock.yaml`). Use `npx expo ...` for Expo CLI commands; it detects pnpm from the lockfile. Never use bun, yarn, or npm to install packages.

```bash
npx expo install <package>  # ALWAYS use instead of pnpm add — resolves SDK-compatible versions (dev deps: npx expo install <package> -- -D)
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Development builds (local)

Do not trigger EAS builds to test changes. When a newly installed dependency has native code, or `app.json` / a config plugin changes, make a new development build locally:

```bash
npx expo prebuild --clean   # regenerate ios/ and android/ from app.json and config plugins
npx expo run:ios            # or: npx expo run:android
```

`ios/` and `android/` are gitignored build output: regenerate them with prebuild, never edit them by hand. Run prebuild again after every native dependency or config change.
Docs: https://docs.expo.dev/workflow/prebuild.md

## EAS (release only)

Use EAS only for cloud release work: `eas submit` and `eas update`, or `eas build` for release builds when the user asks. Run it as `npx eas-cli@latest <command>`; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a new local development build: `npx expo prebuild --clean`, then `npx expo run:ios|android`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
