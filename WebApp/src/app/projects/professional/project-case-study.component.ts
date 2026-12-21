import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ProjectDetailTemplateComponent } from '../../shared/components/project-detail-template/project-detail-template.component';
import { ProjectSlug } from '../../shared/data/project-configurations';
import { ProjectDetailConfig } from '../../shared/interfaces/project-detail.interface';
import { resolveCaseStudy } from './case-study';

/** Renders the case study named by its route's data (see caseStudyRoute). */
@Component({
  selector: 'app-project-case-study',
  template: `<app-project-detail-template [config]="config()" />`,
  imports: [ProjectDetailTemplateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCaseStudyComponent {
  readonly project = input.required<ProjectSlug>();
  readonly overrides = input<Partial<ProjectDetailConfig>>();
  protected readonly config = computed(() =>
    resolveCaseStudy({ project: this.project(), overrides: this.overrides() })
  );
}
