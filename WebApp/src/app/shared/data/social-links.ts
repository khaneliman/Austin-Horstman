import { SocialLink } from '../types';

export const SOCIAL_PROFILES = {
  links: {
    facebook: 'https://facebook.com/khaneliman',
    twitter: 'https://twitter.com/khaneliman12',
    instagram: 'https://instagram.com/khaneliman',
    github: 'https://github.com/khaneliman',
    gitlab: 'https://gitlab.com/khaneliman',
    linkedin: 'https://linkedin.com/in/austin-horstman-94963a76',
  },
} as const;

const NAV_PLATFORMS = new Set<SocialLink['platform']>(['github', 'linkedin']);

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    platform: 'facebook',
    link: SOCIAL_PROFILES.links.facebook,
    iconName: 'simpleFacebook',
    tooltip: 'Follow me on Facebook',
  },
  {
    platform: 'twitter',
    link: SOCIAL_PROFILES.links.twitter,
    iconName: 'simpleX',
    tooltip: 'Follow me on Twitter',
  },
  {
    platform: 'instagram',
    link: SOCIAL_PROFILES.links.instagram,
    iconName: 'simpleInstagram',
    tooltip: 'Follow me on Instagram',
  },
  {
    platform: 'github',
    link: SOCIAL_PROFILES.links.github,
    iconName: 'simpleGithub',
    tooltip: 'View GitHub profile',
  },
  {
    platform: 'gitlab',
    link: SOCIAL_PROFILES.links.gitlab,
    iconName: 'simpleGitlab',
    tooltip: 'Follow on GitLab',
  },
  {
    platform: 'linkedin',
    link: SOCIAL_PROFILES.links.linkedin,
    iconName: 'linkedinIcon',
    tooltip: 'Connect on LinkedIn',
  },
];

export const NAV_SOCIAL_LINKS: readonly SocialLink[] = SOCIAL_LINKS.filter((site) => NAV_PLATFORMS.has(site.platform));
