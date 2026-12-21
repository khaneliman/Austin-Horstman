import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroMagnifyingGlass, heroXMark } from '@ng-icons/heroicons/outline';
import { PickerKeysDirective } from '../../../shared/directives/picker-keys.directive';
import { counts } from './stack-trace';

const options = Array.from(counts, ([name, count]) => ({ name, count, key: name.toLowerCase() }));

@Component({
  selector: 'app-technology-picker',
  imports: [NgIcon, PickerKeysDirective],
  providers: [provideIcons({ heroMagnifyingGlass, heroXMark })],
  templateUrl: './technology-picker.component.html',
  styleUrl: './technology-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TechnologyPickerComponent {
  readonly selected = input.required<string>();
  readonly pick = output<string>();
  protected readonly search = signal<string | null>(null);
  protected readonly matches = computed(() => {
    const term = this.search()?.trim().toLowerCase();
    if (term === undefined) return [];
    if (!term) return options;
    // Enter chooses the first result. An exact "WSL" must beat "nixos-wsl".
    return options
      .filter(({ key }) => key.includes(term))
      .sort((a, b) => Number(b.key === term) - Number(a.key === term));
  });

  protected selectFirst(event: Event, dialog: HTMLDialogElement): void {
    if (event instanceof KeyboardEvent && event.isComposing) return;
    event.preventDefault();
    const first = this.matches()[0];
    if (!first) return;
    dialog.close();
    this.pick.emit(first.name);
  }
}
