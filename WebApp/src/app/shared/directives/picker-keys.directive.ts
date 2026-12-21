import { ChangeDetectorRef, Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'dialog[appPickerKeys]',
  host: { '(keydown)': 'onKeydown($event)' },
})
export class PickerKeysDirective {
  private readonly dialog = inject<ElementRef<HTMLDialogElement>>(ElementRef);
  private readonly changes = inject(ChangeDetectorRef);

  protected onKeydown(event: KeyboardEvent): void {
    // Page shortcuts must not run behind a native modal.
    event.stopPropagation();
    if (event.isComposing || !['Enter', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const dialog = this.dialog.nativeElement;
    const search = dialog.querySelector('input');
    // A key can arrive before Angular renders the results of the last input event.
    if (event.target === search) this.changes.detectChanges();
    const options = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-picker-option]'));
    if (event.key === 'Enter') {
      if (event.target !== search) return;
      event.preventDefault();
      options[0]?.click();
      return;
    }

    event.preventDefault();
    const index = options.findIndex((option) => option === event.target);
    const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? options.length - 1 : index - 1;
    (options[next] ?? search)?.focus();
  }
}
