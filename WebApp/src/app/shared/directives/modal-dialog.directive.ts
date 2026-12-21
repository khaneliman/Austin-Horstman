import { afterRenderEffect, Directive, DOCUMENT, ElementRef, inject, input } from '@angular/core';
import { DialogService } from '../services/dialog.service';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

@Directive({
  selector: 'dialog[appModalDialog]',
  host: {
    closedby: 'any',
    '(cancel)': 'onNativeCancel($event)',
    '(close)': 'onNativeClose()',
    '(keydown.tab)': 'onTab($event)',
    '(keydown.shift.tab)': 'onTab($event)',
  },
})
export class ModalDialogDirective {
  readonly open = input.required<boolean>({ alias: 'appModalDialog' });

  private readonly dialog = inject<ElementRef<HTMLDialogElement>>(ElementRef);
  private readonly dialogs = inject(DialogService);
  private readonly document = inject(DOCUMENT);

  constructor() {
    afterRenderEffect(() => {
      const el = this.dialog.nativeElement;
      if (this.open()) {
        const opened = !el.open;
        if (opened) el.showModal();
        if (opened || !el.contains(this.document.activeElement)) {
          const target = el.querySelector<HTMLElement>('[data-dialog-focus]') ?? this.focusables(el)[0] ?? el;
          if (target === el) el.tabIndex = -1;
          target.focus();
        }
      } else if (el.open) {
        el.close();
        this.dialogs.restoreFocusIfClosed();
      }
    });
  }

  protected onNativeCancel(event: Event): void {
    // Let Angular tear down the closed state before hiding the dialog so a rapid
    // Escape -> reopen cannot coalesce open() from true -> false -> true.
    event.preventDefault();
    if (this.open()) this.dialogs.close();
  }

  protected onNativeClose(): void {
    if (!this.dialog.nativeElement.open && this.open()) this.dialogs.close();
    this.dialogs.restoreFocusIfClosed();
  }

  protected onTab(event: Event): void {
    if (!(event instanceof KeyboardEvent)) return;
    const el = this.dialog.nativeElement;
    if (!el.open) return;

    const targets = this.focusables(el);
    const first = targets[0];
    const last = targets.at(-1);
    const active = this.document.activeElement;

    if (!first || !last) {
      event.preventDefault();
      el.tabIndex = -1;
      el.focus();
    } else if (!el.contains(active) || (event.shiftKey && active === first) || (!event.shiftKey && active === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  private focusables(el: HTMLElement): HTMLElement[] {
    return [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (element) => element.tabIndex >= 0 && element.getClientRects().length > 0 && !element.closest('[inert]')
    );
  }
}
