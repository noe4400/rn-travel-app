import { fontFamilies, tokens } from './tokens';
import { resolveTheme } from './resolveTheme';
import { fontMap } from '../fonts';

describe('tokens', () => {
  it('has the expected base colors', () => {
    expect(tokens.light.background).toBe('#FFFFFF');
    expect(tokens.dark.background).toBe('#000000');
  });

  it('light and dark have identical keys', () => {
    expect(Object.keys(tokens.dark).sort()).toEqual(Object.keys(tokens.light).sort());
  });

  it('every font family has a font file', () => {
    for (const family of Object.values(fontFamilies)) {
      expect(fontMap).toHaveProperty([family]);
    }
  });
});

describe('resolveTheme', () => {
  it('follows the system in system mode', () => {
    expect(resolveTheme('system', 'dark')).toBe('dark');
    expect(resolveTheme('system', 'light')).toBe('light');
    expect(resolveTheme('system', null)).toBe('light');
  });

  it('override wins over system', () => {
    expect(resolveTheme('light', 'dark')).toBe('light');
    expect(resolveTheme('dark', 'light')).toBe('dark');
  });
});
