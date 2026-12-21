import { beforeEach, describe, expect, it } from 'bun:test';
import { LogoStylingService } from './logo-styling.service';

describe('LogoStylingService', () => {
  let service: LogoStylingService;

  beforeEach(() => {
    service = new LogoStylingService();
  });

  describe('getLogoBackgroundStyle', () => {
    it('should return white background for "white"', () => {
      expect(service.getLogoBackgroundStyle('white')).toBe('#ffffff');
    });

    it('should return black background for "black"', () => {
      expect(service.getLogoBackgroundStyle('black')).toBe('#000000');
    });

    it('should return dark background for "dark"', () => {
      expect(service.getLogoBackgroundStyle('dark')).toBe('#11111b');
    });

    it('should return default white background for undefined', () => {
      expect(service.getLogoBackgroundStyle(undefined)).toBe('#ffffff');
    });
  });

  describe('service consistency', () => {
    it('should handle all valid logo background types', () => {
      const validTypes: ('white' | 'black' | 'dark' | undefined)[] = ['white', 'black', 'dark', undefined];

      validTypes.forEach((type) => {
        expect(() => service.getLogoBackgroundStyle(type)).not.toThrow();
        expect(service.getLogoBackgroundStyle(type)).toBeDefined();
      });
    });
  });
});
