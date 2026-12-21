import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ModalDialogDirective } from '../../../shared/directives/modal-dialog.directive';
import { DialogService } from '../../../shared/services/dialog.service';
import { SHORTCUT_GROUPS } from '../../../shared/services/keyboard-shortcuts.helpers';
import { KeyboardShortcutsService } from '../../../shared/services/keyboard-shortcuts.service';

@Component({
  selector: 'app-shortcuts-help',
  imports: [ModalDialogDirective],
  templateUrl: './shortcuts-help.component.html',
  styleUrl: './shortcuts-help.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShortcutsHelpComponent {
  protected readonly dialogs = inject(DialogService);
  private readonly shortcuts = inject(KeyboardShortcutsService);

  readonly isOpen = computed(() => this.dialogs.active() === 'shortcuts');
  readonly groups = SHORTCUT_GROUPS;
  readonly singleKeysEnabled = this.shortcuts.singleKeysEnabled;

  onSingleKeysChange(event: Event): void {
    this.shortcuts.setSingleKeysEnabled((event.target as HTMLInputElement).checked);
  }

  close(): void {
    this.dialogs.close();
  }
}
