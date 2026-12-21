import { GITHUB_METRICS, type RepoContributionMetrics } from './github-metrics';

export type TrackedRepoName = 'Nixpkgs' | 'Home Manager' | 'Nixvim' | 'Waybar';

const METRICS_BY_REPO = new Map<string, RepoContributionMetrics>(
  GITHUB_METRICS.repoMetrics.map((metric) => [metric.repo, metric])
);

export function getRepoMetrics(repo: TrackedRepoName): RepoContributionMetrics {
  const metric = METRICS_BY_REPO.get(repo);
  if (!metric) {
    throw new Error(`Missing GitHub contribution metrics for '${repo}'`);
  }
  return metric;
}

export function getRepoMergedPrs(repo: TrackedRepoName): number {
  return getRepoMetrics(repo).mergedPrs;
}
