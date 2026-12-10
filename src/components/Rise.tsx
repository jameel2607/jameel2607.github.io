import { createElement, type CSSProperties } from 'react';
import { useInView } from '../hooks/useInView';
import styles from './Rise.module.css';

interface Props {
  text: string;
  /** A phrase inside `text` to set in the lit italic. */
  em?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  /** Seconds before the first word starts. */
  delay?: number;
  /** Seconds between words. */
  stagger?: number;
  /** Force the shown state instead of waiting for the viewport. */
  show?: boolean;
}

/** Text whose words rise out of a mask, one after another, when it scrolls into view. */
export function Rise({ text, em, as = 'p', className, delay = 0, stagger = 0.045, show }: Props) {
  const [ref, inView] = useInView<HTMLElement>();
  const parts: { word: string; lit: boolean; glue?: boolean }[] = [];
  const at = em ? text.indexOf(em) : -1;
  const push = (chunk: string, lit: boolean) => {
    // Punctuation straight after the emphasis stays attached to it.
    if (parts.length && /^[:;,.!?]/.test(chunk)) parts[parts.length - 1].glue = true;
    for (const word of chunk.split(/\s+/).filter(Boolean)) parts.push({ word, lit });
  };
  if (at >= 0 && em) {
    push(text.slice(0, at), false);
    push(em, true);
    push(text.slice(at + em.length), false);
  } else push(text, false);

  return createElement(
    as,
    { ref, className: `${styles.rise} ${className ?? ''}`, 'data-in': show ?? inView },
    parts.map((p, i) => (
      <span key={i} className={styles.word}>
        <span
          className={`${styles.inner} ${p.lit ? 'lit' : ''}`}
          style={{ '--d': `${(delay + i * stagger).toFixed(3)}s` } as CSSProperties}
        >
          {p.word}
        </span>
        {p.glue ? '' : ' '}
      </span>
    )),
  );
}
