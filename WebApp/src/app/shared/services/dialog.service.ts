import { DOCUMENT, Injectable, inject, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';

export type Dialog = 'search' | 'terminal' | 'shortcuts';

@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly document = inject(DOCUMENT);
  private readonly current = linkedSignal({
    source: inject(Router).lastSuccessfulNavigation,
    computation: (): Dialog | null => {
      this.returnTarget = null;
      return null;
    },
  });
  private returnTarget: HTMLElement | null = null;
  private returnTargetResolver?: (focused: HTMLElement | null) => HTMLElement | null;

  readonly active = this.current.asReadonly();

  registerReturnTargetResolver(resolver: (focused: HTMLElement | null) => HTMLElement | null): () => void {
    this.returnTargetResolver = resolver;
    return () => {
      if (this.returnTargetResolver === resolver) this.returnTargetResolver = undefined;
    };
  }

  open(dialog: Dialog): void {
    if (this.current() === null) this.captureReturnTarget();
    this.current.set(dialog);
  }

  toggle(dialog: Dialog): void {
    if (this.current() === dialog) {
      this.close();
    } else {
      this.open(dialog);
    }
  }

  close(options?: { restoreFocus?: boolean }): void {
    if (options?.restoreFocus === false) this.returnTarget = null;
    this.current.set(null);
  }

  restoreFocusIfClosed(): void {
    if (this.current() !== null || this.document.querySelector('dialog[open]')) return;
    const target = this.returnTarget;
    this.returnTarget = null;
    if (target?.isConnected) {
      target.focus({ preventScroll: true });
    }
  }

  private captureReturnTarget(): void {
    const active = this.document.activeElement instanceof HTMLElement ? this.document.activeElement : null;
    const resolved = this.returnTargetResolver ? this.returnTargetResolver(active) : active;
    this.returnTarget = resolved && resolved !== this.document.body ? resolved : null;
  }
}
