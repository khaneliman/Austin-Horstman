import { DecimalPipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight, heroDocumentText } from '@ng-icons/heroicons/outline';
import { simpleNixos } from '@ng-icons/simple-icons';
import { personalCards, professionalCards, selectedProjects } from '../projects/catalogue/catalogue';
import { ProjectListComponent } from '../projects/catalogue/project-list.component';
import { GITHUB_METRICS } from '../shared/data/github-metrics';
import { getPersonalProfile } from '../shared/data/profile';
import { formatIsoDate } from '../shared/utils/date.utils';

@Component({
  selector: 'app-home',
  imports: [DecimalPipe, NgOptimizedImage, RouterLink, NgIcon, ProjectListComponent],
  providers: [provideIcons({ heroArrowRight, heroDocumentText, simpleNixos })],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly hearts = [1, 2, 3] as const;
  protected readonly profile = getPersonalProfile();
  protected readonly selectedProjects = selectedProjects;
  protected readonly projectCount = professionalCards.length + personalCards.length;
  protected readonly githubMetrics = GITHUB_METRICS;
  protected readonly asOf = formatIsoDate(GITHUB_METRICS.asOf);
}
