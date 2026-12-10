import { profile } from '../content/profile';
import { useActiveSection, useScrolled } from '../hooks/useActiveSection';
import { paletteShortcut } from '../lib/platform';
import styles from './Nav.module.css';

interface Props {
  items: { id: string; label: string }[];
  onOpenPalette: () => void;
}

export function Nav({ items, onOpenPalette }: Props) {
  const active = useActiveSection(items.map((i) => i.id));
  const solid = useScrolled(24);

  return (
    <header className={`${styles.bar} ${solid ? '' : 'on-blue'}`} data-solid={solid}>
      <div className={styles.inner}>
        <a className={styles.home} href="#top">
          {profile.shortName}
        </a>
        <nav aria-label="Sections" className={styles.nav}>
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} aria-current={active === item.id ? 'true' : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className={styles.palette} onClick={onOpenPalette} aria-haspopup="dialog">
          <span className={styles.wideOnly}>Jump to</span>
          <span className={styles.narrowOnly}>Menu</span>
          <kbd className={styles.wideOnly}>{paletteShortcut}</kbd>
        </button>
      </div>
    </header>
  );
}
