import type { TabIconName } from '../tabs';

/** Placeholder 24x24 icon geometry, until the Figma SVGs are exported. */
export type IconShape = {
  /** Main silhouette. Filled when selected, stroked when not. */
  body: string;
  /** Detail drawn on top in the cutout color when selected (stroke only). */
  detail?: string;
};

export const iconShapes: Record<TabIconName, IconShape> = {
  home: {
    body: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  },
  history: {
    body: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
    detail: 'M12 7.5V12l3 2',
  },
  favorites: {
    body: 'M12 20.5s-8-4.9-8-10.6A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8 2.6c0 5.7-8 10.6-8 10.6z',
  },
  profile: {
    body: 'M12 3.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20.5c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z',
  },
};
