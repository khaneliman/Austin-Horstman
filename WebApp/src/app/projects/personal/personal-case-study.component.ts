import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { getPersonalCaseStudy, PersonalCaseStudySlug } from '../../shared/data/personal-case-studies';
import { PersonalCaseStudyShellComponent } from './shared/personal-case-study-shell.component';

/** Renders the personal case study named by its route data (see personalCaseStudyRoute). */
@Component({
  selector: 'app-personal-case-study',
  imports: [PersonalCaseStudyShellComponent],
  template: '<app-personal-case-study-shell [study]="config()" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonalCaseStudyComponent {
  readonly study = input.required<PersonalCaseStudySlug>();
  protected readonly config = computed(() => getPersonalCaseStudy(this.study()));
}
