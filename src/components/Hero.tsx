import { useRef } from 'react';
import { profile } from '../content/profile';
import { CopyEmail } from './CopyEmail';
import { Icon } from './Icon';
import { LedgerSim } from './sims/LedgerSim';
import styles from './Hero.module.css';

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const readout = useRef<HTMLSpanElement>(null);

  // A drafting crosshair follows the pointer across the blueprint.
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = Math.round(e.clientX - r.left);
    const y = Math.round(e.clientY - r.top);
    el.style.setProperty('--cx', `${x}px`);
    el.style.setProperty('--cy', `${y}px`);
    el.dataset.cross = 'on';
    if (readout.current) readout.current.textContent = `x ${String(x).padStart(4, '0')}  y ${String(y).padStart(4, '0')}`;
  };

  return (
    <section
      id="top"
      ref={ref}
      className={`${styles.hero} on-blue`}
      aria-labelledby="hero-name"
      onPointerMove={onMove}
      onPointerLeave={() => ref.current && delete ref.current.dataset.cross}
    >
      <div className={styles.cross} aria-hidden="true">
        <span ref={readout} className={styles.readout} />
      </div>

      <div className={styles.inner}>
        <div className={styles.frame}>
          <h1 id="hero-name" className={`${styles.name} wide`}>
            {profile.name}
          </h1>
        </div>

        <div className={styles.grid}>
          <div className={styles.intro}>
            <p className={styles.role}>
              {profile.role} at {profile.employer}
              <span>{profile.location}</span>
            </p>
            <p className={styles.headline}>{profile.headline}</p>
            <p className={styles.text}>{profile.intro}</p>

            <div className={styles.actions}>
              <a className={styles.primary} href="#work">
                See the work
              </a>
              {profile.resumeHref && (
                <a className={styles.secondary} href={profile.resumeHref} download>
                  <Icon name="download" />
                  Download résumé
                </a>
              )}
              <CopyEmail className={styles.secondary} />
              <a className={styles.icon} href={profile.links.github} target="_blank" rel="noreferrer" aria-label="GitHub (opens in a new tab)">
                <Icon name="github" size={22} />
              </a>
              <a className={styles.icon} href={profile.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn (opens in a new tab)">
                <Icon name="linkedin" size={22} />
              </a>
            </div>
          </div>

          <LedgerSim />
        </div>
      </div>
    </section>
  );
}
