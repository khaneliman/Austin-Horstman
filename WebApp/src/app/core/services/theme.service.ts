import { isPlatformBrowser } from '@angular/common';
import { computed, DestroyRef, DOCUMENT, effect, Injectable, inject, PLATFORM_ID, signal } from '@angular/core';
import { readPreference, savePreference } from '../../shared/utils/preferences';
import { isTheme, resolveTheme, Theme } from './theme-mode';
import { AVAILABLE_THEMES, DEFAULT_PALETTE, isThemeName, normalizeThemeName, ThemeName } from './theme-palette';

export type { Theme } from './theme-mode';
export type { ThemeName, ThemeOption } from './theme-palette';
export { AVAILABLE_THEMES, DEFAULT_PALETTE, isThemeName, normalizeThemeName } from './theme-palette';

const MODE_STORAGE_KEY = 'theme';
const PALETTE_STORAGE_KEY = 'theme-palette';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  private readonly _theme = signal<Theme>('light');
  private hasExplicitMode = false;
  private readonly _palette = signal<ThemeName>(DEFAULT_PALETTE);

  /** Light/dark mode. */
  readonly theme = this._theme.asReadonly();
  readonly isDarkMode = computed(() => this._theme() === 'dark');

  /** Active palette and the list of palettes available to pick from. */
  readonly palette = this._palette.asReadonly();
  readonly availableThemes = AVAILABLE_THEMES;

  constructor() {
    if (this.isBrowser) {
      this.initialize();
      this.setupEffects();
    }
  }

  private initialize(): void {
    const view = this.document.defaultView;
    const storage = view?.localStorage;
    const systemDark = view?.matchMedia?.('(prefers-color-scheme: dark)');
    const mode = readPreference(MODE_STORAGE_KEY, storage);
    this.hasExplicitMode = isTheme(mode);
    this._theme.set(resolveTheme(mode, systemDark?.matches ?? false));

    if (systemDark) {
      const followSystem = (event: MediaQueryListEvent) => {
        if (!this.hasExplicitMode) {
          this._theme.set(event.matches ? 'dark' : 'light');
        }
      };
      systemDark.addEventListener('change', followSystem);
      this.destroyRef.onDestroy(() => systemDark.removeEventListener('change', followSystem));
    }

    this._palette.set(normalizeThemeName(readPreference(PALETTE_STORAGE_KEY, storage)));
  }

  private setupEffects(): void {
    effect(() => {
      this.document.documentElement.classList.toggle('dark', this._theme() === 'dark');
    });

    effect(() => {
      this.document.documentElement.dataset['theme'] = this._palette();
    });
  }

  /** Apply and remember an explicit light/dark choice. */
  setTheme(theme: Theme): void {
    this.hasExplicitMode = true;
    this._theme.set(theme);
    if (this.isBrowser) {
      savePreference(MODE_STORAGE_KEY, theme, this.document.defaultView?.localStorage);
    }
  }

  toggleTheme(): void {
    this.setTheme(this._theme() === 'light' ? 'dark' : 'light');
  }

  /** Switch palette; ignores unknown names. */
  setThemeName(name: ThemeName): void {
    if (isThemeName(name)) {
      this._palette.set(name);
      if (this.isBrowser) {
        savePreference(PALETTE_STORAGE_KEY, name, this.document.defaultView?.localStorage);
      }
    }
  }
}
