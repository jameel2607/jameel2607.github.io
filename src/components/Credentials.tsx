import { awards, certifications, learning } from '../content/credentials';
import { SectionHead } from './SectionHead';
import styles from './Credentials.module.css';

export function Credentials() {
  return (
    <section id="credentials" className={styles.credentials} aria-labelledby="credentials-title">
      <div className="wrap">
        <div id="credentials-title">
          <SectionHead id="credentials" em="Awards," />
        </div>

        <ul className={styles.awards}>
          {awards.map((a) => (
            <li key={a.title + a.event}>
              <span className={styles.date}>{a.date}</span>
              <h3>{a.title}</h3>
              <p>
                {a.event}
                {a.detail && <span>{a.detail}</span>}
              </p>
            </li>
          ))}
        </ul>

        <div className={styles.columns}>
          <div>
            <h3 className={styles.sub}>Certifications</h3>
            <ul className={styles.rows}>
              {certifications.map((c) => (
                <li key={c.name}>
                  <div>
                    <p className={styles.name}>{c.name}</p>
                    <p className={styles.issuer}>
                      {c.issuer}
                      {c.credentialId && <span className={styles.id}> · ID {c.credentialId}</span>}
                    </p>
                  </div>
                  <span className={styles.date}>{c.date}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={styles.sub}>Courses</h3>
            <ul className={styles.rows}>
              {learning.map((c) => (
                <li key={c.name}>
                  <div>
                    <p className={styles.name}>{c.name}</p>
                    <p className={styles.issuer}>{c.issuer}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
