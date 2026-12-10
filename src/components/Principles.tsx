import { useEffect, useRef } from 'react';
import { principles } from '../content/principles';
import { section } from '../content/sections';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { clamp, onTick } from '../lib/ticker';
import { Rise } from './Rise';
import styles from './Principles.module.css';

const hues = ['gold', 'rose', 'iris', 'ice', 'gold', 'rose'] as const;

/**
 * On wide screens the section pins and the cards travel sideways as the page scrolls.
 * On small screens, or with reduced motion, they are an ordinary vertical list.
 */
export function Principles() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const s = section('principles');

  useEffect(() => {
    const el = sectionRef.current;
    const track = trackRef.current;
    if (!el || !track || reduced) return;
    const wide = window.matchMedia('(min-width: 60rem) and (min-height: 36rem)');
    let travel = 0;

    const measure = () => {
      if (!wide.matches) {
        el.style.height = '';
        el.dataset.pinned = 'false';
        track.style.transform = '';
        travel = 0;
        return;
      }
      el.dataset.pinned = 'true';
      travel = Math.max(0, track.scrollWidth - window.innerWidth);
      el.style.height = `${window.innerHeight + travel}px`;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener('resize', measure);

    let last = -1;
    const off = onTick(() => {
      if (!travel) return;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      if (p === last) return;
      last = p;
      track.style.transform = `translate3d(${(-p * travel).toFixed(1)}px,0,0)`;
      el.style.setProperty('--p', p.toFixed(4));
    });

    return () => {
      off();
      ro.disconnect();
      window.removeEventListener('resize', measure);
      el.style.height = '';
      el.dataset.pinned = 'false';
      track.style.transform = '';
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} id="principles" className={styles.principles} aria-labelledby="principles-title" data-pinned="false">
      <div className={styles.sticky}>
        <ul ref={trackRef} className={styles.track}>
          <li className={styles.intro}>
            <div id="principles-title">
              <Rise as="h2" className={styles.title} text={s.title} em="work." />
            </div>
            <p className={styles.lede}>{s.lede}</p>
            <p className={styles.cue} aria-hidden="true">
              Keep scrolling
              <svg width="44" height="12" viewBox="0 0 44 12">
                <path d="M0 6h42M37 1.5l5 4.5-5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </p>
          </li>
          {principles.map((p, i) => (
            <li key={p.title} className={styles.card} data-hue={hues[i % hues.length]}>
              <h3>{p.title}</h3>
              <p className={styles.body}>{p.body}</p>
              <p className={styles.evidence}>
                <span>Where it showed up</span>
                {p.evidence}
              </p>
            </li>
          ))}
        </ul>
        <span className={styles.rail} aria-hidden="true">
          <span />
        </span>
      </div>
    </section>
  );
}
