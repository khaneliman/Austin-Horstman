import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GridKeyboardNavDirective } from './grid-keyboard-nav.directive';

@Component({
  imports: [GridKeyboardNavDirective],
  template: `
    <div appGridKeyboardNav>
      <a href="#one" data-card-anchor>One</a>
      <a href="#two" data-card-anchor>Two</a>
      <a href="#three" data-card-anchor>Three</a>
      <a href="#four" data-card-anchor>Four</a>
    </div>
  `,
})
class GridHostComponent {}

describe('GridKeyboardNavDirective', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GridHostComponent],
    }).compileComponents();
  });

  it('moves focus across a 2x2 grid with arrow keys and ignores modified keys', () => {
    const fixture = TestBed.createComponent(GridHostComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const anchors = [...root.querySelectorAll<HTMLAnchorElement>('[data-card-anchor]')];
    expect(anchors).toHaveLength(4);

    // Stub a 2x2 layout: first two cards at top=0, next two at top=200.
    anchors.forEach((anchor, index) => {
      const top = index < 2 ? 0 : 200;
      vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
        x: (index % 2) * 200,
        y: top,
        width: 180,
        height: 150,
        top,
        left: (index % 2) * 200,
        right: (index % 2) * 200 + 180,
        bottom: top + 150,
        toJSON: () => ({}),
      });
    });

    const [one, two, three] = anchors;
    one?.focus();
    one?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(two);

    two?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', ctrlKey: true, bubbles: true, cancelable: true })
    );
    expect(document.activeElement).toBe(two);

    one?.focus();
    one?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(three);
  });
});
