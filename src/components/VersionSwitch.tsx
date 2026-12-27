import { useEffect, useRef, useState } from 'react';
import first from '../assets/versions/v1.webp';
import second from '../assets/versions/v2.webp';
import current from '../assets/versions/v3.webp';
import styles from './VersionSwitch.module.css';

const earlier = [
  { label: 'First', href: '/v1/', image: first },
  { label: 'Second', href: '/v2/', image: second },
];

/** Three points of light on the footer line. They open previews of the earlier designs. */
export function VersionSwitch() {
  const [open, setOpen] = useState(false);
  // The previews are only downloaded once someone shows interest.
  const [primed, setPrimed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const prime = () => setPrimed(true);

  return (
    <div ref={rootRef} className={styles.root} data-open={open}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.points}
        aria-label="Versions of this site"
        aria-expanded={open}
        aria-controls="site-versions"
        onPointerEnter={prime}
        onFocus={prime}
        onClick={() => {
          prime();
          setOpen((o) => !o);
        }}
      >
        <i />
        <i />
        <i />
      </button>
      <ul id="site-versions" className={styles.panel}>
        {earlier.map((v) => (
          <li key={v.href}>
            <a className={styles.card} href={v.href}>
              <span className={styles.frame}>{primed && <img src={v.image} alt="" width={360} height={225} />}</span>
              {v.label}
              <span className="visually-hidden"> design</span>
            </a>
          </li>
        ))}
        <li>
          <span className={styles.card} aria-current="page">
            <span className={styles.frame}>{primed && <img src={current} alt="" width={360} height={225} />}</span>
            You’re here
          </span>
        </li>
      </ul>
    </div>
  );
}
