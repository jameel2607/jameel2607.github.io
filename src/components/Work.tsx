import { useCallback, useEffect, useState } from 'react';
import { caseStudies, sideProjects } from '../content/projects';
import { CaseStudy } from './CaseStudy';
import { Icon } from './Icon';
import styles from './Work.module.css';

export function Work() {
  const [open, setOpen] = useState<Set<string>>(() => new Set());

  // Links like #case-payments (from the command menu or the skills list) open the matching case study.
  useEffect(() => {
    const fromHash = () => {
      const match = window.location.hash.match(/^#case-(.+)$/);
      if (match && caseStudies.some((c) => c.id === match[1])) {
        setOpen((prev) => new Set(prev).add(match[1]));
        // The target grows as it opens, so bring its heading back into view once it has.
        requestAnimationFrame(() => document.getElementById(`case-${match[1]}`)?.scrollIntoView({ block: 'start' }));
      }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const toggle = useCallback((id: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return (
    <div>
      <ul className={styles.cases}>
        {caseStudies.map((cs) => (
          <li key={cs.id}>
            <CaseStudy study={cs} open={open.has(cs.id)} onToggle={() => toggle(cs.id)} />
          </li>
        ))}
      </ul>

      <div id="also-built" className={styles.more}>
        <h3 className={`${styles.moreTitle} wide`}>Also built</h3>
        <ul>
          {sideProjects.map((p) => (
            <li key={p.title} className={styles.project}>
              <div>
                <h4 className={styles.projectTitle}>{p.title}</h4>
                <p className={styles.projectKind}>
                  {p.kind}, {p.year}
                </p>
              </div>
              <div>
                <p>{p.description}</p>
                <p className={styles.projectStack}>{p.stack.join(', ')}</p>
              </div>
              <p className={styles.projectLinks}>
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                    {l.label}
                    <Icon name="external" size={14} />
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
