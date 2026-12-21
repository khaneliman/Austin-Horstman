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
import { Router } from '@angular/router';
import { DialogService } from '../../../shared/services/dialog.service';
import { ThemeService } from '../../../shared/services/theme.service';
import { runTerminalCommand } from './terminal-commands';

interface TerminalLine {
  kind: 'in' | 'out';
  text: string;
}

const INITIAL_LINES: TerminalLine[] = [
  { kind: 'out', text: 'khanelinix tty' },
  { kind: 'out', text: "type 'help' for commands, 'exit' to leave." },
];

@Component({
  selector: 'app-terminal-easter-egg',
  templateUrl: './terminal-easter-egg.component.html',
  styleUrl: './terminal-easter-egg.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerminalEasterEggComponent {
  protected readonly dialogs = inject(DialogService);
  private readonly router = inject(Router);
  private readonly theme = inject(ThemeService);
  private readonly commandInput = viewChild<ElementRef<HTMLInputElement>>('cmdInput');
  private readonly scrollRegion = viewChild<ElementRef<HTMLElement>>('scrollRegion');

  protected readonly isOpen = computed(() => this.dialogs.active() === 'terminal');
  readonly lines = linkedSignal<boolean, TerminalLine[]>({
    source: this.isOpen,
    computation: (open) => (open ? [...INITIAL_LINES] : []),
  });
  readonly command = linkedSignal({ source: this.isOpen, computation: () => '' });

  constructor() {
    afterRenderEffect(() => {
      if (!this.isOpen()) return;
      this.lines();
      this.commandInput()?.nativeElement.focus();
      const region = this.scrollRegion()?.nativeElement;
      if (region) region.scrollTop = region.scrollHeight;
    });
  }

  submit(): void {
    const raw = this.command();
    this.lines.update((lines) => [...lines, { kind: 'in', text: raw }]);

    const result = runTerminalCommand(raw);
    if (result.clear) {
      this.lines.set([]);
    } else if (result.output.length) {
      this.lines.update((lines) => [...lines, ...result.output.map((text): TerminalLine => ({ kind: 'out', text }))]);
    }
    if (result.toggleTheme) this.theme.toggleTheme();
    if (result.setPalette) this.theme.setThemeName(result.setPalette);
    if (result.navigate) void this.router.navigateByUrl(result.navigate);
    if (result.close) this.dialogs.close();

    this.command.set('');
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.dialogs.close();
  }
}
