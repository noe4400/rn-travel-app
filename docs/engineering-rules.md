# Engineering Rules

Rules for code, structure, and tests in this repo. Read this before writing code. Rules marked **[lint]** are enforced by `eslint.config.js`; the rest are checked in review.

## 1. Structure

- Routes live only in `src/app/`. Each route file is a thin wrapper that renders a feature screen.
- Features live in `src/features/<name>/` with:
  - `components/`
  - `hooks/`
  - `data/` (only when the feature owns data)
  - `index.ts`, the feature's public API
  - colocated tests
- Shared code lives in `src/shared/` (`theme`, `config`, `i18n`, `motion`, `data`, `fonts`).
- See `docs/feature-template/README.md` for the skeleton.

## 2. Boundaries **[lint]**

- A feature imports from `src/shared/` and from another feature's `index.ts` only, never from another feature's internal files.
- Shared code never imports from a feature.
- Inside a feature, use relative imports. Across features, import `@/features/<name>`.

## 3. Values **[lint: hex only]**

- No raw hex colors, raw font sizes, raw spacing numbers, or user-facing string literals in components.
- Use tokens (`src/shared/theme/tokens.ts`), strings (`src/shared/i18n/strings.ts`), and config (`src/shared/config/app-config.ts`).
- Exception: the values inside those three files.
- The lint rule checks hex colors only. Font sizes, spacing, and strings are checked in review.

## 4. TypeScript

- `strict` stays on.
- No `any`. Use `unknown` and narrow.
- Exported functions and hooks have explicit parameter and return types.
- Props are declared as a named `type` in the same file.

## 5. Naming

- Components are PascalCase files (`PlaceCard.tsx`).
- Hooks start with `use`.
- Pure logic is camelCase `.ts`.
- Tests are `<name>.test.ts(x)`, beside the file they test.
- Maestro flows are `e2e/<feature>-<journey>.yaml`.

## 6. Pure logic first

Anything that can be a pure function (sorting, distance, price formatting, theme resolution, repository lookups) is one, with no React import, so Jest can test it directly.

## 7. Tests per feature

- Each feature has Jest tests for its logic and hooks.
- Each user journey a feature adds has a Maestro flow when Maestro can drive it (native UI, not visuals or animation).
- A feature task is not done without its tests, or without a written reason in the PR for skipping the Maestro flow.

## 8. Animation

- Reanimated shared values and worklets only. No JS-thread loops on animation frames.
- Every animation checks reduced motion through `src/shared/motion`: use `useReduceMotion()` to skip an animation entirely (Rive, multi-step sequences), and `resolveDuration()` from `timings.ts` to collapse a Reanimated duration to zero.
- Rive is used only for the hand wave and the globe, as specified.

## 9. Native

- `ios/` and `android/` are generated. Never hand-edit them; configure through `app.json` and config plugins.
- Install packages with `npx expo install <package>`, never with `pnpm add` directly. The package manager is pnpm.
- After adding a dependency with native code, or changing `app.json` or a config plugin, make a new development build locally: `npx expo prebuild --clean`, then `npx expo run:ios` (or `run:android`). Do not use EAS builds for testing.

## 10. Expo docs

Before writing code against an Expo, React Native, or EAS API, read the docs for the installed version (see `AGENTS.md`).

## 11. Commits and branches

- One task per branch, named `feat/<task-slug>`.
- Conventional commit messages: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- Each commit leaves `npm test`, `npx tsc --noEmit`, and `npx expo lint` passing.

## 12. Done means verified

A task is done only after `npx tsc --noEmit`, `npx expo lint`, `npm test`, and the task's Maestro flow pass, with the output shown in the PR.

## Tooling notes

- ESLint is pinned to 9.x. `eslint-plugin-react` (via `eslint-config-expo`) does not work with ESLint 10 yet.
- When a feature is added, add its zone to `import/no-restricted-paths` in `eslint.config.js` (see the commented example there).
