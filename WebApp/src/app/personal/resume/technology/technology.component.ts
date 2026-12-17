import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GITHUB_METRICS } from '../../../shared/data/github-metrics';
import { formatIsoDate } from '../../../shared/utils/date.utils';

@Component({
  selector: 'app-technology',
  templateUrl: './technology.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
})
export class TechnologyComponent {
  protected readonly asOf = formatIsoDate(GITHUB_METRICS.asOf);
  protected readonly contributions = GITHUB_METRICS.repoMetrics;
}
