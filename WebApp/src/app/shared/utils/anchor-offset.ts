import { ViewportScroller } from '@angular/common';
import { DestroyRef, DOCUMENT, inject } from '@angular/core';

// Angular fragment jumps bypass the sticky header's CSS scroll padding.
export function useAnchorOffset(extraHeight: () => number = () => 0) {
  const scroller = inject(ViewportScroller);
  const document = inject(DOCUMENT);
  const offset = () => {
    const view = document.defaultView;
    const padding = view ? parseFloat(view.getComputedStyle(document.documentElement).scrollPaddingTop) || 0 : 0;
    return padding + extraHeight();
  };
  scroller.setOffset(() => [0, offset()]);
  inject(DestroyRef).onDestroy(() => scroller.setOffset([0, 0]));
  return offset;
}
