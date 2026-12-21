import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { monthlyActivity, type OrbitMerge, orbitMerges } from '../data/orbit-data';

@Component({
  selector: 'app-merge-timeline',
  templateUrl: './merge-timeline.component.html',
  styleUrl: './merge-timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MergeTimelineComponent {
  readonly rows = input.required<readonly OrbitMerge[]>();
  readonly year = input<number>();
  readonly archive = input(false);
  readonly choose = output<number>();
  protected readonly activity = computed(() =>
    monthlyActivity(this.rows(), this.archive() ? orbitMerges : this.rows())
  );
}
