import { strings } from '@/shared/i18n/strings';

import { tabs } from './tabs';

describe('tabs', () => {
  it('lists four tabs in display order, Home first', () => {
    expect(tabs.map((tab) => tab.route)).toEqual(['index', 'history', 'favorites', 'profile']);
  });

  it('takes every label from the copy module', () => {
    expect(tabs.map((tab) => tab.label)).toEqual(Object.values(strings.tabs));
  });

  it('uses a distinct icon per tab', () => {
    expect(new Set(tabs.map((tab) => tab.icon)).size).toBe(tabs.length);
  });
});
