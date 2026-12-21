import { expect, it } from 'bun:test';
import { orbitRepositories } from '../data/orbit-data';
import { createOrbitProjection } from './orbit-renderer';

it('keeps the outer planets in frame through rotation and picks visible planets by repository', () => {
  const selected = orbitRepositories.at(-1);
  if (!selected) throw new Error('Expected an orbit repository');
  const project = createOrbitProjection(orbitRepositories);
  for (const [width, height] of [
    [320, 480],
    [1280, 320],
  ] as const) {
    for (const tilt of [0.23, 0.67, Math.PI / 2]) {
      for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const { anchors, pick } = project({ width, height, tilt, turn, selected });
        expect(anchors).toHaveLength(orbitRepositories.length);
        for (const [id, { x, y, r, repo }] of anchors.entries()) {
          expect(orbitRepositories[id]).toBe(repo);
          expect(Math.min(x, width - x, y, height - y)).toBeGreaterThan(r);
          if (tilt === Math.PI / 2 || repo === selected) expect(pick(x, y)).toBe(repo);
        }
      }
    }
  }
});

it('picks an individual merge star in canvas coordinates, not empty space', () => {
  const first = orbitRepositories[0];
  if (!first) throw new Error('Expected an orbit repository');
  const selected = { ...first, rows: [first.lead] };
  const project = createOrbitProjection([selected]);
  const { dots, scale, midX, midY, pick } = project({ width: 800, height: 400, tilt: 0.67, turn: 1, selected });
  const [star] = dots;
  if (!star) throw new Error('Expected a merge star');
  expect(pick(midX + star.x * scale, midY + star.y * scale)).toBe(first.lead);
  expect(pick(0, 0)).toBeUndefined();
});
