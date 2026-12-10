import type { ReactNode } from 'react';
import styles from './Section.module.css';

interface Props {
  id: string;
  title: string;
  lede?: string;
  children: ReactNode;
}

/** Editorial section: sticky title column on the left, content on the right. */
export function Section({ id, title, lede, children }: Props) {
  const headingId = `${id}-title`;
  return (
    <section id={id} className={styles.section} aria-labelledby={headingId}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <h2 id={headingId} className={styles.title}>
            {title}
          </h2>
          {lede && <p className={styles.lede}>{lede}</p>}
        </header>
        <div className={styles.body}>{children}</div>
      </div>
    </section>
  );
}
