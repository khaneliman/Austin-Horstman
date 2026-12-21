import {
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroXMark } from '@ng-icons/heroicons/outline';
import { PickerKeysDirective } from '../../shared/directives/picker-keys.directive';
import { type OrbitMerge, orbitRepositories } from '../data/orbit-data';
import { ORBIT_REPO_ICONS } from '../data/orbit-icons';

@Component({
  selector: 'app-orbit-picker',
  imports: [NgIcon, PickerKeysDirective],
  providers: [provideIcons({ ...ORBIT_REPO_ICONS, heroXMark })],
  templateUrl: './orbit-picker.component.html',
  styleUrl: './orbit-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrbitPickerComponent {
  readonly merge = input.required<OrbitMerge>();
  readonly pick = output<OrbitMerge>();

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
    this.dialog().nativeElement.showModal();
    this.search().nativeElement.focus();
  }

  protected selectFirst(event: Event): void {
    if (event instanceof KeyboardEvent && event.isComposing) return;
    event.preventDefault();
    const first = this.results()[0];
    if (first) this.choose(first.lead);
  }

  protected choose(row: OrbitMerge): void {
    this.dialog().nativeElement.close();
    this.pick.emit(row);
  }
}
