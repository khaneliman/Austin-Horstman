import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight, heroArrowUpRight, heroCircleStack, heroCodeBracket } from '@ng-icons/heroicons/outline';
import { simpleAngular, simpleDotnet, simpleNixos, simpleTypescript } from '@ng-icons/simple-icons';
import { parseCatalogueFilters } from '../../../projects/catalogue/catalogue';
import { GITHUB_METRICS } from '../../../shared/data/github-metrics';
import { formatIsoDate } from '../../../shared/utils/date.utils';
import { traceProjects } from './stack-trace';
import { TechnologyPickerComponent } from './technology-picker.component';

const featured = new Map([
  ['Angular', { icon: simpleAngular, color: '#ff5489' }],
  ['.NET', { icon: simpleDotnet, color: '#c8b1ff' }],
  ['Nix', { icon: simpleNixos, color: '#92d9ff' }],
  ['TypeScript', { icon: simpleTypescript, color: '#7dbeff' }],
  ['SQL Server', { icon: heroCircleStack, color: '#ff9eab' }],
]);

function routeWires(ports: HTMLButtonElement[], chip: HTMLElement, output: boolean) {
  const size = chip.offsetWidth;
  const endX = chip.offsetLeft + (output ? size : 0);
  const center = chip.offsetTop + chip.offsetHeight / 2;
  return ports.map((port, index) => {
    const x = port.offsetLeft + (output ? 0 : port.offsetWidth);
    const y = port.offsetTop + port.offsetHeight / 2;
    // Leave the center pin free for even banks. Pin spacing follows the chip artwork.
    const lane = index - (ports.length - 1) / 2;
    const pin = Math.sign(lane) * Math.ceil(Math.abs(lane));
    const endY = center + (pin * size) / Math.max(10, ports.length + 2);
    const bend = x + (endX - x) * (0.2 + (1.1 * Math.abs(lane)) / ports.length);
    const cut = Math.min(24, Math.abs(endX - x) * 0.18, Math.abs(endY - y) / 2);
    const dx = output ? -cut : cut;
    const dy = Math.sign(endY - y) * cut;
    const path = `M${x} ${y} H${bend - dx} L${bend} ${y + dy} V${endY - dy} L${bend + dx} ${endY} H${endX}`;
    return { key: port.value, trackKey: `${output ? 'out' : 'in'}:${port.value}`, output, path, x: bend, y: y + dy };
  });
}

@Component({
  selector: 'app-technology',
  templateUrl: './technology.component.html',
  styleUrl: './technology.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgIcon, TechnologyPickerComponent],
  providers: [provideIcons({ heroArrowRight, heroArrowUpRight })],
})
export class TechnologyComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly query = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  private readonly processor = viewChild.required<ElementRef<HTMLElement>>('processor');
  private readonly inputs = viewChildren<ElementRef<HTMLButtonElement>>('inputPort');
  private readonly outputs = viewChildren<ElementRef<HTMLButtonElement>>('outputPort');
  protected readonly wires = signal<ReturnType<typeof routeWires>>([]);
  protected readonly technology = computed(
    () => parseCatalogueFilters(this.query(), 'all').technologies[0] ?? 'Angular'
  );
  protected readonly ports = computed(() => [...new Set([...featured.keys(), this.technology()])]);
  protected readonly chip = computed(
    () => featured.get(this.technology()) ?? { icon: heroCodeBracket, color: '#70f7d1' }
  );
  protected readonly projects = computed(() => traceProjects(this.technology()));
  protected readonly selected = computed(() => {
    const id = this.query().get('project');
    return this.projects().find((project) => project.id === id) ?? this.projects()[0];
  });
  protected readonly asOf = formatIsoDate(GITHUB_METRICS.asOf);
  protected readonly contributions = GITHUB_METRICS.repoMetrics;

  constructor() {
    afterRenderEffect((onCleanup) => {
      const chip = this.processor().nativeElement;
      const inputs = this.inputs().map((port) => port.nativeElement);
      const outputs = this.outputs().map((port) => port.nativeElement);
      const observer = new ResizeObserver(() => {
        this.wires.set([...routeWires(inputs, chip, false), ...routeWires(outputs, chip, true)]);
      });
      for (const element of [chip, ...inputs, ...outputs]) observer.observe(element);
      onCleanup(() => observer.disconnect());
    });
  }

  protected trace(technology: string, project?: string): void {
    if (technology === this.technology() && (!project || project === this.selected()?.id)) return;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { technology, project },
      replaceUrl: true,
      scroll: 'manual',
    });
  }
}
