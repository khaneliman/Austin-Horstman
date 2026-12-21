import snapshot from './merges.json';
import { type OrbitStory, orbitStories, studies } from './orbit-stories';

export interface OrbitMerge {
  repoId: number;
  number: number;
  date: string;
  title: string;
  href: string;
  story?: OrbitStory;
  impact?: string;
}

export interface OrbitRepository {
  id: number;
  slug: string;
  name: string;
  owner: string;
  color: string;
  icon: string;
  rows: readonly OrbitMerge[];
  lead: OrbitMerge;
}

export const orbitDate = snapshot.date;
export const orbitAuthor = snapshot.author;
const palette = ['#66d6ff', '#ff97d2', '#59f4c3', '#ff9784', '#ffd273', '#c3a1ff', '#8da4ff', '#65f0ff'] as const;

const groups = snapshot.repositories.map((slug, id) => {
  const study = studies.find((s) => s.slug === slug);
  const story = orbitStories.find((s) => s.repo === slug);
  const rows: OrbitMerge[] = [];
  return { slug, id, story, study, rows };
});

export const orbitMerges = snapshot.merges.map(([repoId, number, date, title]): OrbitMerge => {
  const group = typeof repoId === 'number' && groups[repoId];
  if (!group || typeof number !== 'number' || typeof date !== 'string' || typeof title !== 'string') {
    throw new Error(`Invalid merge in the ${orbitDate} snapshot: ${repoId}/${number}`);
  }
  const story = group.story?.number === number ? group.story : undefined;
  const impact = story?.text ?? group.study?.pullRequests.find((pr) => pr.number === number)?.impact;
  const row = {
    repoId: group.id,
    number,
    date,
    title,
    href: `https://github.com/${group.slug}/pull/${number}`,
    story,
    impact,
  };
  group.rows.push(row);
  return row;
});

export const orbitRepositories = groups.map(({ slug, id, study, story, rows }): OrbitRepository => {
  const lead = rows.find((row) => row.story) ?? rows.find((row) => row.impact) ?? rows[0];
  if (!lead) throw new Error(`Missing merges for ${slug}`);
  const split = slug.indexOf('/');
  return {
    id,
    slug,
    name: study?.repo ?? slug.slice(split + 1),
    owner: slug.slice(0, split),
    color: story?.color ?? palette[id % palette.length] ?? palette[0],
    icon: story?.icon ?? (slug === 'khaneliman/Austin-Horstman' ? 'heroWindow' : 'heroCodeBracket'),
    rows,
    lead,
  };
});

export const featuredRepositories = orbitStories
  .filter((s) => s.label)
  .map((story) => {
    const repo = orbitRepositories.find((p) => p.lead.story === story);
    if (!repo) throw new Error(`Missing featured merge: ${story.repo}#${story.number}`);
    return repo;
  });

export function repositoryFor(merge: OrbitMerge): OrbitRepository {
  const repo = orbitRepositories[merge.repoId];
  if (!repo) throw new Error(`Unknown repository: ${merge.repoId}`);
  return repo;
}

export function monthlyActivity(rows: readonly OrbitMerge[], range = rows) {
  const first = Number(range.at(-1)?.date.slice(0, 4));
  const last = Number(range[0]?.date.slice(0, 4));
  const years = Array.from({ length: last - first + 1 }, (_, i) => ({
    year: first + i,
    months: Array<number>(12).fill(0),
    count: 0,
  }));
  let peak = 0;
  for (const row of rows) {
    const year = years[Number(row.date.slice(0, 4)) - first];
    const month = Number(row.date.slice(5, 7)) - 1;
    if (!year || month < 0 || month > 11) throw new Error(`Invalid merge date: ${row.date}`);
    year.count++;
    const total = (year.months[month] ?? 0) + 1;
    year.months[month] = total;
    peak = Math.max(peak, total);
  }
  return { years, peak };
}
