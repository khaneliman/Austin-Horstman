import { DestroyRef, DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { readPreference, savePreference } from '../../shared/utils/preferences';
import { matchesSequence, pushKey } from '../components/terminal-easter-egg/konami';
import { DialogService } from './dialog.service';
import {
  isEditableTarget,
  parseSingleKeyPreference,
  resolveGPrefixRoute,
  SHORTCUT_PREFIX_TIMEOUT_MS,
  SINGLE_KEY_SHORTCUTS_STORAGE_KEY,
} from './keyboard-shortcuts.helpers';
import { LinkHintsService } from './link-hints.service';

export {
  SHORTCUT_BINDINGS,
  SHORTCUT_GROUPS,
  type ShortcutBinding,
  type ShortcutGroup,
} from './keyboard-shortcuts.helpers';

const LINE_SCROLL_STEP_PX = 80;

@Injectable({ providedIn: 'root' })
export class KeyboardShortcutsService {
  protected readonly dialogs = inject(DialogService);
  private readonly router = inject(Router);
  private readonly linkHints = inject(LinkHintsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  private pendingPrefix: 'g' | null = null;
  private pendingTimer: ReturnType<typeof setTimeout> | null = null;
  private konamiBuffer: string[] = [];
  private initialized = false;

  private readonly _singleKeysEnabled = signal(
    parseSingleKeyPreference(readPreference(SINGLE_KEY_SHORTCUTS_STORAGE_KEY, this.document.defaultView?.localStorage))
  );
  /** Whether single-character shortcuts (j, k, g, f, /, ?, ...) respond. Modifier shortcuts are unaffected. */
  readonly singleKeysEnabled = this._singleKeysEnabled.asReadonly();

  setSingleKeysEnabled(enabled: boolean): void {
    this._singleKeysEnabled.set(enabled);
    savePreference(SINGLE_KEY_SHORTCUTS_STORAGE_KEY, enabled ? 'on' : 'off', this.document.defaultView?.localStorage);
    if (!enabled) {
      this.clearPrefix();
      this.linkHints.deactivate();
    }
  }

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    const handler = (event: KeyboardEvent) => this.handleKey(event);
    this.document.addEventListener('keydown', handler);
    this.destroyRef.onDestroy(() => {
      this.document.removeEventListener('keydown', handler);
      this.clearPrefix();
    });
  }

  private handleKey(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.clearPrefix();
      this.dialogs.toggle('search');
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isEditableTarget(event.target)) return;
    if (this.dialogs.active() && event.key !== '?') {
      this.clearPrefix();
      return;
    }
    if (!this.dialogs.active()) {
      this.konamiBuffer = pushKey(this.konamiBuffer, event.key);
      if (matchesSequence(this.konamiBuffer)) {
        this.konamiBuffer = [];
        this.clearPrefix();
        this.dialogs.open('terminal');
        return;
      }
    }
    // The off switch covers character keys (WCAG 2.1.4); arrow keys still wake
    // the card grid.
    if (!this._singleKeysEnabled() && event.key.length === 1) return;

    if (this.linkHints.isActive()) {
      this.handleHintsKey(event);
      return;
    }

    if (this.pendingPrefix === 'g') {
      const key = event.key;
      this.clearPrefix();
      if (key === 'g') {
        event.preventDefault();
        this.scrollToTop();
        return;
      }
      const route = resolveGPrefixRoute(key);
      if (route) {
        event.preventDefault();
        void this.router.navigateByUrl(route);
      }
      return;
    }

    if (event.key === 'g') {
      event.preventDefault();
      this.pendingPrefix = 'g';
      this.pendingTimer = setTimeout(() => this.clearPrefix(), SHORTCUT_PREFIX_TIMEOUT_MS);
      return;
    }

    if (event.key === 'G') {
      event.preventDefault();
      this.scrollToBottom();
      return;
    }

    if (event.key === '/' || event.key === ':') {
      event.preventDefault();
      this.dialogs.open('search');
      return;
    }

    if (event.key === '?') {
      event.preventDefault();
      this.dialogs.toggle('shortcuts');
      return;
    }

    if (event.key === 'j') {
      event.preventDefault();
      this.scrollBy(LINE_SCROLL_STEP_PX);
      return;
    }

    if (event.key === 'k') {
      event.preventDefault();
      this.scrollBy(-LINE_SCROLL_STEP_PX);
      return;
    }

    if (event.key === 'f') {
      event.preventDefault();
      this.linkHints.activate();
      return;
    }

    this.maybeWakeGrid(event);
  }

  private handleHintsKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.linkHints.deactivate();
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      this.linkHints.backspace();
      return;
    }
    if (event.key.length === 1) {
      event.preventDefault();
      const target = this.linkHints.appendKey(event.key);
      if (target) {
        this.activateHintTarget(target);
        this.linkHints.deactivate();
      }
    }
  }

  private activateHintTarget(el: HTMLElement): void {
    if (!el.isConnected) return;
    el.focus({ preventScroll: false });
    el.click();
  }

  /**
   * When the user presses an arrow key on a page that has a card grid, focus
   * the first card so the grid's keyboard nav directive takes over. Only fires
   * when nothing specific is focused (body or <main>), so it does not steal
   * arrow keys from inputs, links, the navbar, or overlays.
   */
  private maybeWakeGrid(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowRight') return;

    const active = this.document.activeElement;
    const tag = active?.tagName;
    const isUntargeted = !active || tag === 'BODY' || tag === 'MAIN';
    if (!isUntargeted) return;

    const firstCard = this.document.querySelector<HTMLElement>('[data-card-anchor]');
    if (!firstCard) return;

    event.preventDefault();
    firstCard.focus();
    firstCard.scrollIntoView({ block: 'nearest' });
  }

  // Scrolls inherit the root's CSS scroll-behavior, which is smooth unless the
  // visitor prefers reduced motion (see styles.scss).
  private scrollToTop(): void {
    const win = this.document.defaultView;
    win?.scrollTo({ top: 0 });
  }

  private scrollToBottom(): void {
    const win = this.document.defaultView;
    const height = this.document.documentElement.scrollHeight;
    win?.scrollTo({ top: height });
  }

  private scrollBy(deltaPx: number): void {
    this.document.defaultView?.scrollBy({ top: deltaPx });
  }

  private clearPrefix(): void {
    this.pendingPrefix = null;
    if (this.pendingTimer) {
      clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
  }
}
