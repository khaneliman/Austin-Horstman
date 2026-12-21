import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  effect,
  inject,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroBars3, heroCommandLine, heroMagnifyingGlass, heroXMark } from '@ng-icons/heroicons/outline';
import { simpleNixos } from '@ng-icons/simple-icons';
import { ThemePickerComponent } from '../../../shared/components/theme-picker/theme-picker.component';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle.component';
import { DialogService } from '../../../shared/services/dialog.service';
import { KeyboardShortcutsService } from '../../../shared/services/keyboard-shortcuts.service';
import { SocialLinksComponent } from '../social-links/social-links.component';
import { activeTab, NAV_TABS } from './navbar.helpers';

@Component({
  selector: 'app-navbar',
  imports: [
    NgIcon,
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
    '(keydown.escape)': 'closeMenu()',
  },
})
export class NavbarComponent {
  protected readonly dialogs = inject(DialogService);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly toggle = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');

  protected readonly singleKeysEnabled = inject(KeyboardShortcutsService).singleKeysEnabled;
  protected readonly tabs = NAV_TABS;
  protected readonly currentTab = computed(() => {
    const url = this.router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? this.router.url;
    return this.router.routerState.snapshot.root.firstChild?.routeConfig?.path === '**' ? undefined : activeTab(url);
  });
  protected readonly menuOpen = linkedSignal({
    source: this.router.lastSuccessfulNavigation,
    computation: () => false,
  });

  constructor() {
    afterRenderEffect(() => {
      const menu = this.menu()?.nativeElement;
      if (menu) [...menu.querySelectorAll('a')].find((link) => link.getClientRects().length)?.focus();
    });
    effect((onCleanup) => {
      if (!this.menuOpen()) return;
      const close = (event: Event) => this.closeIfOutside(event);
      this.document.addEventListener('click', close);
      this.document.addEventListener('focusin', close);
      onCleanup(() => {
        this.document.removeEventListener('click', close);
        this.document.removeEventListener('focusin', close);
      });
    });
  }

  dialogReturnTarget(focused: HTMLElement | null): HTMLElement | null {
    // Moving focus into a dialog dismisses the menu and removes its links.
    return this.menu()?.nativeElement.contains(focused) ? this.toggle().nativeElement : focused;
  }

  protected closeIfOutside(event: Event): void {
    const menu = this.menu()?.nativeElement;
    if (!menu) return;
    const path = event.composedPath();
    if (!path.includes(menu) && !path.includes(this.toggle().nativeElement)) this.menuOpen.set(false);
  }

  protected closeMenu(): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    this.toggle().nativeElement.focus();
  }

  protected openShortcutsHelp(): void {
    this.closeMenu();
    this.dialogs.open('shortcuts');
  }
}
