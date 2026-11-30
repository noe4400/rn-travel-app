import { strings } from '@/shared/i18n/strings';

export type TabIconName = 'home' | 'history' | 'favorites' | 'profile';

export type TabDefinition = {
  /** File name under `src/app/(tabs)/`. */
  route: string;
  icon: TabIconName;
  label: string;
};

export const tabs: readonly TabDefinition[] = [
  { route: 'index', icon: 'home', label: strings.tabs.home },
  { route: 'history', icon: 'history', label: strings.tabs.history },
  { route: 'favorites', icon: 'favorites', label: strings.tabs.favorites },
  { route: 'profile', icon: 'profile', label: strings.tabs.profile },
];
