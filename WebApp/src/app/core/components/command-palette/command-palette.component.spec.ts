import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { DialogService } from '../../services/dialog.service';
import { CommandPaletteComponent } from './command-palette.component';

function ensureDialogPolyfill(): void {
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & { _polyfilled?: boolean };
  if (typeof proto.showModal !== 'function') {
    proto.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
  }
  if (typeof proto.close !== 'function') {
    proto.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
}

describe('CommandPaletteComponent', () => {
  beforeEach(async () => {
    ensureDialogPolyfill();
    await TestBed.configureTestingModule({
      imports: [CommandPaletteComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('filters commands and routes personal case studies in-app', () => {
    const dialogs = TestBed.inject(DialogService);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(CommandPaletteComponent);
    dialogs.open('search');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector<HTMLInputElement>('input[role="combobox"]');
    expect(input).not.toBeNull();
    if (!input) return;

    input.value = 'Waybar';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const firstOption = root.querySelector<HTMLButtonElement>('[role="option"]');
    expect(firstOption?.textContent).toContain('Waybar');

    firstOption?.click();
    fixture.detectChanges();

    expect(navigateSpy).toHaveBeenCalledWith('/projects/personal/waybar');
    expect(dialogs.active()).toBeNull();
  });
});
