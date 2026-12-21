import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import {
  heroBugAnt,
  heroCircleStack,
  heroCodeBracket,
  heroCube,
  heroGlobeAlt,
  heroUserGroup,
} from '@ng-icons/heroicons/outline';

@Component({
  selector: 'app-coursework',
  imports: [NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="mt-4 grid gap-x-8 gap-y-4 text-(--color-muted) sm:grid-cols-2 lg:grid-cols-3 print:gap-y-2">
      @for (topic of topics; track topic.name) {
        <li class="flex items-start gap-3">
          <ng-icon [svg]="topic.icon" color="var(--color-info)" aria-hidden="true" />
          {{ topic.name }}
        </li>
      }
    </ul>
  `,
})
export class CourseworkComponent {
  protected readonly topics = [
    { icon: heroCodeBracket, name: 'Programming fundamentals and the software development lifecycle' },
    { icon: heroCircleStack, name: 'Database design, implementation and management' },
    { icon: heroGlobeAlt, name: 'Web development technologies and frameworks' },
    { icon: heroCube, name: 'Object-oriented programming' },
    { icon: heroBugAnt, name: 'Software testing, debugging and quality assurance' },
    { icon: heroUserGroup, name: 'Project management and team collaboration' },
  ];
}
