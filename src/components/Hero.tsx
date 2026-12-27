import { profile } from '../content/profile';
import { caseStudies } from '../content/projects';
import { Icon } from './Icon';
import { DecodeText } from './DecodeText';
import { DotField } from './DotField';
import styles from './Hero.module.css';

export function Hero() {
  // Two fixed lines so the decode animation never reflows the headline.
  const [first, ...rest] = profile.name.split(' ');
  const nameLines = [first, rest.join(' ')];
  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-name">
      <div className={styles.glow} aria-hidden="true" />
      <DotField />
      <div className={styles.inner}>
        <div className={styles.lead}>
          <p className={styles.role}>
            {profile.role} at {profile.employer}
          </p>
          <h1 id="hero-name" className={styles.name} aria-label={profile.name}>
            <DecodeText className={styles.nameLine} text={nameLines[0]} delay={120} />
            <DecodeText className={styles.nameLine} text={nameLines[1]} delay={320} />
          </h1>
          <p className={styles.headline}>{profile.headline}</p>
          <p className={styles.intro}>{profile.intro}</p>

          <div className={styles.actions}>
            <a className={styles.primary} href={`mailto:${profile.email}`}>
              <Icon name="mail" />
              Email me
            </a>
            {profile.resumeHref && (
              <a className={styles.secondary} href={profile.resumeHref} download>
                <Icon name="download" />
                Download résumé
              </a>
            )}
            <a className={styles.iconLink} href={profile.links.github} target="_blank" rel="noreferrer">
              <Icon name="github" size={20} />
              <span className="visually-hidden">GitHub (opens in a new tab)</span>
            </a>
            <a className={styles.iconLink} href={profile.links.linkedin} target="_blank" rel="noreferrer">
              <Icon name="linkedin" size={20} />
              <span className="visually-hidden">LinkedIn (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <aside className={styles.invariants} aria-labelledby="invariants-title">
          <h2 id="invariants-title" className={styles.invTitle}>
            Four things my code keeps true
          </h2>
          <ol className={styles.invList}>
            {caseStudies.map((cs, i) => (
              <li key={cs.id} style={{ '--i': i } as React.CSSProperties}>
                <a className={styles.invItem} href={`#case-${cs.id}`}>
                  <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="10.5" pathLength={1} />
                    <path d="m7.5 12.4 3 3 6-6.4" pathLength={1} />
                  </svg>
                  <span className={styles.invText}>
                    <span className={styles.statement}>{cs.invariant}</span>
                    <span className={styles.invCase}>{cs.title}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  );
}
