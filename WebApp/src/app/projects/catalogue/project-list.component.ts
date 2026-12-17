import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import {
  heroArrowPath,
  heroChevronRight,
  heroCodeBracket,
  heroDocumentText,
  heroSquare3Stack3d,
} from '@ng-icons/heroicons/outline';

import { GridKeyboardNavDirective } from '../../shared/directives/grid-keyboard-nav.directive';

interface ProjectRow {
  title: string;
  route: string;
  company: string;
  description: string;
  technologies: readonly string[];
  isNew?: boolean;
}

@Component({
  selector: 'app-project-list',
  imports: [RouterLink, NgIcon],
  hostDirectives: [GridKeyboardNavDirective],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectListComponent {
  readonly projects = input.required<readonly ProjectRow[]>();
  readonly layout = input<'catalogue' | 'compact' | 'resume'>('catalogue');
  protected readonly glyphs = [heroArrowPath, heroSquare3Stack3d, heroCodeBracket, heroDocumentText];
  protected readonly chevron = heroChevronRight;
}
