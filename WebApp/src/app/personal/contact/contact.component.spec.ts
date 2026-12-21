import { TestBed } from '@angular/core/testing';
import { ContactComponent } from './contact.component';

describe('ContactComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactComponent],
    }).compileComponents();
  });

  it('reveals validation alerts when submitted while empty instead of disabling submit', () => {
    const fixture = TestBed.createComponent(ContactComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const submit = root.querySelector<HTMLButtonElement>('button[type="submit"]');
    expect(submit).not.toBeNull();
    expect(submit?.disabled).toBe(false);

    submit?.click();
    fixture.detectChanges();

    const alerts = [...root.querySelectorAll('[role="alert"]')].map((el) => el.textContent.trim());
    expect(alerts).toEqual([
      'Enter at least 2 characters.',
      'Enter a valid email address.',
      'Enter at least 10 characters.',
    ]);
    expect(root.querySelector('[aria-label="Prepared message draft"]')).toBeNull();
  });

  it('prepares a message draft for valid input and clears it when fields change', () => {
    const fixture = TestBed.createComponent(ContactComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const setField = (selector: string, value: string) => {
      const field = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector);
      expect(field).not.toBeNull();
      if (!field) return;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    };

    setField('#name', 'Austin Visitor');
    setField('#email', 'visitor@example.com');
    setField('#message', 'Let us talk about architecture.');
    fixture.detectChanges();

    root.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
    fixture.detectChanges();

    const draft = root.querySelector<HTMLElement>('[aria-label="Prepared message draft"]');
    expect(draft?.textContent.trim()).toBe(
      'Name: Austin Visitor\nEmail: visitor@example.com\n\nLet us talk about architecture.'
    );

    setField('#name', 'Updated Name');
    fixture.detectChanges();
    expect(root.querySelector('[aria-label="Prepared message draft"]')).toBeNull();
  });
});
