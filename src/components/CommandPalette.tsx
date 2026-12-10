import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { profile } from '../content/profile';
import { caseStudies, sideProjects } from '../content/projects';
import { sections } from '../content/sections';
import { Icon } from './Icon';
import styles from './CommandPalette.module.css';

interface Command {
  id: string;
  group: 'Go to' | 'Case studies' | 'Contact' | 'Links';
  label: string;
  hint?: string;
  run: () => void | Promise<void>;
}

function go(hash: string) {
  if (window.location.hash === hash) {
    document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    window.location.hash = hash;
  }
}

function openTab(href: string) {
  window.open(href, '_blank', 'noopener,noreferrer');
}

/** Keyboard launcher: Ctrl/⌘+K or "/" opens it; arrows move; Enter runs; Escape closes. */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [notice, setNotice] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const commands = useMemo<Command[]>(() => {
    const list: Command[] = [
      { id: 'top', group: 'Go to', label: 'Top of the page', run: () => go('#top') },
      ...sections.map((s) => ({ id: s.id, group: 'Go to' as const, label: s.title, run: () => go(`#${s.id}`) })),
      ...caseStudies.map((c) => ({
        id: `case-${c.id}`,
        group: 'Case studies' as const,
        label: c.title,
        hint: c.invariant,
        run: () => go(`#case-${c.id}`),
      })),
      {
        id: 'copy-email',
        group: 'Contact',
        label: 'Copy email address',
        hint: profile.email,
        run: async () => {
          await navigator.clipboard.writeText(profile.email);
          setNotice('Email address copied');
        },
      },
      { id: 'email', group: 'Contact', label: 'Write an email', run: () => void (window.location.href = `mailto:${profile.email}`) },
      { id: 'github', group: 'Links', label: 'Open GitHub', hint: 'github.com/jameel2607', run: () => openTab(profile.links.github) },
      { id: 'linkedin', group: 'Links', label: 'Open LinkedIn', run: () => openTab(profile.links.linkedin) },
      ...sideProjects.flatMap((p) =>
        p.links.map((l) => ({ id: `${p.title}-${l.href}`, group: 'Links' as const, label: `${p.title}: ${l.label}`, run: () => openTab(l.href) })),
      ),
    ];
    return list;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.group} ${c.label} ${c.hint ?? ''}`.toLowerCase().includes(q));
  }, [commands, query]);

  const close = useCallback(() => {
    setQuery('');
    setIndex(0);
    setNotice('');
    onOpenChange(false);
  }, [onOpenChange]);

  // Global shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (open) close();
        else onOpenChange(true);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        close();
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange, close]);

  // Focus management and scroll lock.
  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement;
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      document.documentElement.style.overflow = '';
      returnFocus.current?.focus?.();
    }
  }, [open]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(close, 900);
    return () => window.clearTimeout(t);
  }, [notice, close]);

  useEffect(() => {
    document.getElementById(`cmd-${results[index]?.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [index, results]);

  if (!open) return null;

  const run = async (cmd: Command | undefined) => {
    if (!cmd) return;
    try {
      await cmd.run();
    } catch {
      setNotice('That did not work. Try the link in the page instead.');
      return;
    }
    if (cmd.id !== 'copy-email') close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      void run(results[index]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  let lastGroup = '';

  return createPortal(
    <div className={styles.backdrop} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className={styles.panel} role="dialog" aria-modal="true" aria-label="Command menu" onKeyDown={onKeyDown}>
        <div className={styles.search}>
          <svg className={styles.searchIcon} viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            ref={inputRef}
            className={styles.input}
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-activedescendant={results[index] ? `cmd-${results[index].id}` : undefined}
            aria-autocomplete="list"
            placeholder="Jump to a section, open a case study, copy my email…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
          />
          <kbd className={styles.kbd}>Esc</kbd>
        </div>

        <ul id="cmd-list" role="listbox" className={styles.list} aria-label="Commands">
          {results.length === 0 && <li className={styles.empty}>No matches. Try “payments”, “email” or “skills”.</li>}
          {results.map((cmd, i) => {
            const showGroup = cmd.group !== lastGroup;
            lastGroup = cmd.group;
            return (
              <li key={cmd.id} role="presentation">
                {showGroup && (
                  <div className={styles.group} aria-hidden="true">
                    {cmd.group}
                  </div>
                )}
                <div
                  id={`cmd-${cmd.id}`}
                  role="option"
                  aria-selected={i === index}
                  className={styles.option}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => void run(cmd)}
                >
                  <span className={styles.label}>{cmd.label}</span>
                  {cmd.hint && <span className={styles.hint}>{cmd.hint}</span>}
                  {cmd.group === 'Links' && <Icon name="external" size={14} className={styles.trail} />}
                </div>
              </li>
            );
          })}
        </ul>

        <div className={styles.foot} aria-live="polite">
          {notice ? (
            <span className={styles.notice}>
              <Icon name="check" size={14} /> {notice}
            </span>
          ) : (
            <span>
              <kbd className={styles.kbd}>↑</kbd> <kbd className={styles.kbd}>↓</kbd> to move, <kbd className={styles.kbd}>Enter</kbd> to open. Outside this menu, <kbd className={styles.kbd}>J</kbd> and <kbd className={styles.kbd}>K</kbd> step through sections
            </span>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
