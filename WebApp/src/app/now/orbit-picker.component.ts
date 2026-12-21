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
import { type OrbitMerge, orbitRepositories } from './orbit-data';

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

  private readonly changes = inject(ChangeDetectorRef);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly options = viewChildren<ElementRef<HTMLButtonElement>>('option');

  protected readonly active = signal(false);
  protected readonly query = signal('');
  protected readonly results = computed(() => {
    if (!this.active()) return [];
    const term = this.query().trim().toLowerCase();
    return orbitRepositories.filter((repo) => `${repo.slug} ${repo.name}`.toLowerCase().includes(term));
  });

  open(): void {
    this.active.set(true);
    this.query.set('');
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
      if (first) this.choose(first.lead);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const options = this.options();
      const index = options.findIndex((option) => option.nativeElement === event.target);
      const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? options.length - 1 : index - 1;
      (options[next]?.nativeElement ?? search).focus();
    }
  }
}
