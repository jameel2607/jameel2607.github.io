import { principles } from '../content/principles';
import styles from './Principles.module.css';

export function Principles() {
  return (
    <ul className={styles.list}>
      {principles.map((p) => (
        <li key={p.title} className={styles.item}>
          <h3 className={styles.title}>{p.title}</h3>
          <p>{p.body}</p>
          <p className={styles.evidence}>
            <span>In practice</span> {p.evidence}
          </p>
        </li>
      ))}
    </ul>
  );
}
