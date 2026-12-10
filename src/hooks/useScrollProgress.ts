import { useEffect, type RefObject } from 'react';
import { clamp, onTick } from '../lib/ticker';

/**
 * Calls `apply` with how far the element has travelled through the viewport.
 * mode "through": 0 when its top meets the viewport bottom, 1 when its bottom meets the top.
 * mode "pin": 0 when its top meets the viewport top, 1 when its bottom meets the viewport bottom.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  apply: (progress: number, el: HTMLElement) => void,
  mode: 'through' | 'pin' = 'through',
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lastY = -1;
    let lastH = -1;
    return onTick(() => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      if (y === lastY && vh === lastH) return;
      lastY = y;
      lastH = vh;
      const r = el.getBoundingClientRect();
      const p = mode === 'pin' ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
      apply(clamp(p), el);
    });
    // `apply` is expected to be stable or cheap to re-subscribe.
  }, [ref, apply, mode]);
}
