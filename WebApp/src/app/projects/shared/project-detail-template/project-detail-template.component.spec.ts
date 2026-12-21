import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PROJECT_CONFIGURATIONS } from '../../../shared/data/project-configurations';
import { ProjectDetailTemplateComponent } from './project-detail-template.component';

class StubResizeObserver {
  observe(): void {
    // No-op stub for jsdom.
  }
  unobserve(): void {
    // No-op stub for jsdom.
  }
  disconnect(): void {
    // No-op stub for jsdom.
  }
}

describe('ProjectDetailTemplateComponent', () => {
  beforeEach(async () => {
    if (typeof globalThis.ResizeObserver === 'undefined') {
      Object.defineProperty(globalThis, 'ResizeObserver', {
        configurable: true,
        writable: true,
        value: StubResizeObserver,
      });
    }

    await TestBed.configureTestingModule({
      imports: [ProjectDetailTemplateComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders case study stats, sections, technologies, and derived employer metadata', () => {
    const fixture = TestBed.createComponent(ProjectDetailTemplateComponent);
    fixture.componentRef.setInput('config', PROJECT_CONFIGURATIONS['farmlink-modernization']);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent.trim()).toBe('FarmLink Modernization');
    expect(root.textContent).toContain('NRI-NA');
    expect(root.textContent).toContain('90 days');
    expect(root.textContent).toContain('Blazor');
    expect(root.textContent).toContain('2026 Insurance Technology Impact Award');
  });

  it('omits the technology stack section when a project has no technologies listed', () => {
    const fixture = TestBed.createComponent(ProjectDetailTemplateComponent);
    fixture.componentRef.setInput('config', PROJECT_CONFIGURATIONS['accident-health']);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent.trim()).toBe('Accident & Health');
    const headings = [...root.querySelectorAll('h2')].map((el) => el.textContent.trim());
    expect(headings).not.toContain('Technology Stack');
  });
});
