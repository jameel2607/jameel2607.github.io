import { profile } from '../content/profile';
import styles from './About.module.css';

export function About() {
  return (
    <div className={styles.about}>
      {profile.about.map((p) => (
        <p key={p.slice(0, 24)}>{p}</p>
      ))}
    </div>
  );
}
