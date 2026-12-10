import { useEffect, useRef } from 'react';
import { damp, onTick } from '../lib/ticker';

/** Pulls an element a little towards a nearby fine pointer. No effect on touch or with reduced motion. */
export function useMagnetic<T extends HTMLElement>(strength = 0.32) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let off: (() => void) | null = null;

    const run = () => {
      off ??= onTick((_, dt) => {
        const k = damp(12, dt);
        x += (tx - x) * k;
        y += (ty - y) * k;
        el.style.setProperty('--mx', `${x.toFixed(2)}px`);
        el.style.setProperty('--my', `${y.toFixed(2)}px`);
        if (tx === 0 && ty === 0 && Math.abs(x) < 0.05 && Math.abs(y) < 0.05) {
          off?.();
          off = null;
        }
      });
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left - x + r.width / 2);
      const dy = e.clientY - (r.top - y + r.height / 2);
      const reach = Math.max(r.width, r.height) * 0.5 + 46;
      if (Math.hypot(dx, dy) < reach) {
        tx = dx * strength;
        ty = dy * strength;
        run();
      } else if (tx || ty) {
        tx = 0;
        ty = 0;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      off?.();
    };
  }, [strength]);

  return ref;
}
