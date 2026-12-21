import { describe, expect, it } from 'bun:test';
import { GITHUB_METRICS } from './github-metrics';
import { getRepoMergedPrs, getRepoMetrics, type TrackedRepoName } from './github-metrics-lookup';

describe('github-metrics lookup', () => {
  const repos: readonly TrackedRepoName[] = ['Nixpkgs', 'Home Manager', 'Nixvim', 'Waybar'];

  it('returns exact metrics for every tracked repository', () => {
    let sum = 0;
    for (const repo of repos) {
      const metric = getRepoMetrics(repo);
      expect(metric.repo).toBe(repo);
      expect(metric.mergedPrs).toBe(getRepoMergedPrs(repo));
      expect(metric.mergedPrs).toBeGreaterThan(0);
      sum += metric.mergedPrs;
    }
    expect(sum).toBe(GITHUB_METRICS.totalMergedPrs);
  });

  it('throws loudly when a repository is missing from GITHUB_METRICS', () => {
    expect(() => getRepoMetrics('UnknownRepo' as TrackedRepoName)).toThrow(
      "Missing GitHub contribution metrics for 'UnknownRepo'"
    );
  });
});
