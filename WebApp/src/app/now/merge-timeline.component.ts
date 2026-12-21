import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { monthlyActivity, type OrbitMerge } from './orbit-data';

@Component({
  selector: 'app-merge-timeline',
  templateUrl: './merge-timeline.component.html',
  styleUrl: './merge-timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MergeTimelineComponent {
  readonly rows = input.required<readonly OrbitMerge[]>();
  readonly year = input<number>();
  readonly choose = output<number>();
  protected readonly activity = computed(() => monthlyActivity(this.rows()));
}
