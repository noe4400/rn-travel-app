# Feature template

Every feature starts with this layout (rule 1 in `docs/engineering-rules.md`). Copy the shape, not files; there is no code here.

```
src/features/<name>/
├── <Name>Screen.tsx        # the screen a route renders
├── components/             # UI pieces used only by this feature
├── hooks/                  # hooks used only by this feature
├── data/                   # only when the feature owns data
├── constants.ts            # feature-local constants (no colors, sizes, or copy that belong in shared)
├── <name>.test.ts(x)       # colocated tests, beside the file they test
└── index.ts                # public API: the only file other features may import
```

## `index.ts`

Export only what other features or routes need:

```ts
export { HomeScreen } from './HomeScreen';
export type { FilterValue } from './components/FilterChips';
```

## Route file

Routes in `src/app/` stay thin:

```tsx
import { HomeScreen } from '@/features/home';

export default function Route() {
  return <HomeScreen />;
}
```

## Checklist for a new feature

1. Create the folders above.
2. Add the feature's zone to `import/no-restricted-paths` in `eslint.config.js`.
3. Add Jest tests for logic and hooks, and a Maestro flow `e2e/<name>-<journey>.yaml` for each journey.
