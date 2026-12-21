import '@angular/compiler';
import { describe, expect, it } from 'bun:test';
import { personalCaseStudyRoute } from '../../projects/personal/personal-case-study';
import { getPersonalCaseStudy, PERSONAL_CASE_STUDIES, PERSONAL_CASE_STUDY_SLUGS } from './personal-case-studies';
import { generatePersonalProjectsGrid } from './personal-projects';

describe('personal case studies', () => {
  it('generates valid routes with metadata for every personal case study slug', () => {
    expect(PERSONAL_CASE_STUDY_SLUGS).toEqual([
      'home-manager',
      'nixvim',
      'nixpkgs',
      'waybar',
      'khanelinix',
      'khanelivim',
    ]);

    for (const slug of PERSONAL_CASE_STUDY_SLUGS) {
      const study = getPersonalCaseStudy(slug);
      const route = personalCaseStudyRoute(slug);
      expect(route.path).toBe(slug);
      expect(route.title).toContain(study.routeTitle);
      expect(route.data?.['study']).toBe(slug);
      expect(route.data?.['description']).toBe(study.routeDescription);
      expect(new Set(study.technologies).size).toBe(study.technologies.length);
    }
  });

  it('keeps personal project card child technologies aligned with the canonical case study data', () => {
    const childrenByRoute = new Map(
      generatePersonalProjectsGrid()
        .flatMap((group) => group.projects)
        .filter((child) => child.route)
        .map((child) => [child.route, child])
    );

    for (const slug of PERSONAL_CASE_STUDY_SLUGS) {
      const child = childrenByRoute.get(`/projects/personal/${slug}`);
      expect(child).toBeDefined();
      expect(child?.technologies).toEqual(PERSONAL_CASE_STUDIES[slug].technologies);
    }
  });
});
