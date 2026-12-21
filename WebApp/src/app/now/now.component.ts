import { DecimalPipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowDown, heroArrowUpRight, heroMagnifyingGlass, heroSparkles } from '@ng-icons/heroicons/outline';
import { formatIsoDate } from '../shared/utils/date.utils';
import { highlightCount } from './archive/merge-archive';
import { MergeArchiveComponent } from './archive/merge-archive.component';
import { buildRecentShipped, NOW_EXPLORING_ITEMS, NOW_FOCUS_ITEMS } from './data/now-content';
import {
  featuredRepositories,
  type OrbitMerge,
  orbitAuthor,
  orbitDate,
  orbitMerges,
  orbitRepositories,
  repositoryFor,
} from './data/orbit-data';
import { ORBIT_REPO_ICONS } from './data/orbit-icons';
import { OrbitDetailComponent, type OrbitSelection } from './orbit/orbit-detail.component';
import { OrbitMapComponent } from './orbit/orbit-map.component';
import { OrbitPickerComponent } from './orbit/orbit-picker.component';

function openingStory(): OrbitMerge {
  const row = featuredRepositories.find((p) => p.lead.story?.route === 'waybar')?.lead ?? orbitMerges[0];
  if (!row) throw new Error('Expected at least one public merge');
  return row;
}

@Component({
  selector: 'app-now',
  templateUrl: './now.component.html',
  styleUrl: './now.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DecimalPipe,
    NgOptimizedImage,
    RouterLink,
    NgIcon,
    OrbitMapComponent,
    OrbitDetailComponent,
    OrbitPickerComponent,
    MergeArchiveComponent,
  ],
  providers: [
    provideIcons({
      ...ORBIT_REPO_ICONS,
      heroArrowDown,
      heroArrowUpRight,
      heroMagnifyingGlass,
      heroSparkles,
    }),
  ],
})
export class NowComponent {
  protected readonly selection = signal<OrbitSelection>({ row: openingStory() });
  protected readonly project = computed(() => repositoryFor(this.selection().row));
  protected readonly featured = featuredRepositories;
  protected readonly snapshotDate = orbitDate;
  protected readonly asOf = formatIsoDate(orbitDate);
  protected readonly totalMergedPrs = orbitMerges.length;
  protected readonly highlightCount = highlightCount;
  protected readonly repoCount = orbitRepositories.length;
  readonly githubUser = orbitAuthor;
  readonly githubProfileUrl = `https://github.com/${this.githubUser}`;
  // ghchart returns a static SVG, no API key required. Catppuccin teal (#179299)
  // matches the site accent and reads cleanly on both paper and slate.
  readonly heatmapUrl = `https://ghchart.rshah.org/179299/${this.githubUser}`;

  readonly focusItems = NOW_FOCUS_ITEMS;
  protected readonly shipped = buildRecentShipped();
  readonly exploring = NOW_EXPLORING_ITEMS;
}
