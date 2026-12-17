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
import type { professionalCards } from './catalogue';

@Component({
  selector: 'app-project-list',
  imports: [RouterLink, NgIcon],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectListComponent {
  readonly projects = input.required<Readonly<typeof professionalCards>>();
  readonly compact = input(false);
  protected readonly glyphs = [heroArrowPath, heroSquare3Stack3d, heroCodeBracket, heroDocumentText];
  protected readonly chevron = heroChevronRight;
}
