import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroCheck, heroSwatch } from '@ng-icons/heroicons/outline';
import { ThemeName, ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-theme-picker',
  imports: [NgIcon],
  providers: [provideIcons({ heroSwatch, heroCheck })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'contents',
    '(keydown.escape)': 'onEscape($event)',
  },
  template: `
    <button
      #trigger
      (click)="toggleOpen()"
      type="button"
      class="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-(--color-muted) hover:text-(--color-link)"
      [attr.aria-expanded]="isOpen()"
      aria-label="Choose color theme"
      title="Choose color theme"
    >
      <ng-icon name="heroSwatch" class="w-5 h-5" aria-hidden="true" />
    </button>

    @if (isOpen()) {
      <div class="mt-3 basis-full border-t border-(--color-border) pt-2" role="group" aria-label="Color themes">
        @for (option of themeService.availableThemes; track option.id) {
          <button
            (click)="select(option.id)"
            type="button"
            [attr.aria-pressed]="themeService.palette() === option.id"
            class="flex min-h-10 w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-sm hover:bg-(--color-surface) aria-pressed:text-(--color-link)"
          >
            <span class="flex shrink-0 items-center" aria-hidden="true">
              @for (swatch of option.swatches; track $index) {
                <span
                  class="-ml-1 h-3.5 w-3.5 rounded-full ring-1 ring-black/10 first:ml-0 dark:ring-white/15"
                  [style.background-color]="swatch"
                ></span>
              }
            </span>
            <span class="flex-1">{{ option.label }}</span>
            @if (themeService.palette() === option.id) {
              <ng-icon name="heroCheck" class="h-4 w-4 shrink-0 text-(--color-link)" aria-hidden="true" />
            }
          </button>
        }
      </div>
    }
  `,
})
export class ThemePickerComponent {
  protected readonly themeService = inject(ThemeService);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  protected readonly isOpen = signal(false);

  constructor() {
    effect((onCleanup) => {
      if (!this.isOpen()) return;
      const close = (event: MouseEvent) => this.onDocumentClick(event);
      this.document.addEventListener('click', close);
      onCleanup(() => this.document.removeEventListener('click', close));
    });
  }

  protected toggleOpen(): void {
    this.isOpen.update((open) => !open);
  }

  protected select(name: ThemeName): void {
    this.themeService.setThemeName(name);
    this.trigger().nativeElement.focus();
    this.isOpen.set(false);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.isOpen() && event.target instanceof Node && !this.host.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  protected onEscape(event: Event): void {
    if (!this.isOpen()) return;
    event.stopPropagation();
    this.trigger().nativeElement.focus();
    this.isOpen.set(false);
  }
}
