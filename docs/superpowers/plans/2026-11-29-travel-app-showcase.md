# Travel App Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A hardcoded-data travel showcase app with a splash, tabbed home, details, booking, favorites and history, using Rive and Reanimated micro-interactions, gesture support, location permission, and light and dark themes.

**Architecture:** Expo Router with a `(tabs)` route group and a stack for Details and Booking. Each feature lives in `src/features/<name>/` with its own components, hooks, and constants. Shared theme tokens, fonts, data, and UI primitives live in `src/shared/`. Animations use Reanimated shared values; the waving hand uses Rive.

**Tech Stack:** Expo SDK 58, Expo Router, React Native 0.88.1, react-native-reanimated 4.7.1, react-native-worklets, react-native-gesture-handler 3.3, @rive-app/react-native, expo-location, expo-font with @expo-google-fonts (Lobster, Roboto, Poppins), expo-linear-gradient, react-native-svg, TypeScript.

**Spec:** `docs/superpowers/specs/2026-11-29-splash-screen-design.md`

## Global Constraints

- Install packages with `npx expo install <package>` only; the project uses pnpm, so do not add dependencies with pnpm directly.
- Do not create or hand-edit `ios/` or `android/`; configure native behavior through `app.json` and config plugins.
- Rive and `expo-location` need a development build; Expo Go is not enough. Make it locally: `npx expo prebuild --clean`, then `npx expo run:ios` (or `run:android`); do not use EAS builds for testing.
- Every screen works in light and dark themes. Components use semantic tokens only, never raw hex values.
- Hardcoded places use fixed coordinates and local image assets, so the showcase works offline.
- Splash gradient: `#0172B2` at 0% to `#001645` at 100%, top to bottom, both themes.
- Splash "Travel": Lobster 44px regular, white. Tagline: Roboto Medium 20px, white, two lines, centered.
- Active-dot color: `#FF4A4A`, size 8, both themes (updated from the earlier sampled `#F0524A`).
- Verification for every task: `npx tsc --noEmit`, `npx expo lint`, and `npm test` pass, the task's Maestro flow (once it exists) passes with `maestro test e2e/`, and the task's manual check in the development build is done.
- No raw color, font size, or user-facing string literals outside the modules in the System Design section. Do not claim a task complete without running them.
- Routes live in `src/app/`; everything else lives in `src/features/` or `src/shared/`.
- Branch per task: `feat/<task-slug>`, branched from the previous task's branch when it depends on it, otherwise from `main`.

## System Design: Configuration, Data, and Testing

**Goal:** every value a reader might ask "where does this come from?" has exactly one home. Screens import named values; they never type raw numbers, colors, copy, or data.

**Layers (each is one module, imported downward only):**

| Layer | Location | Owns | Consumers |
|-------|----------|------|-----------|
| Config | `src/shared/config/app-config.ts` | app name, bundle IDs, mock user (name, avatar), currency and price unit, distance unit, feature defaults | any feature |
| Copy | `src/shared/i18n/strings.ts` | every user-facing string, keyed (`home.greeting`, `details.bookNow`) | any feature |
| Tokens | `src/shared/theme/tokens.ts` | colors (light and dark), font families and sizes, spacing scale, radii, shadows | any component |
| Motion | `src/shared/motion/timings.ts` | Reanimated spring and timing configs, reduced-motion variants | Tasks 1, 10 |
| Data | `src/shared/data/` | `PlaceRepository` interface and the hardcoded implementation | any feature via `usePlaces()` |

**Rules:**
- Components import tokens, strings, and config. A raw hex value, a raw font size, or a string literal in JSX is a review failure, except the splash gradient stop colors, which live in tokens too.
- Screens read places only through `usePlaces()` and `usePlace(id)`, which call `PlaceRepository`. Swapping to a real API later means one new implementation, no screen changes.
- The native splash background is set from the same token as the splash gradient's first stop. The current `app.json` value `#208AEF` is a leftover and is replaced in Task 2.
- Pure logic (distance sort, price formatting, theme resolution, repository lookups) lives in plain `.ts` files with no React imports, so Jest can test it directly.

**Design values: Home (first build, light theme).** These go into `tokens.ts` and `strings.ts`; no screen repeats them.

| Role | Value |
|------|-------|
| Screen background | `#FFFFFF` |
| Horizontal page padding | 27 |
| Greeting ("Hi, David") | Montserrat, 30, `#2F2F2F` |
| Subtitle ("Explore the world") | Inter Medium, 20, `#888888` |
| Gap greeting to subtitle | 9 |
| Avatar | 75 x 75, random photo from a local set |
| Search field border | `#D2D2D2`, 2, radius 20 |
| Search placeholder | Roboto Medium, 16, `#888888` |
| Search icon (settings) | `#888888`, 24 |
| Search divider | `#D2D2D2`, 2 |
| Section title ("Popular places") | Poppins SemiBold, 20 |
| "View all" | Roboto SemiBold, 16, `#888888` |
| Filter pill, selected | background `#2F2F2F`, text `#FFFFFF` |
| Filter pill, unselected text | Roboto Medium, 16, `#C5C5C5` |
| Heart button container | background `#1D1D1D` at 40% opacity, 44 x 44 |
| Icons on photos | `#FFFFFF` (pending confirmation, see Open Values) |
| Active tab dot | `#FF4A4A`, 8 |

**Font families in use:** Lobster (splash wordmark), Montserrat (greeting), Inter (subtitle), Poppins (section titles), Roboto (body, placeholder, chips, "View all"). Load all five in Task 0.

**Testing:**

- **Jest with `jest-expo`** (unit and hook tests). Colocated `*.test.ts(x)` files. Covers: token key parity between light and dark, repository `getById` and `list`, distance sort, price formatting, theme resolution, `useSortedPlaces`. Added in Task 0.
- **Maestro** (end-to-end, on the development build). Flows in `e2e/`, one file per user journey, `appId` taken from `app-config.ts`:
  - `e2e/splash-to-home.yaml` (exists): the splash clears on its own and Home is selected. The tagline and animation are checked by hand.
  - `e2e/tabs.yaml` (exists): switching tabs moves the selected state.
  - `e2e/nearby-denied.yaml`: deny the location prompt, the explanation and settings button appear, the list still renders.
  - `e2e/details-book.yaml`: open a card, read the stats, press Book Now.
  - `e2e/favorites-toggle.yaml`: heart on Home appears in Favorites.
- Each Maestro flow is added in the task that builds its journey. Run with `maestro test e2e/`.
- Motion and visual details are checked by hand in the development build, not by Maestro.

**Scripts to add in Task 0:** `"test": "jest"`, `"e2e": "maestro test e2e/"`.

**Open values the design needs before Task 0 can finish** are listed in the Open Values section below.

## Open Values

Values the plan needs to remove the remaining hardcodes. Each one has a default in brackets that I'll use if you don't answer.

- Mock user: display name [David], avatar image file [use the mockup photo as a local asset].
- Places: full list of destinations (name, country, region, rating, duration, temperature, price, description), and one local image per place [the five in the mockup, Andes and Fuji first].
- Coordinates for each place for Nearby [real coordinates for each place].
- Currency symbol and price unit [`$`, per person or per trip per Q3].
- Distance unit for Nearby [km].
- Languages [English only]; if more, which ones.
- Platforms to ship and test [iOS and Android; web as a secondary target].
- Android package name (`ios.bundleIdentifier` is `com.noe4400.travel-app`; Android has no package yet) [`com.noe4400.travel_app`].
- Maestro target device or simulator per platform [iOS simulator latest and one Android emulator].
- Exact font weights and sizes for every text style from Figma, and the spacing and corner-radius scale [values from the mockups as measured].
- Rive file for the hand wave, and the Figma export of the globe SVG and the four tab icons.
- **Home gaps (needed before Task 3 is complete):**
  - Unselected filter pill background color, corner radius, height, and horizontal padding.
  - Search field border width (assumed 2 to match the divider; confirm).
  - Avatar: which random photos (a local set of how many?), and whether they change per launch or per session.
  - "Hi, David" in Montserrat 30 "mixed": does that mean mixed weights within the line (for example, "Hi," regular and "David" bold), or a single weight?
  - `#FFFFFF` for "any icon": does this cover only icons on photos (heart, back, bookmark), or also the tab bar and the settings icon (which is `#888888`)?
  - Place card: width, height, corner radius, info-panel values (background, opacity, blur, padding, text sizes).
  - Gap values between the search bar, section title, chips, and carousel.

## Review Focus

1. **Location denied, or location services off:** Nearby shows the explanation and a settings button; the list still shows places in the default order and nothing crashes.
2. **Long names in cards and headers** (for example a long place name or Lobster at large text): text truncates or wraps without overlapping the rating or price.
3. **Image load failure:** a card with a missing image shows a neutral placeholder, not a blank or red box.
4. **Large system font size:** headings and the Book Now button still fit and remain tappable.
5. **Reduced motion enabled:** the wave, the dot, and the hero transition are simplified or skipped, with no layout jump.

## Open Questions Blocking Tasks

These are not resolved yet. Each task that depends on one says so and can be started only once it is answered. Tasks not listed here can start now.

- ~~**Q1 Splash navigation**~~ **Resolved:** the splash is an overlay that plays one lap, then clears on its own (no tap), uncovering the Home tab. It also leaves on reduced motion, load failure, or timeout.
- **Q2 Details "Details" tab content** (blocks Task 4 tab content).
- **Q3 Price per person or per trip** (copy only; Task 4 uses "Price" with a placeholder unit until answered).
- **Q4 Booking flow** (blocks Task 5): the three-step proposal, or something else; design needed.
- **Q5 History contents** (blocks Task 7): past bookings, recently viewed, or both; design needed.
- **Q6 Favorites sources** (blocks Task 6): Details bookmark only, or Home heart too.
- **Q7 Dark mode scope** (blocks Task 8): device setting plus Profile override, or device only; dark mockups or derive from light.
- **Q8 Profile screen (new gap):** the tab bar has a Profile tab, and the spec puts the theme toggle there, but no Profile design exists. Blocks Task 9.

## Task Dependencies

"Needs" lists tasks whose code must be merged first. "Blocked by" lists questions or assets that must be answered before the task (or the step named) can start.

| Task | Needs | Blocked by |
|------|-------|------------|
| 0a Repo rules | none | none (first task, merged before 0) |
| 0 Foundation | 0a | none |
| 1 Tab bar | 0 | icon SVGs (placeholders allowed) |
| 2 Splash | 0 | none (Q1 resolved) |
| 3 Home | 0, 1 | `.riv` hand-wave file (placeholder allowed until then) |
| 4 Details | 0, 3 | Q2 (Details tab content), Q3 (price unit) |
| 5 Booking | 4 | design, Q4 |
| 6 Favorites | 3, 4 | design, Q6 |
| 7 History | 4 | design, Q5 (if past bookings are included, also 5) |
| 8 Dark mode pass | 2, 3, 4 | Q7 |
| 9 Profile | 8 | Q7, Q8 |
| 10 Motion | 1, 2, 3, 4, 6 | none (heart toggle needs 6) |

Tasks that can run in parallel once their "Needs" are merged: 5, 6, and 7 after 4; 8 after 2–4.

## Progress

Last updated against `main` at `4c7a963` (after PR #5).

| Task | Status | Merged in |
|------|--------|-----------|
| 0a Repo rules | Done | PR #2 |
| 0 Foundation | Done; per-place photos and a development-build font check are still open | PR #3 |
| 1 Tab bar | Done; manual development-build check not recorded | PR #4 |
| 2 Splash | Done (animated Rive splash with plane reveal, see Task 2) | PR #5 |
| 3 Home | **Next.** Not started; not blocked by a question | none |
| 4 Details | Not started (needs 3; Q2, Q3 open) | none |
| 5 Booking | Not started, blocked (design, Q4) | none |
| 6 Favorites | Not started, blocked (design, Q6) | none |
| 7 History | Not started, blocked (design, Q5) | none |
| 8 Dark mode pass | Not started, blocked (Q7) | none |
| 9 Profile | Not started, blocked (Q7, Q8) | none |
| 10 Motion | Not started (needs 1–4 and 6) | none |

Maestro flows in `e2e/`: `tabs.yaml` and `splash-to-home.yaml` exist. `nearby-denied`, `details-book` and `favorites-toggle` come with Tasks 3, 4 and 6.

---

### Task 0a: Repo rules (coding, structure, testing)

**Branch:** `feat/repo-rules` (from `main`; merged before Task 0 starts)

**Status: done, merged in PR #2.**

**Files:**
- Create: `docs/engineering-rules.md` (the rules, below)
- Modify: `AGENTS.md` (add a pointer to `docs/engineering-rules.md`, so agents read it on every session)
- Modify: `eslint.config.js` (or the Expo ESLint config file, if it exists under another name): enforce the two rules that can be checked by a tool
- Create: `docs/feature-template/` (empty folder skeleton, documented in the rules, so new features start the same way)

**Interfaces:**
- Consumes: none
- Produces: the rules document, which every later task links to in its review

- [x] **Step 1: Write `docs/engineering-rules.md`** with these sections:

  1. **Structure.** Routes live only in `src/app/`, and each route file is a thin wrapper that renders a feature screen. Features live in `src/features/<name>/` with `components/`, `hooks/`, `data/` (only when a feature owns data), an `index.ts` that is the feature's public API, and colocated tests. Shared code lives in `src/shared/`.
  2. **Boundaries.** A feature imports from `src/shared/` and from another feature's `index.ts` only, never from another feature's internal files. Shared code never imports from a feature.
  3. **Values.** No raw hex colors, raw font sizes, raw spacing numbers, or user-facing string literals in components. Use tokens, `strings.ts`, and `app-config.ts`. Exception: values inside `tokens.ts`, `strings.ts`, and `app-config.ts` themselves.
  4. **TypeScript.** `strict` stays on. No `any`; use `unknown` and narrow. Exported functions and hooks have explicit parameter and return types. Props are declared as a named `type` in the same file.
  5. **Naming.** Components are PascalCase files (`PlaceCard.tsx`). Hooks start with `use`. Pure logic is camelCase `.ts`. Tests are `<name>.test.ts(x)` beside the file they test. Maestro flows are `e2e/<feature>-<journey>.yaml`.
  6. **Pure logic first.** Anything that can be a pure function (sorting, distance, price formatting, theme resolution, repository lookups) is one, with no React import, so it can be tested with Jest.
  7. **Tests per feature.** Each feature has Jest tests for its logic and hooks. Each user journey a feature adds has a Maestro flow when Maestro can drive it (native UI, not visuals or animation). A feature task is not done without its tests, or without a written reason in the PR for skipping the Maestro flow.
  8. **Animation.** Reanimated shared values and worklets only; no JS-thread loops on animation frames. Every animation checks reduced motion from `timings.ts`. Rive is used only for the hand wave and the globe, as specified.
  9. **Native.** `ios/` and `android/` are generated. Never hand-edit them; configure through `app.json` and config plugins. Install packages with `npx expo install`.
  10. **Expo docs.** Before writing code against an Expo, React Native, or EAS API, read the matching version docs (per `AGENTS.md`).
  11. **Commits and branches.** One task per branch, named `feat/<task-slug>`. Conventional commit messages (`feat:`, `fix:`, `docs:`, `test:`, `chore:`). Each commit leaves `npm test`, `npx tsc --noEmit`, and `npx expo lint` passing.
  12. **Done means verified.** A task is done only after `npx tsc --noEmit`, `npx expo lint`, `npm test`, and the task's Maestro flow pass, with the output shown in the PR.

- [x] **Step 2: Add the tool-enforced rules to ESLint.**

  Rule 3 (no raw hex outside token files): `no-restricted-syntax` on string literals matching `/#[0-9A-Fa-f]{3,8}\b/`, excluding `src/shared/theme/tokens.ts`.
  Rule 2 (feature boundaries): `eslint-plugin-import`'s `no-restricted-paths` (or `eslint-plugin-boundaries` if it fits better), one zone per feature.
  Verify each rule fails on a deliberate violation, then remove the violation.

- [x] **Step 3: Add the feature skeleton**

  `docs/feature-template/README.md` describes the folder layout in rule 1, with an `index.ts` example. No code, so nothing to import.

- [x] **Step 4: Point `AGENTS.md` at the rules**

  Add one line near the top: "Repo rules for code, structure, and tests: `docs/engineering-rules.md`. Read it before writing code."

- [x] **Step 5: Verify**

  Run: `npx tsc --noEmit`, `npx expo lint`
  Expected: pass. Deliberate violations from Step 2 fail as expected, then are removed.

- [x] **Step 6: Commit**

```bash
git add docs/engineering-rules.md docs/feature-template AGENTS.md eslint.config.js
git commit -m "docs: add repo engineering rules and lint boundaries"
```

---

### Task 0: Foundation (tokens, fonts, theme, data)

**Branch:** `feat/foundation`


**Status: done, merged in PR #3.** Notes from the build:

- Installed `@expo-google-fonts/montserrat` and `@expo-google-fonts/inter` too, so all five families from the design are loaded (Step 1 listed three). `fontMap` also has Montserrat Bold, Roboto SemiBold.
- `tsconfig.json` sets `"types": ["jest"]`: TypeScript 6 no longer auto-includes `@types/*`, so test files failed to typecheck without it.
- Places use a single placeholder image (`splash-icon.png`) until the per-place photos exist. Search for `TODO` in `src/shared/data/places.ts`. **Still open.**
- Config, copy, and tokens use the defaults from Open Values (David, `$`, km, English). Dark palette values are derived, not from mockups.
- The Expo starter files (`src/components`, `src/constants`, `src/hooks`, and the old `app-tabs.web.tsx` tsc error) were removed in Task 1.
- Not recorded: a check of the font gate in a development build.
- Local `pnpm` shim was broken (corepack cache missing `pnpm.cjs`); installs ran with `node ~/.cache/node/corepack/v1/pnpm/12.23.0/bin/pnpm.mjs`.

**Files:**
- Create: `src/shared/theme/tokens.ts` (light and dark semantic tokens)
- Create: `src/shared/theme/ThemeProvider.tsx` (system default, override state)
- Create: `src/shared/theme/useTheme.ts`
- Create: `src/shared/fonts/index.ts` (font map and loader wrapper)
- Create: `src/shared/data/places.ts` (hardcoded places, fixed coordinates)
- Create: `src/shared/data/PlaceRepository.ts` (interface plus hardcoded implementation)
- Create: `src/shared/config/app-config.ts`, `src/shared/i18n/strings.ts`, `src/shared/motion/timings.ts`
- Create: `jest.config.js`; `e2e/` directory (flows added by later tasks)
- Modify: `package.json` (`test` and `e2e` scripts)
- Modify: `src/app/_layout.tsx` (wrap in ThemeProvider, hold splash until fonts load)
- Modify: `app.json` (confirm plugins for expo-font; no native folders)

**Interfaces:**
- Consumes: none
- Produces:
  - `type ThemeMode = 'light' | 'dark' | 'system'`
  - `type Tokens = { background: string; surface: string; textPrimary: string; textMuted: string; accent: string; ... }`
  - `useTheme(): { tokens: Tokens; resolved: 'light' | 'dark'; mode: ThemeMode; setMode(mode: ThemeMode): void }`
  - `type Place = { id: string; name: string; country: string; region: string; rating: number; durationHours: number; temperatureC: number; price: number; coordinate: { latitude: number; longitude: number }; image: ImageSourcePropType; description: string }`
  - `export const places: Place[]`

- [x] **Step 1: Install font and gradient packages**

Run: `npx expo install expo-linear-gradient react-native-svg @expo-google-fonts/lobster @expo-google-fonts/roboto @expo-google-fonts/poppins`
Expected: packages added with SDK-compatible versions, no errors.

- [x] **Step 2: Write the token test**

Write a test (or a typed `satisfies` check if no test runner exists) that asserts `tokens.light.background === '#FFFFFF'`, `tokens.dark.background` is black, and both palettes have the same key set. Note: the project has no test runner yet. If Task 0 chooses to add one, add `jest-expo` with `npx expo install jest-expo jest`; otherwise verify with `npx tsc --noEmit`, which enforces identical key sets through `satisfies Record<keyof Tokens, string>`.

- [x] **Step 3: Implement tokens and ThemeProvider**

Light: background white, surface white, textPrimary black, textMuted gray, accent black, dot red. Dark: background black, surface near-black, textPrimary white, textMuted lighter gray, accent white, dot red. ThemeProvider reads `useColorScheme()` for `system` mode and stores the override in memory (persistence is not in scope).

- [x] **Step 4: Implement fonts and the root layout gate**

`src/shared/fonts/index.ts` exports a `fontMap` with Lobster, Roboto_400Regular, Roboto_500Medium, Poppins_600SemiBold. `src/app/_layout.tsx` keeps the native splash visible until `useFonts(fontMap)` is ready.

- [x] **Step 5: Implement hardcoded places**

Five places in `places.ts`, one of them Andes Mountain (South, America, $230, 8 hours, 16°C, 4.5), one Mount Fuji (Tokyo, Japan, 4.8). Coordinates are fixed; use real coordinates for the places.

- [x] **Step 6: Config, copy, motion modules**

Create `app-config.ts`, `strings.ts`, and `timings.ts` with the values from the Open Values section (defaults until answered). Export as `as const` objects. No logic.

- [x] **Step 7: Repository**

`PlaceRepository` interface with `list(): Promise<Place[]>` and `getById(id: string): Promise<Place | undefined>`. The hardcoded implementation reads `places.ts`. Add `usePlaces()` and `usePlace(id)` hooks in `src/shared/data/`.

- [x] **Step 8: Install and configure Jest**

Run: `npx expo install jest-expo jest @types/jest`. Create `jest.config.js` with preset `jest-expo`. Add `"test": "jest"` and `"e2e": "maestro test e2e/"` to `package.json`.

- [x] **Step 9: Write the Jest tests**

Tests: token key parity (light and dark have identical keys), `PlaceRepository.getById` returns the place or undefined, `list` returns all places. Run `npm test` (or `pnpm test`); both are expected to pass.

- [x] **Step 10: Verify**

Run: `npx tsc --noEmit`, `npx expo lint`, and `npm test`
Expected: all pass with no errors.

- [x] **Step 11: Commit**

```bash
git add src/shared jest.config.js e2e app.json package.json pnpm-lock.yaml
git commit -m "feat: add theme tokens, config, data repository, and jest setup"
```

---

### Task 1: Tab shell with animated active dot

**Branch:** `feat/tab-bar` (from `feat/foundation`)

**Status: done, merged in PR #4** (branch `noe4400/navigation`). What shipped differs from the file list below:

- The navigator and bar are `NavigationTabs.tsx` and `TabBar.tsx`, with `AnimatedTabIcon.tsx` (icon pop), `ActiveDot.tsx`, pure `dotAnimation.ts` and `tabs.ts`, `icons/TabIcon.tsx` and `icons/paths.ts`, `components/TabPlaceholder.tsx`, and a public `index.ts`. Jest tests cover `dotAnimation` and `tabs`.
- `src/app/(tabs)/_layout.tsx` renders `NavigationTabs`. The tab routes are placeholders that render `TabPlaceholder` until Tasks 3, 6, 7 and 9.
- Tabs expose test IDs (`tab-home`, `tab-favorites`, `tab-history`, `tab-profile`), and `e2e/tabs.yaml` covers switching tabs.
- Reduced motion is respected. The Expo starter code was removed in the same PR.
- Hiding the tab bar on Details and Booking is not done: those routes do not exist yet. They are added to the root `Stack` in `src/app/_layout.tsx` by Tasks 4–5.
- Not recorded: the manual development-build check in light and dark (Step 4).

**Files:**
- Create: `src/app/(tabs)/_layout.tsx` (Expo Router `Tabs` with custom `tabBar`)
- Create: `src/app/(tabs)/index.tsx` (Home placeholder, filled in by Task 3)
- Create: `src/app/(tabs)/history.tsx`, `favorites.tsx`, `profile.tsx` (placeholders)
- Create: `src/features/navigation/TabBar.tsx`
- Create: `src/features/navigation/ActiveDot.tsx`
- Create: `src/features/navigation/icons/` (SVG components; placeholder icons until real SVGs are pasted)

**Interfaces:**
- Consumes: `useTheme` (Task 0)
- Produces: `TabBar` props `{ state; descriptors; navigation }` from Expo Router's `tabBar` prop

- [ ] **Step 1: Verify the active-dot behavior manually first**

Expected once built: switching from tab 1 to tab 3 shrinks the old dot to zero, then grows the new dot under tab 3. The dot never slides across the bar.

- [x] **Step 2: Implement `ActiveDot`**

Props `{ active: boolean }`. A Reanimated `useSharedValue` for scale, animated with `withTiming` (or `withSpring`) to 1 when active and 0 when not. Use `useAnimatedStyle` for `transform: [{ scale }]`. Each tab renders its own dot.

- [x] **Step 3: Implement `TabBar` and wire it**

Filled black icon when selected, gray outline otherwise, no labels, accessibility labels set. White background with a soft top shadow. Hide the tab bar on the Details and Booking stack screens.

- [ ] **Step 4: Verify in the development build**

Run: `npx expo run:ios` (or `npx expo run:android`)
Expected: four tabs, one active dot, the dot animates between tabs. Repeat in dark mode.

- [x] **Step 5: Verify**

Run: `npx tsc --noEmit` and `npx expo lint`. Both pass.

- [x] **Step 6: Commit**

```bash
git add src/app/(tabs) src/features/navigation
git commit -m "feat: add tab bar with animated active dot"
```

---

### Task 2: Splash screen

**Branch:** `feat/splash` (from `feat/foundation`)

**Status: done, merged in PR #5** (branch `noe4400/splash-screen`). The shipped splash is richer than the original plan (a static gradient with a placeholder globe), following `docs/superpowers/specs/2026-11-29-splash-screen-design.md`:

- A Rive globe (`assets/rive/splash-globe.riv`, source in `rive/splash-globe/`, watermarked on the current Rive plan) plays one plane lap, leaves a dashed trail, then fires a `done` trigger.
- A plane-shaped SVG mask window then grows from where the lap ended (Reanimated) to uncover the app. The wordmark, tagline and globe fade out over the first part of the reveal.
- The splash is an **overlay mounted in `src/app/_layout.tsx`** above the app, not a route. There is no `src/app/index.tsx`. While it is up, the app underneath is hidden from accessibility (so Maestro waits for `tab-home`).
- **Q1 resolved:** no tap and no fixed delay. The splash clears itself, and reduced motion, a load failure, a timeout, or the reveal safety net all leave it. `onFinish` runs exactly once.
- Files: `SplashScreen.tsx`, `components/Globe.tsx` (SVG fallback), `components/AnimatedGlobe.tsx` (Rive), `hooks/useSplashFlight.ts`, `hooks/usePlaneReveal.ts`, pure `splashFlight.ts` and `planeHole.ts`, `constants.ts`, `index.ts`. Jest tests cover the flight logic, the geometry, and the screen behavior. Metro has a `riv` asset type, and the native splash color matches the gradient.
- Maestro: `e2e/splash-to-home.yaml` (the app never gets stuck on the splash). How the animation looks is checked by hand.
- Not recorded: the side-by-side check against the mockup on a simulator (Step 4).

**Interfaces:**
- Consumes: `useTheme`, fonts (Task 0)
- Produces: `SplashScreen` with props `{ ready?: boolean; onFinish(): void }`; `Globe` with props `{ size: number }`

- [x] **Step 1: Build the static screen**: gradient, wordmark, tagline.
- [x] **Step 2: Globe**: SVG fallback plus the Rive globe.
- [x] **Step 3: Navigation**: the splash clears itself and uncovers the Home tab (Q1).
- [ ] **Step 4: Verify** against the mockup on an iPhone-sized simulator (manual check not recorded). `npx tsc --noEmit` and `npx expo lint` passed with the merge.
- [x] **Step 5: Commit**: `feat(splash): add animated Rive splash with plane reveal`

---

### Task 3: Home screen (header, search, chips, carousel)

**Branch:** `feat/home` (from `feat/tab-bar`)

**Files:**
- Modify: `src/app/(tabs)/index.tsx` (renders `HomeScreen`)
- Create: `src/features/home/HomeScreen.tsx`
- Create: `src/features/home/components/Header.tsx` (greeting, subtitle, avatar)
- Create: `src/features/home/components/HelloWave.tsx` (Rive; placeholder until the `.riv` file is provided)
- Create: `src/features/home/components/SearchBar.tsx`
- Create: `src/features/home/components/FilterChips.tsx`
- Create: `src/features/home/components/PlaceCard.tsx`
- Create: `src/features/home/components/PlaceCarousel.tsx`
- Create: `src/features/home/hooks/useSortedPlaces.ts`
- Create: `src/features/home/constants.ts`

**Interfaces:**
- Consumes: `places`, `Place`, `useTheme` (Task 0); `TabBar` (Task 1)
- Produces: `PlaceCard` props `{ place: Place; onPress(place: Place): void; onToggleFavorite(place: Place): void; isFavorite: boolean }`; `FilterChips` props `{ value: 'most-viewed' | 'nearby' | 'latest'; onChange(v): void }`

- [ ] **Step 1: Header and search (no Rive yet)**

"Hi, David" with a placeholder wave, subtitle "Explore the world", avatar at top right (local asset). Search bar with a filter icon; typing does not filter yet.

- [ ] **Step 2: Chips and sorting**

`FilterChips` with three chips. `useSortedPlaces(filter)` sorts the same list: Most Viewed by rating, Latest by id order. Nearby is added in Step 4.

- [ ] **Step 3: Carousel**

`PlaceCarousel` is a horizontal snap list with the next card peeking in. `PlaceCard` shows the image, a heart button top right, and the translucent info panel at the bottom (name, country, rating). Pressing a card navigates to details (Task 4); until then, the handler is a no-op.

- [ ] **Step 4: Nearby with location**

Tapping Nearby requests foreground permission with `expo-location` (`npx expo install expo-location`). Granted: sort by distance from the device position, show distance on the card. Denied: show the explanation and a button to open settings (`Linking.openSettings()`), keep the default order. Location is never requested at app start.
Review Focus item 1 is tested here: deny permission and turn off location services, then check the list still renders.

- [ ] **Step 5: Rive hand wave**

Replace the placeholder in `HelloWave.tsx` with `@rive-app/react-native` once the `.riv` file is provided (blocked by a file, not a question). Plays once on mount. Respect reduced motion (Review Focus item 5).

- [ ] **Step 6: Verify**

Development build on device. Check Review Focus items 2, 3, and 4 (long names, missing image, large font). Run `npx tsc --noEmit` and `npx expo lint`.

- [ ] **Step 7: Commit**

```bash
git add src/app/(tabs)/index.tsx src/features/home
git commit -m "feat: add home screen with carousel, filters, and nearby"
```

---

### Task 4: Details screen

**Branch:** `feat/details` (from `feat/home`)

**Files:**
- Create: `src/app/details/[id].tsx` (stack route; tab bar hidden)
- Create: `src/features/details/DetailsScreen.tsx`
- Create: `src/features/details/components/Hero.tsx` (image, back, bookmark, info panel)
- Create: `src/features/details/components/StatsRow.tsx`
- Create: `src/features/details/components/Description.tsx` (fixed height, fade mask, tap to expand)
- Create: `src/features/details/components/BookNowButton.tsx`
- Create: `src/features/details/components/DetailsTabs.tsx`

**Interfaces:**
- Consumes: `Place`, `places` (Task 0); `PlaceCard` navigation (Task 3)
- Produces: `DetailsScreen` props `{ place: Place }`; `Description` props `{ text: string }`; `StatsRow` props `{ durationHours: number; temperatureC: number; rating: number }`

- [ ] **Step 1: Route and lookup**

`src/app/details/[id].tsx` finds the place by `id` in `places`. Unknown id shows a not-found state.

- [ ] **Step 2: Hero, stats, description**

Hero: large rounded image, back button, bookmark button, info panel with name, place, and price with the "Price" label. Stats: "8 hours", "16°C", "4.5" with gray icon badges. Description: fixed height, fade mask, tap expands (the expansion behavior is my call from the design doc).

- [ ] **Step 3: Book Now button**

Pinned above the safe area, black, paper-plane icon. Pressing navigates to the booking route (Task 5); until then, no-op.

- [ ] **Step 4: Overview and Details tabs**

Overview is built. The Details tab content is blocked by Q2 (what goes under "Details"). Build the tab control now; leave the Details panel as a placeholder.

- [ ] **Step 5: Price copy**

Show "$230" with the "Price" label. The unit ("per person" or "per trip") is blocked by Q3; leave it off until answered.

- [ ] **Step 6: Verify**

Review Focus item 2 (long names in the info panel) and item 4 (large font on the Book Now button). Run `npx tsc --noEmit` and `npx expo lint`.

- [ ] **Step 7: Commit**

```bash
git add src/app/details src/features/details
git commit -m "feat: add details screen"
```

---

### Task 5: Booking flow

**Branch:** `feat/booking` (from `feat/details`)

**Blocked:** design needed (no Figma yet) and Q4 (flow steps). Do not start until both are answered.

**Files (planned):**
- Create: `src/app/booking/[id].tsx`
- Create: `src/features/booking/BookingScreen.tsx` (step 1 trip details)
- Create: `src/features/booking/SummaryScreen.tsx` (step 2)
- Create: `src/features/booking/ConfirmationScreen.tsx` (step 3)
- Create: `src/features/booking/state.ts` (local draft state; not persisted)

**Interfaces:**
- Consumes: `Place` (Task 0); `BookNowButton` (Task 4)
- Produces: `BookingDraft = { placeId: string; date: string; travelers: number }`

- [ ] **Step 1: Design** — create the booking screens in Figma, light and dark. (Owner: the user, or Claude as a mockup per Q8 in the design doc.)
- [ ] **Step 2: Implement the three steps** from the approved design. Payment fields are UI-only.
- [ ] **Step 3: Verify** with `npx tsc --noEmit` and `npx expo lint`, and walk through all three steps in both themes.
- [ ] **Step 4: Commit** `git commit -m "feat: add booking flow"`

---

### Task 6: Favorites

**Branch:** `feat/favorites` (from `feat/details`, since the Details bookmark is part of this task)

**Blocked:** design needed; Q6 (which sources add favorites).

**Files (planned):**
- Create: `src/features/favorites/FavoritesProvider.tsx` (in-memory set of place ids)
- Create: `src/features/favorites/FavoritesScreen.tsx`
- Create: `src/features/favorites/components/EmptyState.tsx`
- Modify: `src/app/(tabs)/favorites.tsx`

**Interfaces:**
- Produces: `useFavorites(): { ids: Set<string>; toggle(id: string): void; isFavorite(id: string): boolean }`

- [ ] **Step 1: Design** the list and empty state, light and dark.
- [ ] **Step 2: Implement `FavoritesProvider`** and wire the Home heart and the Details bookmark to `toggle`. Both must reflect the same state.
- [ ] **Step 3: Implement the list and empty state** from the design.
- [ ] **Step 4: Verify**: toggle on Home, check Favorites; toggle on Details, check Home heart. Run `npx tsc --noEmit` and `npx expo lint`.
- [ ] **Step 5: Commit** `git commit -m "feat: add favorites"`

---

### Task 7: History

**Branch:** `feat/history` (from `feat/details`)

**Blocked:** design needed; Q5 (past bookings, recently viewed, or both).

**Files (planned):**
- Create: `src/features/history/HistoryScreen.tsx`
- Create: `src/features/history/components/HistoryItem.tsx`
- Modify: `src/app/(tabs)/history.tsx`

**Interfaces:**
- Consumes: `Place`, `places`; booking drafts (Task 5) if Q5 includes past bookings.

- [ ] **Step 1: Design** the list, light and dark.
- [ ] **Step 2: Implement** the list from the design, with hardcoded entries.
- [ ] **Step 3: Verify** with `npx tsc --noEmit` and `npx expo lint`, and check Review Focus item 2.
- [ ] **Step 4: Commit** `git commit -m "feat: add history screen"`

---

### Task 8: Dark mode pass

**Branch:** `feat/dark-mode` (from `feat/foundation`, merged after Tasks 2–4 are in)

**Blocked:** Q7 (device setting plus Profile override, or device only; dark mockups or derive from light).

**Files:**
- Modify: `src/shared/theme/ThemeProvider.tsx` (mode override)
- Modify: each screen component that still uses a raw color, to use tokens

- [ ] **Step 1: Audit** for raw hex values: `grep -rn "#[0-9A-Fa-f]\{3,6\}" src/features src/shared src/app`. Replace each with a token, except the splash gradient and the dot color.
- [ ] **Step 2: Verify** every screen in both themes with the system setting switched. Check contrast on translucent panels.
- [ ] **Step 3: Verify** with `npx tsc --noEmit` and `npx expo lint`.
- [ ] **Step 4: Commit** `git commit -m "feat: complete dark mode tokens across screens"`

---

### Task 9: Profile screen and theme override

**Branch:** `feat/profile` (from `feat/dark-mode`)

**Blocked:** Q8 (no Profile design). Q7 decides the toggle.

**Files (planned):**
- Create: `src/features/profile/ProfileScreen.tsx`
- Create: `src/features/profile/components/ThemeToggle.tsx` (light, dark, system)
- Modify: `src/app/(tabs)/profile.tsx`

**Interfaces:**
- Consumes: `useTheme().setMode` (Task 0)

- [ ] **Step 1: Design** the Profile screen, light and dark (Q8).
- [ ] **Step 2: Implement** the screen and `ThemeToggle` bound to `setMode`.
- [ ] **Step 3: Verify** that switching the toggle changes the whole app immediately, and run `npx tsc --noEmit` and `npx expo lint`.
- [ ] **Step 4: Commit** `git commit -m "feat: add profile screen and theme toggle"`

---

### Task 10: Motion pass

**Branch:** `feat/motion` (from the latest branch after Tasks 1–4 and 6; the heart toggle needs `useFavorites` from Task 6)

**Files:**
- Modify: `src/features/navigation/ActiveDot.tsx` (tune spring config)
- Modify: `src/features/favorites/...` heart toggle (scale and fill with Reanimated)
- Modify: `src/features/details/components/Hero.tsx` (shared element transition from the card)
- Modify: `src/features/details/components/Description.tsx` (expand animation)

- [ ] **Step 1: Heart toggle:** animate scale and fill on press.
- [ ] **Step 2: Hero transition:** shared element from `PlaceCard` image to `Hero` image (Reanimated shared transition).
- [ ] **Step 3: Description expand:** animate height with Reanimated.
- [ ] **Step 4: Reduced motion:** every animation checks `useReduceMotion()` (from `src/shared/motion`) and falls back to no motion (Review Focus item 5).
- [ ] **Step 5: Verify** on device, run `npx tsc --noEmit` and `npx expo lint`.
- [ ] **Step 6: Commit** `git commit -m "feat: add motion for heart, hero, and description"`

---

## Branch Dependency Map

```
main
 └─ feat/repo-rules (Task 0a, merged)
     └─ feat/foundation (Task 0, merged)
     ├─ feat/splash (Task 2, merged)
     ├─ feat/tab-bar (Task 1, merged)
     │    └─ feat/home (Task 3, next)
     │         ├─ feat/details (Task 4)
     │         │    ├─ feat/booking (Task 5, blocked)
     │         │    └─ feat/history (Task 7, blocked)
     │         └─ feat/favorites (Task 6, blocked)
     └─ feat/dark-mode (Task 8, blocked)
          └─ feat/profile (Task 9, blocked)
feat/motion (Task 10) after Tasks 1–4
```

Tasks 0a, 0, 1 and 2 are merged. Task 3 (Home) is next and can start now; Task 4's Details panel and price unit wait on Q2 and Q3. Blocked tasks are listed with their question in the Task Dependencies table above.
