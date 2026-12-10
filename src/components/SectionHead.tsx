import { section, type SectionId } from '../content/sections';
import { Rise } from './Rise';
import styles from './SectionHead.module.css';

/** The large heading and optional lede that open a section. */
export function SectionHead({ id, em }: { id: SectionId; em?: string }) {
  const s = section(id);
  return (
    <header className={styles.head}>
      <Rise as="h2" className={styles.title} text={s.title} em={em} />
      {s.lede && <Rise className={styles.lede} text={s.lede} delay={0.25} stagger={0.012} />}
    </header>
  );
}
