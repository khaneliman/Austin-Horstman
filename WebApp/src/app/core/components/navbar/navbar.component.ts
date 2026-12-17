import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroBars3, heroCommandLine, heroMagnifyingGlass, heroXMark } from '@ng-icons/heroicons/outline';
import { simpleNixos } from '@ng-icons/simple-icons';
import { ThemePickerComponent } from '../../../shared/components/theme-picker/theme-picker.component';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle.component';
import { CommandPaletteService } from '../../../shared/services/command-palette.service';
import { KeyboardShortcutsService } from '../../../shared/services/keyboard-shortcuts.service';
import { ShortcutsHelpService } from '../../../shared/services/shortcuts-help.service';
import { TerminalService } from '../../../shared/services/terminal.service';
import { SocialLinksComponent } from '../social-links/social-links.component';
import { activeTab, NAV_TABS } from './navbar.helpers';

@Component({
  selector: 'app-navbar',
  imports: [
    NgIconComponent,
    NgTemplateOutlet,
    RouterLink,
    RouterLinkActive,
    SocialLinksComponent,
    ThemePickerComponent,
    ThemeToggleComponent,
  ],
  providers: [provideIcons({ heroBars3, heroCommandLine, heroMagnifyingGlass, heroXMark, simpleNixos })],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'closeIfOutside($event)',
    '(document:focusin)': 'closeIfOutside($event)',
    '(keydown.escape)': 'onEscape()',
  },
})
export class NavbarComponent {
  private readonly router = inject(Router);
  private readonly shortcutsHelp = inject(ShortcutsHelpService);
  private readonly toggle = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');

  protected readonly palette = inject(CommandPaletteService);
  protected readonly terminal = inject(TerminalService);
  protected readonly singleKeysEnabled = inject(KeyboardShortcutsService).singleKeysEnabled;
  protected readonly tabs = NAV_TABS;
  protected readonly currentTab = computed(() =>
    activeTab(this.router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? this.router.url)
  );
  protected readonly menuOpen = linkedSignal({
    source: this.router.lastSuccessfulNavigation,
    computation: () => false,
  });

  constructor() {
    afterRenderEffect(() => {
      const menu = this.menu()?.nativeElement;
      if (menu) [...menu.querySelectorAll('a')].find((link) => link.getClientRects().length)?.focus();
    });
  }

  protected closeIfOutside(event: Event): void {
    const menu = this.menu()?.nativeElement;
    if (!menu) return;
    const path = event.composedPath();
    if (!path.includes(menu) && !path.includes(this.toggle().nativeElement)) this.menuOpen.set(false);
  }

  protected onEscape(): void {
    const menu = this.menu()?.nativeElement;
    // The inner palette picker handles the first Escape.
    if (!menu) return;
    const picker = menu.querySelector<HTMLButtonElement>('app-theme-picker button[aria-expanded="true"]');
    if (picker) picker.focus();
    else this.closeMenu();
  }

  private closeMenu(): void {
    this.menuOpen.set(false);
    this.toggle().nativeElement.focus();
  }

  protected openShortcutsHelp(): void {
    this.closeMenu();
    this.shortcutsHelp.open();
  }
}
