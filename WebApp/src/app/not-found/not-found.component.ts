import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DialogService } from '../shared/services/dialog.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-banner story grid min-h-[60svh] items-center md:min-h-[75svh]">
      <div class="page-width">
        <div class="path">~/404</div>
        <h1>Page not found</h1>
        <p>That link may be out of date, or there may be a typo in the address.</p>
        <div class="mt-5 inline-grid grid-cols-[auto_auto] gap-3 sm:flex sm:flex-wrap">
          <button type="button" class="action-primary" (click)="dialogs.open('search')">Search portfolio</button>
          <a class="action-secondary" routerLink="/home">Home</a>
          <a class="action-secondary" routerLink="/projects">Projects</a>
          <a class="action-secondary" routerLink="/personal/resume">Résumé</a>
        </div>
      </div>
    </header>
  `,
})
export class NotFoundComponent {
  protected readonly dialogs = inject(DialogService);
}
