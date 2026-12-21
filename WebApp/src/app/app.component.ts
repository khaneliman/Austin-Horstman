import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CommandPaletteComponent } from './core/components/command-palette/command-palette.component';
import { FooterComponent } from './core/components/footer/footer.component';
import { LinkHintsComponent } from './core/components/link-hints/link-hints.component';
import { NavbarComponent } from './core/components/navbar/navbar.component';
import { ShortcutsHelpComponent } from './core/components/shortcuts-help/shortcuts-help.component';
import { TerminalEasterEggComponent } from './core/components/terminal-easter-egg/terminal-easter-egg.component';
import { DialogService } from './shared/services/dialog.service';
import { LinkHintsService } from './shared/services/link-hints.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterLink,
    RouterOutlet,
    FooterComponent,
    NavbarComponent,
    CommandPaletteComponent,
    ShortcutsHelpComponent,
    LinkHintsComponent,
    TerminalEasterEggComponent,
  ],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly dialogs = inject(DialogService);
  protected readonly hintsActive = inject(LinkHintsService).isActive;
}
