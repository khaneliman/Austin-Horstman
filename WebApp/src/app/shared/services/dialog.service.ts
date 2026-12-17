import { Injectable, inject, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';

type Dialog = 'search' | 'terminal' | 'shortcuts';

@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly current = linkedSignal({
    source: inject(Router).lastSuccessfulNavigation,
    computation: (): Dialog | null => null,
  });

  readonly active = this.current.asReadonly();

  open(dialog: Dialog): void {
    this.current.set(dialog);
  }

  toggle(dialog: Dialog): void {
    this.current.update((active) => (active === dialog ? null : dialog));
  }

  close(): void {
    this.current.set(null);
  }
}
