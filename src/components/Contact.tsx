import { useEffect, useState } from 'react';
import { profile } from '../content/profile';
import { Icon } from './Icon';
import styles from './Contact.module.css';

export function Contact() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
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
    <div className={styles.contact}>
      <p className={styles.invite}>
        I’m open to conversations about software engineering roles, especially work on products where correctness
        and data care matter. Email is the quickest way to reach me.
      </p>

      <div className={styles.emailRow}>
        <a className={styles.email} href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <button type="button" className={styles.copy} onClick={copy} data-copied={copied}>
          <Icon name={copied ? 'check' : 'copy'} size={16} />
          <span>{copied ? 'Copied' : 'Copy email'}</span>
        </button>
        <span className="visually-hidden" role="status">
          {copied ? 'Email address copied to clipboard' : ''}
        </span>
      </div>

      <ul className={styles.links}>
        {profile.resumeHref && (
          <li>
            <a href={profile.resumeHref} download>
              <Icon name="download" />
              Download résumé
            </a>
          </li>
        )}
        <li>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer">
            <Icon name="linkedin" />
            LinkedIn
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <a href={profile.links.github} target="_blank" rel="noreferrer">
            <Icon name="github" />
            GitHub
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </li>
        <li className={styles.location}>{profile.location}</li>
      </ul>
    </div>
  );
}
