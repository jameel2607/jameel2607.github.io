import { useEffect, useRef, useState } from 'react';
import { profile } from '../content/profile';
import { useActiveSection, useScrolled } from '../hooks/useActiveSection';
import { Icon } from './Icon';
import { paletteShortcut } from '../lib/platform';
import styles from './Nav.module.css';

interface Props {
  items: { id: string; label: string }[];
  onOpenPalette: () => void;
}

export function Nav({ items, onOpenPalette }: Props) {
  const active = useActiveSection(items.map((i) => i.id));
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={styles.bar} data-scrolled={scrolled || open}>
      <nav className={styles.inner} aria-label="Main">
        <a className={styles.home} href="#top" onClick={() => setOpen(false)}>
          <span className={styles.mark} aria-hidden="true">
            AJ
          </span>
          <span className={styles.homeName}>{profile.shortName}</span>
        </a>

        <button type="button" className={styles.paletteButton} onClick={onOpenPalette} aria-label="Open command menu" aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.paletteIcon}>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <kbd className={styles.kbd}>{paletteShortcut}</kbd>
        </button>

        <button
          ref={buttonRef}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? 'close' : 'menu'} />
          <span>{open ? 'Close' : 'Menu'}</span>
        </button>

        <ul id="nav-links" className={styles.links} data-open={open}>
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active === item.id ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.progress} aria-hidden="true" />
    </header>
  );
}
