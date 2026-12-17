import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { isEditableTarget } from '../../../shared/services/keyboard-shortcuts.helpers';
import { TerminalService } from '../../../shared/services/terminal.service';
import { ThemeService } from '../../../shared/services/theme.service';
import { matchesSequence, pushKey } from './konami';
import { runTerminalCommand } from './terminal-commands';

interface TerminalLine {
  kind: 'in' | 'out';
  text: string;
}

@Component({
  selector: 'app-terminal-easter-egg',
  templateUrl: './terminal-easter-egg.component.html',
  styleUrl: './terminal-easter-egg.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onKeydown($event)',
    '(document:keydown.escape)': 'terminal.close()',
  },
})
export class TerminalEasterEggComponent {
  private readonly router = inject(Router);
  private readonly theme = inject(ThemeService);
  private readonly commandInput = viewChild<ElementRef<HTMLInputElement>>('cmdInput');
  private readonly scrollRegion = viewChild<ElementRef<HTMLElement>>('scrollRegion');

  protected readonly terminal = inject(TerminalService);
  readonly lines = signal<TerminalLine[]>([]);
  readonly command = signal('');

  private buffer: string[] = [];

  constructor() {
    effect(() => {
      if (!this.terminal.isOpen()) return;
      this.buffer = [];
      this.command.set('');
      this.lines.set([
        { kind: 'out', text: 'khanelinix tty' },
        { kind: 'out', text: "type 'help' for commands, 'exit' to leave." },
      ]);
    });

    afterRenderEffect(() => {
      this.lines();
      this.commandInput()?.nativeElement.focus();
      const region = this.scrollRegion()?.nativeElement;
      if (region) region.scrollTop = region.scrollHeight;
    });
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.terminal.isOpen()) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isEditableTarget(event.target)) return;

    this.buffer = pushKey(this.buffer, event.key);
    if (matchesSequence(this.buffer)) this.terminal.open();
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
    if (result.close) this.terminal.close();

    this.command.set('');
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.terminal.close();
  }
}
