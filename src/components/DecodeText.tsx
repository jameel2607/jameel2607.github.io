import { useEffect, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

const GLYPHS = '∀∃∑∫∂λπ∆∇≠≤≥∈∉∅⊂⊆∞01';

/**
 * Resolves each letter from mathematical symbols into the final text, left to right.
 * Screen readers get the real text immediately; the animation is visual only.
 */
export function DecodeText({ text, className, delay = 150 }: { text: string; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState('');

  useEffect(() => {
    if (reduced) return;
    const frameMs = 45;
    const perChar = 2.2; // frames between letters settling
    const totalFrames = Math.ceil(text.length * perChar) + 6;
    let frame = 0;
    let raf = 0;
    let last = 0;
    let started = 0;

    const tick = (t: number) => {
      if (!started) started = t;
      if (t - started < delay) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (t - last >= frameMs) {
        last = t;
        frame += 1;
        const settled = Math.floor(frame / perChar);
        let out = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === ' ' || i < settled) out += ch;
          else if (i < settled + 6) out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          else out += ' '; // figure space keeps the line from collapsing
        }
        setShown(out);
        if (frame >= totalFrames) {
          setShown(text);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, reduced, delay]);

  return (
    <span className={className}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">{reduced ? text : shown || ' '}</span>
    </span>
  );
}
