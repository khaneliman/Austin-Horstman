import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroMoon, heroSun } from '@ng-icons/heroicons/outline';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  imports: [NgIconComponent],
  providers: [provideIcons({ heroSun, heroMoon })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      (click)="toggleTheme()"
      type="button"
      class="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-(--color-muted) hover:text-(--color-link)"
      [attr.aria-label]="themeService.isDarkMode() ? 'Switch to light mode' : 'Switch to dark mode'"
      title="{{ themeService.isDarkMode() ? 'Switch to light mode' : 'Switch to dark mode' }}"
    >
      @if (themeService.isDarkMode()) {
        <ng-icon name="heroSun" class="w-5 h-5" aria-hidden="true" />
      } @else {
        <ng-icon name="heroMoon" class="w-5 h-5" aria-hidden="true" />
      }
    </button>
  `,
})
export class ThemeToggleComponent {
  protected readonly themeService = inject(ThemeService);

  protected toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
