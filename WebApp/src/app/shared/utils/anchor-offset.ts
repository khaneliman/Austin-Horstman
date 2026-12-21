import { ViewportScroller } from '@angular/common';
import { DestroyRef, inject } from '@angular/core';

// Angular fragment jumps bypass the sticky header's CSS scroll padding.
export function useAnchorOffset(extraHeight: () => number = () => 0) {
  const scroller = inject(ViewportScroller);
  const offset = () => (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + extraHeight();
  scroller.setOffset(() => [0, offset()]);
  inject(DestroyRef).onDestroy(() => scroller.setOffset([0, 0]));
  return offset;
}
