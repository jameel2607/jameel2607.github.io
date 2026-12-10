import Lenis from 'lenis';
import { onTick } from './ticker';

let lenis: Lenis | null = null;

/** Smooth scrolling. Skipped entirely when the visitor prefers reduced motion. */
export function startSmoothScroll(): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  lenis = new Lenis({ lerp: 0.11, anchors: true, autoRaf: false });
  document.documentElement.classList.add('smooth');
  const off = onTick((t) => lenis?.raf(t * 1000));
  return () => {
    off();
    lenis?.destroy();
    lenis = null;
    document.documentElement.classList.remove('smooth');
  };
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.classList.toggle('locked', locked);
}

/** Signed scroll velocity in px per frame-ish units (0 without smooth scrolling). */
export function scrollVelocity(): number {
  return lenis?.velocity ?? 0;
}

export function scrollToTarget(target: string | number) {
  if (lenis) lenis.scrollTo(target);
  else if (typeof target === 'number') window.scrollTo({ top: target });
  else document.querySelector(target)?.scrollIntoView();
}
