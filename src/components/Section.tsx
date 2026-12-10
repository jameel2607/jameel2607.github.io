import type { ReactNode } from 'react';
import styles from './Section.module.css';

interface Props {
  id: string;
  title: string;
  lede?: string;
  children: ReactNode;
}

export function Section({ id, title, lede, children }: Props) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <h2 id={`${id}-title`} className={`${styles.title} wide`}>
            {title}
          </h2>
          {lede && <p className={styles.lede}>{lede}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
