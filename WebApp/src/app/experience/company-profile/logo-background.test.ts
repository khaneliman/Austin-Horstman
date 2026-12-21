import { describe, expect, it } from 'bun:test';
import { getLogoBackgroundStyle } from './logo-background';

describe('getLogoBackgroundStyle', () => {
  it('maps each logo background type to its CSS color', () => {
    expect(getLogoBackgroundStyle('white')).toBe('#ffffff');
    expect(getLogoBackgroundStyle('black')).toBe('#000000');
    expect(getLogoBackgroundStyle('dark')).toBe('#11111b');
    expect(getLogoBackgroundStyle(undefined)).toBe('#ffffff');
  });
});
