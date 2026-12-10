import { useEffect, useRef, useState } from 'react';
import { profile } from '../content/profile';
import { sections } from '../content/sections';
import { lockScroll } from '../lib/scroll';
import styles from './Nav.module.css';

const items = sections.filter((s) => s.nav);

function useActive(): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    const hero = document.getElementById('top');
    if (hero) io.observe(hero);
    return () => io.disconnect();
  }, []);
  return active === 'top' ? null : active;
}

export function Nav() {
  const active = useActive();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  // Slides away while reading down, returns on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > window.innerHeight * 0.6);
        last = y;
      }
      setSolid(y > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const dialog = menuRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    lockScroll(open);
    return () => {
      if (open) lockScroll(false);
    };
  }, [open]);

  return (
    <header className={styles.nav} data-hidden={hidden && !open} data-solid={solid}>
      <span ref={progressRef} className={styles.progress} aria-hidden="true" />
      <div className={styles.inner}>
        <a className={styles.mark} href="#top" aria-label={`${profile.shortName}, back to top`}>
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
            <defs>
              <linearGradient id="nav-mark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="var(--gold)" />
                <stop offset=".55" stopColor="var(--rose)" />
                <stop offset="1" stopColor="var(--iris)" />
              </linearGradient>
            </defs>
            <path
              d="M3 12c4.3-4.3 8.700 4.3 13 0s8.700 4.3 13 0M3 20c4.3-4.3 8.700 4.3 13 0s8.700 4.3 13 0"
              fill="none"
              stroke="url(#nav-mark)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
          <span>{profile.shortName}</span>
        </a>

        <nav className={styles.links} aria-label="Sections">
          <ul>
            {items.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className={styles.toggle}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          Menu
        </button>
      </div>

      <dialog
        ref={menuRef}
        className={styles.menu}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className={styles.menuInner}>
          <button type="button" className={styles.close} onClick={() => setOpen(false)}>
            Close
          </button>
          <ul>
            {items.map((s, i) => (
              <li key={s.id} style={{ '--i': i } as React.CSSProperties}>
                <a href={`#${s.id}`} onClick={() => setOpen(false)}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <a className={styles.menuMail} href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </div>
      </dialog>
    </header>
  );
}
