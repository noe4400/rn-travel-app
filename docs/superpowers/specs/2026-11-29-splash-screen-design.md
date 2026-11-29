# Splash Screen Design

Date: 2026-11-29
Status: Draft, awaiting approval

## Intent

The first screen of the travel showcase app. It introduces the brand ("Travel") with a globe icon and a tagline. The globe is the hook for the micro-interactions this showcase exists to demonstrate, so the screen is built to be animated later, not animated yet.

## Goals

- Pixel-match the Figma splash frame: gradient background, centered wordmark and globe, two-line tagline.
- Keep the globe as its own component so its animation can be added later without touching the layout.

## Non-goals

- No globe animation yet. Its approach (Rive, Reanimated, or both) is decided later.
- No real destination data and no home screen content yet.

## Anti-goals

- No hand-written `ios/` or `android/` changes (Continuous Native Generation applies).
- No hardcoded colors or sizes scattered through components; they live in one theme file.

## Constraints

- Expo SDK 58, Expo Router, React Native 0.88.1.
- Fonts: "Travel" in Lobster; tagline in Roboto Medium 20px. Both loaded with `expo-font` (via the `@expo-google-fonts` packages).
- Text color `#FFFFFF`.

## Specification

**Background:** full-screen vertical linear gradient, `#0172B2` at 0% to `#001645` at 100%.

**Content:** one centered column, vertically centered on screen.
1. Row: "Travel" (Lobster, 44px, regular weight) followed by the globe icon, on one baseline.
2. Tagline: "Find Your Dream Destination With Us" (Roboto Medium, 20px), centered, two lines, white.

**Globe:** an SVG component (`react-native-svg`) in white, sized to the cap height of the wordmark. Placeholder SVG until the real asset is pasted in.

**Structure (feature folders):**
- `src/app/index.tsx`: route entry, renders the splash feature screen only.
- `src/features/splash/`
  - `SplashScreen.tsx`: layout and gradient.
  - `components/Globe.tsx`: globe icon component, animation-ready.
  - `constants.ts`: colors and type sizes for this feature.
- Shared pieces (theme, fonts) live in `src/shared/`.

## Approaches considered

The stack is already chosen (Expo Router, feature folders), so there is one sensible way to build the static screen: a gradient from `expo-linear-gradient`, plain text with loaded fonts, and an SVG component. The animation approaches (Rive vs Reanimated) are deferred until the animation is designed.

## Bottom tab bar

Shown on the main app screens after the splash, not on the splash itself.

**Tabs (left to right):** Home (house), History (clock), Favorites (heart), Profile (person).

**Icon states:**
- Selected: icon filled, black.
- Unselected: icon outlined, gray.
- No text labels, matching the mockup. Each tab keeps an accessibility label.

**Active dot:** a small red dot (`#F0524A`, sampled from the mockup) under the selected icon. Each tab owns its own dot. It does not travel along the bar.
- When selection changes, the old tab's dot scales down to zero and the new tab's dot scales up from zero. Reanimated drives both, with a shared spring/timing config so they stay in sync.

**Implementation:** Expo Router `Tabs` with a custom `tabBar` renderer, inside a `(tabs)` route group. Tab component lives in `src/features/navigation/`. Icons are SVG components, the same approach as the globe.

**Calls I made (correct any):**
- Custom tab bar rather than the default one, because the default bar can't do the dot animation.
- Icons as SVG, not SF Symbols, so Android and iOS look the same.
- Tab bar background is white with a soft top shadow, matching the screenshot.

## Home tab

**Header:** "Hi, David" with a waving hand (Rive animation, a later step), subtitle "Explore the world", avatar photo at the top right. Hardcoded user.

**Search bar:** text field "Search places" with a filter icon on the right, separated by a divider. Typing does not filter yet; it's UI only.

**Popular places:** section title, "View all" link on the right.

**Filter chips:** "Most Viewed", "Nearby", "Latest". One is selected at a time (dark fill, white text); the others are muted.
- **Most Viewed / Latest:** re-sort the same hardcoded list.
- **Nearby:** requests location permission with `expo-location`. On grant, the list is sorted by distance from the user's position. On deny, the chip shows a short explanation and a button to open settings. The places are still hardcoded; each one has fixed coordinates, so the distance comes from the real device location.

**Carousel:** horizontal, snap-to-card, the next card peeks in from the right edge. Each card has a photo, a heart button top right, and a translucent info panel at the bottom with name, country, and rating (and distance when Nearby is active).

**Calls I made (correct any):**
- Location is requested only when the user taps "Nearby", never on app start.
- Hardcoded places get fixed coordinates so the distance display is testable.
- The heart toggles locally; nothing is saved.

## Theme: light and dark

The app is mostly white and black, so the design system has two palettes that share the same roles:

- **Light:** white background, black primary (selected chips, Book Now button, selected tab icon), gray for muted text and unselected icons.
- **Dark:** black background, white primary, the same gray roles, lighter.

Colors are defined once as semantic tokens (for example `background`, `surface`, `textPrimary`, `textMuted`, `accent`), each with a light and a dark value. Components use tokens only, never raw hex values. This is what makes dark mode a configuration change, not a per-screen change.

**Splash:** the blue gradient is a brand screen and stays the same in both themes.

**Accent red (tab dot):** kept in both themes, so the active tab is always visible.

**Calls I made (correct any):**
- Theme follows the device setting by default.
- A toggle in Profile lets the user override it (light, dark, or system).
- Images are not recolored. Translucent overlays (stats badges, info panels, back and bookmark buttons) switch to a dark glass look in dark mode.
- Dark mode is designed alongside each screen, not added at the end. The Figma screens are light-only, so I'll need dark designs for each screen (or I derive them from the tokens).

## Details screen

Opened by tapping a card on Home. Full screen, tab bar hidden.

**Hero:** large rounded photo at the top.
- Back button (top left, translucent circle).
- Bookmark button (top right, translucent circle). Toggles the place in Favorites.
- Overlay info panel at the bottom of the photo: name ("Andes Mountain"), place ("South, America"), price on the right with a "Price" label above it ("$230").

**Tabs:** "Overview" (selected, dark) and "Details". Overview is designed; Details content is not yet defined (see questions).

**Stats row:** three items with small gray icon badges: duration ("8 hours"), temperature ("16°C"), rating ("4.5").

**Description:** a paragraph that fades out at the bottom, signalling that it scrolls or expands.

**Bottom action:** full-width black "Book Now" button with a paper-plane icon, pinned above the bottom safe area.

**Calls I made (correct any):**
- Details opens as a stack screen over the tabs, so the back button returns to the same Home scroll position.
- The description uses a fixed height with a fade-out mask; a tap expands it. (Expansion behavior is my choice, not from the mockup.)
- The bookmark and the hero image are the natural places for later motion (heart fill, shared image transition from the card). Not built now.

## Booking (design needed)

No design yet. Tapping "Book Now" needs a booking flow. Proposed steps, pending your answers:
1. Trip details: date, number of travelers.
2. Summary: place, dates, travelers, total price.
3. Confirmation: a success state.

Payment is UI-only in the showcase: no real card fields or processing.

## History (design needed)

No design yet. A list of past bookings or recently viewed places. Its shape depends on the answer to the questions below.

## Favorites (design needed)

No design yet. A list of places saved with the bookmark button on Details. Empty state is needed too.

## Task list (draft, not started)

1. Finish the splash doc and the Home doc, then approve.
2. Design system: fonts (Lobster, Roboto, Poppins for headings as seen in Home), semantic color tokens for light and dark, icon set, theme provider with system default and Profile override.
3. Splash screen: gradient, Lobster wordmark, globe SVG, tagline. Globe animation later.
4. Tab bar: four tabs with the animated dot.
5. Home: header with Rive hand wave, search bar, filter chips (Nearby with `expo-location`), carousel with hardcoded places.
6. Details: hero, tabs, stats, description with fade, Book Now button.
7. Booking: design, then screens for the flow above.
8. History: design, then list screen.
9. Favorites: design, then list and empty state, wired to the bookmark button.
10. Motion pass: Rive wave, dot animation, heart toggle, shared hero transition, description expand.

## Questions

1. **Splash:** after the splash, does the app go to Home automatically after a short delay (A), or wait for a tap (B)?
2. **Details tab:** what goes under "Details"? For example: itinerary, what's included, a map, reviews.
3. **Price:** is $230 per person or per trip?
4. **Booking:** should the flow have the three steps above, or do you have something different in mind? Should I design it in Figma, or will you?
5. **History:** past bookings, recently viewed places, or both?
6. **Favorites:** only places saved from Details, or also from the Home heart button? (The Home heart is currently a local toggle.)
7. **Dark mode:** should the theme follow the device setting with a Profile override (my default), or only follow the device? And do you have dark mockups, or should I derive them from the light Figma screens?
8. **Design tooling:** should I make the booking, history, and favorites designs as visual mockups here for you to react to, or will you design them in Figma?

## Calls I made (correct any)

- Gradient via `expo-linear-gradient`.
- The screen is centered both ways with a flex column.
- The screenshot's rounded corners are the device frame and are not part of the design.
- Globe SVG is a placeholder until the real asset is provided.
