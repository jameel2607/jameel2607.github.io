import { experience } from '../content/experience';
import styles from './Experience.module.css';

export function Experience() {
  return (
    <ol className={styles.timeline}>
      {experience.map((employer) => (
        <li key={employer.company} className={styles.employer}>
          <h3 className={styles.company}>{employer.company}</h3>
          {employer.context && <p className={styles.context}>{employer.context}</p>}

          <ol className={styles.roles}>
            {employer.roles.map((role) => {
              const current = role.end === 'Present';
              return (
                <li key={role.title} className={styles.role} data-current={current}>
                  <div className={styles.when}>
                    <time>{role.start}</time>
                    <span aria-hidden="true"> – </span>
                    <span className="visually-hidden"> to </span>
                    {current ? <span>Present</span> : <time>{role.end}</time>}
                  </div>

                  <div className={styles.detail}>
                    <h4 className={styles.title}>{role.title}</h4>
                    <p className={styles.meta}>
                      {[role.type, role.location].filter(Boolean).join(', ')}
                    </p>
                    {role.summary && <p className={styles.summary}>{role.summary}</p>}

                    <ul className={styles.contributions}>
                      {role.contributions.map((c) => (
                        <li key={c.slice(0, 32)}>{c}</li>
                      ))}
                    </ul>

                    <p className={styles.tech}>
                      <span className={styles.techLabel}>Tools</span> {role.tech.join(', ')}
                    </p>

                    {role.learning && (
                      <p className={styles.learning}>
                        <span className={styles.learningLabel}>What it taught me</span>
                        {role.learning}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </li>
      ))}
    </ol>
  );
}
