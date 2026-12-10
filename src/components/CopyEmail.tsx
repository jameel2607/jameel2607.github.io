import { useEffect, useState } from 'react';
import { profile } from '../content/profile';
import { Icon } from './Icon';

/** Copies the email address and says so; falls back to opening a mail client. */
export function CopyEmail({ className }: { className?: string }) {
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
    <>
      <button type="button" className={className} onClick={copy} data-copied={copied}>
        <Icon name={copied ? 'check' : 'copy'} size={16} />
        <span>{copied ? 'Copied' : 'Copy email'}</span>
      </button>
      <span className="visually-hidden" role="status">
        {copied ? 'Email address copied to clipboard' : ''}
      </span>
    </>
  );
}
