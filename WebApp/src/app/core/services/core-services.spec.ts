import { Component } from '@angular/core';
import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { DialogService } from './dialog.service';
import { KeyboardShortcutsService } from './keyboard-shortcuts.service';
import { LinkHintsService } from './link-hints.service';
import { PortfolioTitleStrategy } from './portfolio-title.strategy';
import { ThemeService } from './theme.service';

@Component({ template: '<p>Dummy</p>' })
class DummyRouteComponent {}

describe('Core services', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    delete document.documentElement.dataset['theme'];

    await TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: DummyRouteComponent, title: 'Austin Horstman | Solution Architect' },
          {
            path: 'personal/resume',
            component: DummyRouteComponent,
            title: 'Resume',
            data: { description: 'Resume description' },
          },
          { path: 'projects', component: DummyRouteComponent, title: 'Projects' },
        ]),
        { provide: TitleStrategy, useClass: PortfolioTitleStrategy },
      ],
    }).compileComponents();
  });

  it('DialogService preserves the opening trigger across overlay switches and restores it on close', () => {
    const dialogs = TestBed.inject(DialogService);
    const doc = TestBed.inject(DOCUMENT);
    const trigger = doc.createElement('button');
    doc.body.appendChild(trigger);
    trigger.focus();

    dialogs.open('terminal');
    expect(dialogs.active()).toBe('terminal');

    dialogs.open('shortcuts');
    expect(dialogs.active()).toBe('shortcuts');

    trigger.blur();
    dialogs.close();
    dialogs.restoreFocusIfClosed();
    expect(doc.activeElement).toBe(trigger);

    trigger.remove();
  });

  it('ThemeService applies light/dark mode and palettes to the root element and persists preferences', () => {
    const theme = TestBed.inject(ThemeService);
    const doc = TestBed.inject(DOCUMENT);

    theme.setTheme('dark');
    theme.setThemeName('tokyo-night');
    TestBed.tick();

    expect(theme.isDarkMode()).toBe(true);
    expect(theme.palette()).toBe('tokyo-night');
    expect(doc.documentElement.classList.contains('dark')).toBe(true);
    expect(doc.documentElement.dataset['theme']).toBe('tokyo-night');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(localStorage.getItem('theme-palette')).toBe('tokyo-night');
  });

  it('KeyboardShortcutsService opens overlays, supports g-prefix navigation, and triggers Konami terminal', () => {
    const shortcuts = TestBed.inject(KeyboardShortcutsService);
    const dialogs = TestBed.inject(DialogService);
    const router = TestBed.inject(Router);
    const doc = TestBed.inject(DOCUMENT);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    shortcuts.init();

    doc.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true }));
    expect(dialogs.active()).toBe('search');

    doc.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }));
    expect(dialogs.active()).toBe('shortcuts');

    dialogs.close();
    doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true, cancelable: true }));
    doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', bubbles: true, cancelable: true }));
    expect(navigateSpy).toHaveBeenCalledWith('/projects');

    shortcuts.setSingleKeysEnabled(false);
    doc.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true }));
    expect(dialogs.active()).toBeNull();

    doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(dialogs.active()).toBe('search');
  });

  it('LinkHintsService collects visible links, filters by query, and clears when a dialog opens', () => {
    const hints = TestBed.inject(LinkHintsService);
    const dialogs = TestBed.inject(DialogService);
    const doc = TestBed.inject(DOCUMENT);

    const anchor = doc.createElement('a');
    anchor.href = '/projects';
    anchor.textContent = 'Projects';
    vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
      x: 10,
      y: 10,
      width: 100,
      height: 24,
      top: 10,
      left: 10,
      right: 110,
      bottom: 34,
      toJSON: () => ({}),
    });
    doc.body.appendChild(anchor);

    hints.activate();
    expect(hints.isActive()).toBe(true);
    const firstLabel = hints.visibleHints()[0]?.label;
    expect(firstLabel).toBeDefined();

    const matched = hints.appendKey(firstLabel ?? '');
    expect(matched).toBe(anchor);

    dialogs.open('search');
    expect(hints.isActive()).toBe(false);

    anchor.remove();
  });

  it('PortfolioTitleStrategy formats page titles and updates canonical metadata on navigation', async () => {
    const router = TestBed.inject(Router);
    const doc = TestBed.inject(DOCUMENT);

    await router.navigateByUrl('/personal/resume');

    expect(doc.title).toBe('Resume | Austin Horstman');
    expect(doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe(
      'https://austinhorstman.khaneliman.com/personal/resume'
    );
    expect(doc.head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content).toBe('Resume description');
  });
});
