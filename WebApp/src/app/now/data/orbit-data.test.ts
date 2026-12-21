import { expect, it } from 'bun:test';
import {
  featuredRepositories,
  monthlyActivity,
  orbitDate,
  orbitMerges,
  orbitRepositories,
  repositoryFor,
} from './orbit-data';
import { orbitStories, studies } from './orbit-stories';

it('keeps the public snapshot unique, dated and newest first with one trail per repository', () => {
  expect(new Set(orbitMerges.map((row) => row.href)).size).toBe(orbitMerges.length);
  expect(new Set(orbitRepositories.map((repo) => repo.slug)).size).toBe(orbitRepositories.length);
  let latest = orbitDate;
  for (const row of orbitMerges) {
    const repo = repositoryFor(row);
    expect(row.href).toMatch(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/[1-9]\d*$/);
    expect(repo.rows).toContain(row);
    expect(row.date <= latest).toBe(true);
    expect(new Date(row.date).toISOString().slice(0, 10)).toBe(row.date);
    latest = row.date;
  }
  const sizes = orbitRepositories.map((repo) => repo.rows.length);
  expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
});

it('leads with editorial picks rather than newer or more frequent work', () => {
  for (const story of orbitStories) {
    const repo = orbitRepositories.find((p) => p.slug === story.repo);
    expect(repo?.lead.story).toBe(story);
    expect(repo?.lead.href).toBe(`https://github.com/${story.repo}/pull/${story.number}`);
    if (story.related) expect(repo?.rows.some((row) => row.number === story.related)).toBe(true);
  }
  expect(featuredRepositories.map((repo) => repo.slug)).toContain('khaneliman/neotest-nix');
});

it('uses the same merge dates in the project case studies and Orbit', () => {
  for (const study of studies) {
    const repo = orbitRepositories.find((project) => project.slug === study.slug);
    for (const pr of study.pullRequests) {
      expect(repo?.rows.find((row) => row.number === pr.number)?.date).toBe(pr.mergedAt);
    }
  }
});

it('keeps empty years and counts December and January in different years', () => {
  const repo = orbitRepositories[0];
  if (!repo) throw new Error('Expected a repository');
  const rows = ['2026-01-02', '2026-01-01', '2024-12-31'].map((date) => ({ ...repo.lead, date }));
  const { years, peak } = monthlyActivity(rows);
  expect(peak).toBe(2);
  expect(years.map(({ year, count }) => [year, count])).toEqual([
    [2024, 1],
    [2025, 0],
    [2026, 2],
  ]);
  expect(years[0]?.months[11]).toBe(1);
  expect(years[2]?.months[0]).toBe(2);
  expect(monthlyActivity(rows.slice(0, 1), rows).years.map((period) => period.count)).toEqual([0, 0, 1]);
  expect(monthlyActivity([], rows).years.map((period) => period.count)).toEqual([0, 0, 0]);
});
