import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  type ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { type OrbitMerge, orbitMerges, orbitRepositories, repositoryFor } from './orbit-data';

type PickerMode = 'repos' | 'highlights';

const choices = {
  repos: orbitRepositories.map((repo) => ({ repo, row: repo.lead })),
  highlights: orbitMerges.filter((row) => row.impact).map((row) => ({ repo: repositoryFor(row), row })),
};

@Component({
  selector: 'app-orbit-picker',
  imports: [NgIcon],
  host: { '(keydown)': 'onKeydown($event)' },
  templateUrl: './orbit-picker.component.html',
  styleUrl: './orbit-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrbitPickerComponent {
  readonly merge = input.required<OrbitMerge>();
  readonly pick = output<OrbitMerge>();
  readonly highlightCount = choices.highlights.length;

  private readonly changes = inject(ChangeDetectorRef);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly options = viewChildren<ElementRef<HTMLButtonElement>>('option');

  protected readonly mode = signal<PickerMode | null>(null);
  protected readonly query = signal('');
  protected readonly results = computed(() => {
    const mode = this.mode();
    if (!mode) return [];
    const term = this.query().trim().toLowerCase();
    return choices[mode].filter(({ repo, row }) => {
      const text =
        mode === 'repos' ? '' : `#${row.number} ${row.title} ${row.story?.title ?? ''} ${row.story?.label ?? ''}`;
      return `${repo.slug} ${repo.name} ${text}`.toLowerCase().includes(term);
    });
  });

  open(mode: PickerMode): void {
    this.mode.set(mode);
    this.query.set('');
    // Render the correct accessible name before the browser announces the dialog.
    this.changes.detectChanges();
    this.dialog().nativeElement.showModal();
    this.search().nativeElement.focus();
  }

  protected choose(row: OrbitMerge): void {
    this.dialog().nativeElement.close();
    this.pick.emit(row);
  }

  protected onKeydown(event: KeyboardEvent): void {
    event.stopPropagation();
    if (event.isComposing) return;
    const search = this.search().nativeElement;
    if (event.key === 'Enter' && event.target === search) {
      event.preventDefault();
      const first = this.results()[0];
      if (first) this.choose(first.row);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const options = this.options();
      const index = options.findIndex((option) => option.nativeElement === event.target);
      const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? options.length - 1 : index - 1;
      (options[next]?.nativeElement ?? search).focus();
    }
  }
}
