import { useState } from 'react';
import { experience } from '../content/experience';
import { SectionHead } from './SectionHead';
import styles from './Experience.module.css';

const roles = experience.flatMap((e) => e.roles.map((role) => ({ company: e.company, role })));

export function Experience() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="experience" className={styles.experience} aria-labelledby="experience-title">
      <div className="wrap">
        <div id="experience-title">
          <SectionHead id="experience" em="worked." />
        </div>

        <ol className={styles.list}>
          {roles.map(({ company, role }, i) => {
            const expanded = open === i;
            const panel = `role-${i}`;
            return (
              <li key={`${company}-${role.title}`} className={styles.row} data-open={expanded}>
                <h3 className={styles.heading}>
                  <button
                    type="button"
                    className={styles.trigger}
                    aria-expanded={expanded}
                    aria-controls={panel}
                    onClick={() => setOpen(expanded ? null : i)}
                  >
                    <span className={styles.period}>
                      {role.start} to {role.end}
                    </span>
                    <span className={styles.title}>
                      <span className={styles.company}>{company}</span>
                      <span className={styles.role}>
                        {role.title}
                        <span className={styles.kind}>
                          {role.type}
                          {role.location ? `, ${role.location}` : ''}
                        </span>
                      </span>
                    </span>
                    <span className={styles.plus} aria-hidden="true" />
                  </button>
                </h3>
                <div id={panel} className={styles.panel} role="region" aria-label={`${role.title}, ${company}`} inert={!expanded}>
                  <div className={styles.panelInner}>
                    <div className={styles.detail}>
                      {role.summary && <p className={styles.summary}>{role.summary}</p>}
                      <ul className={styles.points}>
                        {role.contributions.map((c) => (
                          <li key={c.slice(0, 32)}>{c}</li>
                        ))}
                      </ul>
                      {role.learning && <p className={styles.learning}>{role.learning}</p>}
                      <ul className={styles.tech} aria-label="Technologies">
                        {role.tech.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
