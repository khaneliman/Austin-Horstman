import { describe, expect, it } from 'bun:test';
import { NAV_SOCIAL_LINKS, SOCIAL_LINKS, SOCIAL_PROFILES } from './social-links';

describe('social-links', () => {
  it('exposes social links with valid structure', () => {
    expect(SOCIAL_LINKS.length).toBeGreaterThan(0);

    for (const link of SOCIAL_LINKS) {
      expect(typeof link.platform).toBe('string');
      expect(typeof link.link).toBe('string');
      expect(typeof link.iconName).toBe('string');
    }
  });

  it('exposes canonical social profile URLs', () => {
    expect(SOCIAL_LINKS.find((link) => link.platform === 'github')?.link).toBe(SOCIAL_PROFILES.links.github);
    expect(SOCIAL_LINKS.find((link) => link.platform === 'gitlab')?.link).toBe(SOCIAL_PROFILES.links.gitlab);
    expect(SOCIAL_LINKS.find((link) => link.platform === 'linkedin')?.link).toBe(SOCIAL_PROFILES.links.linkedin);
  });

  it('only shows GitHub and LinkedIn in navigation', () => {
    expect(NAV_SOCIAL_LINKS.map((link) => link.platform)).toEqual(['github', 'linkedin']);
  });
});
