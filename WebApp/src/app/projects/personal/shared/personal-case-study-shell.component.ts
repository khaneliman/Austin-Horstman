import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowLeft, heroArrowTopRightOnSquare } from '@ng-icons/heroicons/outline';
import { catalogueLink } from '../../../shared/components/project-detail-template/catalogue-link';
import { GITHUB_METRICS } from '../../../shared/data/github-metrics';
import { formatIsoDate } from '../../../shared/utils/date.utils';

export interface PersonalCaseStudy {
  title: string;
  description: string;
  repositoryUrl: string;
  technologies: string[];
  facts: { label: string; value: string }[];
  overview: string;
  sections: { title: string; items: string[] }[];
  contributions?: {
    repo: string;
    pullRequests: { number: number; title: string; mergedAt: string; impact: string }[];
  };
}

@Component({
  selector: 'app-personal-case-study-shell',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ heroArrowLeft, heroArrowTopRightOnSquare })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './personal-case-study-shell.component.html',
  styleUrl: './personal-case-study-shell.component.scss',
})
export class PersonalCaseStudyShellComponent {
  readonly study = input.required<PersonalCaseStudy>();
  private readonly router = inject(Router);
  protected readonly catalogue = computed(() => {
    const link = catalogueLink(this.router.lastSuccessfulNavigation()?.previousNavigation?.finalUrl);
    return link === '/projects' ? '/projects/personal' : link;
  });
  protected readonly asOf = formatIsoDate(GITHUB_METRICS.asOf);
  protected readonly metrics = computed(() =>
    GITHUB_METRICS.repoMetrics.find((metric) => metric.repo === this.study().contributions?.repo)
  );
  protected readonly pullRequests = computed(() =>
    (this.study().contributions?.pullRequests ?? []).map((pr) => ({
      ...pr,
      displayDate: formatIsoDate(pr.mergedAt),
    }))
  );
}
