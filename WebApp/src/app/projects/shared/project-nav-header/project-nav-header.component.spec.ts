import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ProjectNavHeaderComponent } from './project-nav-header.component';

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

describe('ProjectNavHeaderComponent', () => {
  beforeEach(async () => {
    if (typeof globalThis.ResizeObserver === 'undefined') {
      Object.defineProperty(globalThis, 'ResizeObserver', {
        configurable: true,
        writable: true,
        value: StubResizeObserver,
      });
    }

    await TestBed.configureTestingModule({
      imports: [ProjectNavHeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders the back link and marks the active sibling project for the company', () => {
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'url', 'get').mockReturnValue('/projects/professional/nri-na/farmlink-modernization');

    const fixture = TestBed.createComponent(ProjectNavHeaderComponent);
    fixture.componentRef.setInput('backRoute', '/experience/nri-na');
    fixture.componentRef.setInput('backLabel', 'Back to NRI-NA Experience');
    fixture.componentRef.setInput('companyKey', 'nri-na');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const backLink = root.querySelector<HTMLAnchorElement>('a[href="/experience/nri-na"]');
    expect(backLink?.textContent).toContain('Back to NRI-NA Experience');

    const nav = root.querySelector<HTMLElement>('nav[aria-label="Project quick navigation"]');
    const links = [...(nav?.querySelectorAll<HTMLAnchorElement>('a') ?? [])];
    expect(links.length).toBeGreaterThanOrEqual(5);

    const active = nav?.querySelector<HTMLAnchorElement>('[aria-current="page"]');
    expect(active?.textContent.trim()).toBe('FarmLink Modernization');
  });
});
