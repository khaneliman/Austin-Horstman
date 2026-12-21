import { describe, expect, it } from 'bun:test';
import { counts, traceProjects } from './stack-trace';

describe('Stack trace', () => {
  it('shows every match once, including technologies from child projects', () => {
    for (const [name, count] of counts) {
      const projects = traceProjects(name);
      expect(new Set(projects.map((project) => project.label)).size).toBe(count);
      for (const project of projects) expect(project.technologies).toContain(name);
    }
  });

  it.each([
    ['Nix', 'nix-ecosystem', ['home-manager', 'nixvim', 'nixpkgs']],
    ['Lua', 'nix-ecosystem', ['nixvim']],
    ['Lua', 'upstream-contributions', []],
    ['C++', 'upstream-contributions', ['waybar']],
    ['Stylix', 'khanelinix', ['khanelinix']],
  ] as const)('links %s to the matching case studies in %s', (name, id, slugs) => {
    const project = traceProjects(name).find((card) => card.id === id);
    expect(project?.links.map((link) => link.route)).toEqual(slugs.map((slug) => `/projects/personal/${slug}`));
  });
});
