import { skills } from '../content/skills';
import styles from './Skills.module.css';

export function Skills() {
  return (
    <dl className={styles.grid}>
      {skills.map((group) => (
        <div key={group.name} className={styles.group}>
          <dt className={styles.name}>{group.name}</dt>
          <dd>
            <ul className={styles.items}>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
