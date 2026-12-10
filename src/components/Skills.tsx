import { useMemo, useState } from 'react';
import { experience } from '../content/experience';
import { caseStudies, sideProjects } from '../content/projects';
import { skills } from '../content/skills';
import styles from './Skills.module.css';

interface Use {
  label: string;
  href: string;
}

const matches = (skill: string, tech: string) => {
  const s = skill.toLowerCase();
  const t = tech.toLowerCase();
  return t === s || t.startsWith(`${s} `);
};

/** Where each skill is named elsewhere on the page: roles, case studies and projects. */
function useIndex() {
  return useMemo(() => {
    const sources: { tech: string[]; use: Use }[] = [
      ...experience.flatMap((e) => e.roles.map((r) => ({ tech: r.tech, use: { label: `${r.title}, ${e.company}`, href: '#experience' } }))),
      ...caseStudies.map((c) => ({ tech: c.stack, use: { label: c.title, href: `#case-${c.id}` } })),
      ...sideProjects.map((p) => ({ tech: p.stack, use: { label: p.title, href: '#also-built' } })),
    ];
    const index = new Map<string, Use[]>();
    for (const group of skills) {
      for (const item of group.items) {
        const uses = sources.filter((s) => s.tech.some((t) => matches(item, t))).map((s) => s.use);
        if (uses.length) index.set(item, uses);
      }
    }
    return index;
  }, []);
}

export function Skills() {
  const index = useIndex();
  const [selected, setSelected] = useState<string | null>(null);
  const uses = selected ? index.get(selected) : undefined;

  return (
    <div className={styles.wrap}>
      <dl className={styles.groups}>
        {skills.map((group) => (
          <div key={group.name} className={styles.group}>
            <dt>{group.name}</dt>
            <dd>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>
                    {index.has(item) ? (
                      <button
                        type="button"
                        className={styles.skill}
                        aria-pressed={selected === item}
                        onClick={() => setSelected(selected === item ? null : item)}
                      >
                        {item}
                      </button>
                    ) : (
                      <span className={styles.plain}>{item}</span>
                    )}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>

      <aside className={styles.uses} aria-live="polite" aria-label="Where the selected skill was used">
        {uses ? (
          <>
            <p className={styles.usesTitle}>
              <b>{selected}</b> is named in {uses.length} {uses.length === 1 ? 'place' : 'places'} on this page
            </p>
            <ul>
              {uses.map((u) => (
                <li key={u.label}>
                  <a href={u.href}>{u.label}</a>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className={styles.usesEmpty}>Select an outlined skill to see the roles and projects that used it.</p>
        )}
      </aside>
    </div>
  );
}
