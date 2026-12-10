import { awards, certifications, learning } from '../content/credentials';
import { Icon } from './Icon';
import styles from './Credentials.module.css';

export function Credentials() {
  return (
    <div className={styles.wrap}>
      <section aria-labelledby="certs-title">
        <h3 id="certs-title" className={styles.heading}>
          Certifications
        </h3>
        <ul className={styles.rows}>
          {certifications.map((c) => (
            <li key={c.name} className={styles.row}>
              <div>
                <p className={styles.primary}>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noreferrer">
                      {c.name} <Icon name="external" size={14} />
                      <span className="visually-hidden"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    c.name
                  )}
                </p>
                <p className={styles.secondary}>
                  {c.issuer}
                  {c.credentialId && <>, credential ID {c.credentialId}</>}
                </p>
              </div>
              <p className={styles.date}>{c.date}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="awards-title">
        <h3 id="awards-title" className={styles.heading}>
          Awards and recognition
        </h3>
        <ul className={styles.rows}>
          {awards.map((a) => (
            <li key={a.title + a.event} className={styles.row}>
              <div>
                <p className={styles.primary}>{a.title}</p>
                <p className={styles.secondary}>
                  {a.event}
                  {a.detail && <>. {a.detail}</>}
                </p>
              </div>
              <p className={styles.date}>{a.date}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="learning-title">
        <h3 id="learning-title" className={styles.heading}>
          Courses
        </h3>
        <ul className={styles.courses}>
          {learning.map((l) => (
            <li key={l.name}>
              {l.name} <span className={styles.secondary}>{l.issuer}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
