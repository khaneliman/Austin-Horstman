import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  effect,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  buildCommandIndex,
  CommandEntry,
  CommandKind,
  RankedCommandEntry,
  rankCommandEntries,
} from '../../../shared/services/command-index';
import { DialogService } from '../../../shared/services/dialog.service';
import { ThemeService } from '../../../shared/services/theme.service';
import { AVAILABLE_THEMES } from '../../../shared/services/theme-palette';
import { SOCIAL_PROFILES } from '../../services/social-links.service';

type CopyState = { kind: 'copying' } | { kind: 'copied' } | { kind: 'failed'; url: string };

const KIND_LABEL: Record<CommandKind, string> = {
  page: 'Page',
  company: 'Company',
  project: 'Case Study',
  personal: 'Open Source',
  action: 'Action',
};

const KIND_GLYPH: Record<CommandKind, string> = {
  page: '→',
  company: '◆',
  project: '§',
  personal: '✦',
  action: '⚡',
};

// Side-effecting and outbound commands. Declared here (not in the service)
// because they reach core-layer concerns: the theme service, the clipboard,
// and SOCIAL_PROFILES — importing those into shared/ would invert the layering.
const ACTION_ENTRIES: CommandEntry[] = [
  {
    id: 'action:theme',
    kind: 'action',
    label: 'Toggle theme',
    hint: 'Switch between light and dark',
    target: 'action',
    action: { kind: 'toggle-theme' },
    keywords: 'dark light mode appearance color scheme',
  },
  {
    id: 'action:copy-link',
    kind: 'action',
    label: 'Copy link to this page',
    hint: 'Copy the current URL to your clipboard',
    target: 'action',
    action: { kind: 'copy-link' },
    keywords: 'share url clipboard',
  },
  {
    id: 'action:github',
    kind: 'action',
    label: 'GitHub',
    hint: 'github.com/khaneliman',
    target: 'external',
    url: SOCIAL_PROFILES.links.github,
    keywords: 'open source code repositories nix',
  },
  {
    id: 'action:linkedin',
    kind: 'action',
    label: 'LinkedIn',
    hint: 'Connect professionally',
    target: 'external',
    url: SOCIAL_PROFILES.links.linkedin,
    keywords: 'connect network hire',
  },
  {
    id: 'action:hire',
    kind: 'action',
    label: 'sudo hire-me',
    hint: 'Jump to the contact page',
    target: 'route',
    route: '/personal/contact',
    keywords: 'hire job contact work opportunity recruit',
  },
  ...AVAILABLE_THEMES.map(
    (option): CommandEntry => ({
      id: `action:theme:${option.id}`,
      kind: 'action',
      label: `Theme: ${option.label}`,
      hint: 'Switch color palette',
      target: 'action',
      action: { kind: 'set-palette', palette: option.id },
      keywords: `colorscheme palette theme nvim neovim ${option.id}`,
    })
  ),
];

@Component({
  selector: 'app-command-palette',
  templateUrl: './command-palette.component.html',
  styleUrl: './command-palette.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'handleShortcut($event)',
  },
})
export class CommandPaletteComponent {
  protected readonly dialogs = inject(DialogService);
  private readonly router = inject(Router);
  private readonly theme = inject(ThemeService);
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly pageLink = viewChild<ElementRef<HTMLInputElement>>('pageLink');
  protected readonly copyState = signal<CopyState | null>(null);

  readonly isOpen = computed(() => this.dialogs.active() === 'search');
  readonly query = signal('');
  readonly activeIndex = signal(0);
  readonly kindLabel = KIND_LABEL;
  readonly kindGlyph = KIND_GLYPH;

  private readonly options = viewChildren<ElementRef<HTMLButtonElement>>('option');
  private readonly index = [...buildCommandIndex(), ...ACTION_ENTRIES];
  readonly results = computed<RankedCommandEntry[]>(() => rankCommandEntries(this.index, this.query()));

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.activeIndex.set(0);
        queueMicrotask(() => this.searchInput()?.nativeElement.focus());
      } else {
        this.query.set('');
        this.copyState.set(null);
      }
    });
    afterRenderEffect(() => this.pageLink()?.nativeElement.focus());
  }

  handleShortcut(event: KeyboardEvent): void {
    if (!this.isOpen() || event.target === this.pageLink()?.nativeElement) return;

    const max = this.results().length;
    if (!max) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      this.activeIndex.update((i) => (i + direction + max) % max);
      this.options()[this.activeIndex()]?.nativeElement.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = this.results()[this.activeIndex()];
      if (target) this.executeEntry(target.entry);
    }
  }

  onQueryChange(value: string): void {
    this.copyState.set(null);
    this.query.set(value);
    this.activeIndex.set(0);
  }

  executeEntry(entry: CommandEntry): void {
    switch (entry.target) {
      case 'action':
        switch (entry.action.kind) {
          case 'copy-link':
            void this.copyLink();
            return;
          case 'toggle-theme':
            this.theme.toggleTheme();
            break;
          case 'set-palette':
            this.theme.setThemeName(entry.action.palette);
            break;
        }
        break;
      case 'external':
        window.open(entry.url, '_blank', 'noopener,noreferrer');
        break;
      case 'route':
        void this.router.navigateByUrl(entry.route);
        break;
    }
    this.dialogs.close();
  }

  private async copyLink(): Promise<void> {
    this.searchInput()?.nativeElement.focus();
    if (this.copyState()?.kind === 'copying') return;

    const url = window.location.href;
    const pending: CopyState = { kind: 'copying' };
    this.copyState.set(pending);
    try {
      await navigator.clipboard.writeText(url);
      if (this.copyState() === pending) this.copyState.set({ kind: 'copied' });
    } catch {
      if (this.copyState() === pending) this.copyState.set({ kind: 'failed', url });
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.dialogs.close();
    }
  }
}
