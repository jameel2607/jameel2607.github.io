import { useEffect, useState } from 'react';
import { profile } from '../content/profile';
import { useMagnetic } from '../hooks/useMagnetic';
import { Icon } from './Icon';
import styles from './CopyEmail.module.css';

/** Copies the email address and confirms it with a small burst of light. */
export function CopyEmail({ size = 'm', label = 'Copy email' }: { size?: 'm' | 'l'; label?: string }) {
  const [copied, setCopied] = useState(false);
  const ref = useMagnetic<HTMLButtonElement>(0.25);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <button ref={ref} type="button" className={styles.button} data-size={size} data-copied={copied} onClick={copy}>
      <span className={styles.burst} aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ '--a': `${i * 36}deg` } as React.CSSProperties} />
        ))}
      </span>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="copy" size={17} className={styles.iconCopy} />
        <Icon name="check" size={17} className={styles.iconCheck} />
      </span>
      <span className={styles.labels}>
        <span className={styles.label}>{label}</span>
        <span className={styles.done} aria-hidden="true">
          Copied
        </span>
      </span>
      <span className="visually-hidden" role="status">
        {copied ? 'Email address copied to clipboard' : ''}
      </span>
    </button>
  );
}
