import { useCallback, useRef } from 'react';
import { profile } from '../content/profile';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { clamp } from '../lib/ticker';
import { SectionHead } from './SectionHead';
import styles from './About.module.css';

const words = profile.intro.split(/\s+/);

export function About() {
  const reduced = useReducedMotion();
  const readRef = useRef<HTMLParagraphElement>(null);

  // The opening paragraph brightens word by word as it is scrolled through.
  const apply = useCallback((p: number, el: HTMLElement) => {
    el.style.setProperty('--read', clamp((p - 0.12) / 0.42).toFixed(4));
  }, []);
  useScrollProgress(readRef, apply);

  return (
    <section id="about" className={styles.about} aria-labelledby="about-title">
      <div className="wrap">
        <div id="about-title">
          <SectionHead id="about" em="then software." />
        </div>

        {reduced && <p className={styles.statement}>{profile.statement}</p>}

        <p ref={readRef} className={styles.read} style={{ '--n': words.length } as React.CSSProperties}>
          {words.map((w, i) => (
            <span key={i} style={{ '--i': i } as React.CSSProperties}>
              {w}{' '}
            </span>
          ))}
        </p>

        <div className={styles.body}>
          <div className={styles.story}>
            {profile.about.map((para) => (
              <p key={para.slice(0, 24)}>{para}</p>
            ))}
          </div>
          <aside className={styles.aside} aria-label="Education and location">
            <dl>
              {profile.education.map((e) => (
                <div key={e.what}>
                  <dt>{e.what}</dt>
                  <dd>
                    {e.where}
                    {e.note && <span className={styles.note}>{e.note}</span>}
                  </dd>
                </div>
              ))}
              <div>
                <dt>Now</dt>
                <dd>
                  {profile.role}, {profile.employer}
                  <span className={styles.note}>{profile.location}</span>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
