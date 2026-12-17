import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroArrowRight, heroArrowUpRight, heroClipboard } from '@ng-icons/heroicons/outline';
import { SOCIAL_PROFILES } from '../../core/services/social-links.service';

interface Draft {
  text: string;
  state: 'ready' | 'copying' | 'copied' | 'failed';
}

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
  imports: [NgIconComponent, ReactiveFormsModule],
  providers: [provideIcons({ heroArrowRight, heroArrowUpRight, heroClipboard })],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  protected readonly channels = [
    { label: 'LinkedIn', href: SOCIAL_PROFILES.links.linkedin, description: 'Consulting, hiring and architecture.' },
    { label: 'GitHub', href: SOCIAL_PROFILES.links.github, description: 'Open source, Nix and developer tools.' },
  ];

  protected readonly contactForm = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });
  protected readonly fields = this.contactForm.controls;
  protected readonly draft = signal<Draft | null>(null);
  private readonly preview = viewChild<ElementRef<HTMLElement>>('preview');

  constructor() {
    this.contactForm.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.draft.set(null));
    afterRenderEffect(() => this.preview()?.nativeElement.focus());
  }

  protected prepareMessage(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const { name, email, message } = this.contactForm.getRawValue();
    this.draft.set({ text: `Name: ${name}\nEmail: ${email}\n\n${message}`, state: 'ready' });
  }

  protected async copyDraft(preview: HTMLElement): Promise<void> {
    const draft = this.draft();
    if (!draft || draft.state === 'copying') return;

    const pending: Draft = { text: draft.text, state: 'copying' };
    this.draft.set(pending);
    try {
      await navigator.clipboard.writeText(draft.text);
      if (this.draft() === pending) this.draft.set({ text: draft.text, state: 'copied' });
    } catch {
      if (this.draft() !== pending) return;
      this.draft.set({ text: draft.text, state: 'failed' });
      preview.focus();
      preview.ownerDocument.getSelection()?.selectAllChildren(preview);
    }
  }
}
