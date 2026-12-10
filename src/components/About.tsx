import { profile } from '../content/profile';
import styles from './About.module.css';

export function About() {
  const [first, ...rest] = profile.about;
  return (
    <div className={styles.about}>
      <p className={styles.first}>{first}</p>
      {rest.map((p) => (
        <p key={p.slice(0, 24)}>{p}</p>
      ))}
    </div>
  );
}
