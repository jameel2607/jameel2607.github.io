/** One requestAnimationFrame loop shared by everything that animates. */
type Tick = (time: number, dt: number) => void;

const subscribers = new Set<Tick>();
let raf = 0;
let last = 0;

function frame(now: number) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
  last = now;
  for (const fn of subscribers) fn(now / 1000, dt);
  raf = subscribers.size ? requestAnimationFrame(frame) : 0;
}

export function onTick(fn: Tick): () => void {
  subscribers.add(fn);
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  return () => {
    subscribers.delete(fn);
  };
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Frame-rate independent smoothing factor. */
export const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
