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
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { PickerKeysDirective } from '../shared/directives/picker-keys.directive';
import { type OrbitMerge, orbitRepositories } from './orbit-data';

@Component({
  selector: 'app-orbit-picker',
  imports: [NgIcon, PickerKeysDirective],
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
}
