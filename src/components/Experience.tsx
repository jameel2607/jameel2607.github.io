import { useRef, useState } from 'react';
import { experience } from '../content/experience';
import styles from './Experience.module.css';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NOW = new Date();

/** "Aug 2026" or "Present" as a month count since year 0. */
function monthIndex(label: string): number {
  if (label === 'Present') return NOW.getFullYear() * 12 + NOW.getMonth();
  const [m, y] = label.split(' ');
  return Number(y) * 12 + MONTHS.indexOf(m);
}

const roles = experience.flatMap((e) => e.roles.map((r) => ({ ...r, company: e.company, key: `${e.company}-${r.start}`.replace(/\s+/g, '-') })));
const firstYear = Math.floor(Math.min(...roles.map((r) => monthIndex(r.start))) / 12);
const lastYear = Math.floor(Math.max(...roles.map((r) => monthIndex(r.end))) / 12);
const origin = firstYear * 12;
const span = (lastYear - firstYear + 1) * 12;
const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);

/** Roles laid out as a schedule. Each bar is a tab that shows that role's detail. */
export function Experience() {
  const [selected, setSelected] = useState(roles[0].key);
  const tabs = useRef(new Map<string, HTMLButtonElement>());
  const role = roles.find((r) => r.key === selected) ?? roles[0];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = roles.findIndex((r) => r.key === selected);
    // Roles are listed newest first, so "right" moves forward in time.
    const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? -1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? 1 : 0;
    let next = i + step;
    if (e.key === 'Home') next = roles.length - 1;
    else if (e.key === 'End') next = 0;
    else if (!step) return;
    e.preventDefault();
    next = Math.min(roles.length - 1, Math.max(0, next));
    setSelected(roles[next].key);
    tabs.current.get(roles[next].key)?.focus();
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.chart} style={{ '--span': span } as React.CSSProperties}>
        <div className={styles.axis} aria-hidden="true">
          {years.map((y) => (
            <span key={y}>{y}</span>
          ))}
        </div>
        <div role="tablist" aria-label="Roles over time" aria-orientation="horizontal" className={styles.lanes} onKeyDown={onKeyDown}>
          {experience.map((employer) => (
            <div key={employer.company} role="presentation" className={styles.lane}>
              <p className={styles.company}>{employer.company}</p>
              <div role="presentation" className={styles.track}>
                {roles
                  .filter((r) => r.company === employer.company)
                  .map((r) => {
                    const from = monthIndex(r.start) - origin;
                    const to = monthIndex(r.end) - origin;
                    return (
                      <button
                        key={r.key}
                        ref={(el) => {
                          if (el) tabs.current.set(r.key, el);
                        }}
                        type="button"
                        role="tab"
                        id={`tab-${r.key}`}
                        aria-selected={selected === r.key}
                        aria-controls="role-panel"
                        tabIndex={selected === r.key ? 0 : -1}
                        className={styles.bar}
                        style={{ gridColumn: `${from + 1} / ${to + 2}` }}
                        onClick={() => setSelected(r.key)}
                      >
                        <span className="visually-hidden">
                          {r.title}, {r.company}, {r.start} to {r.end}
                        </span>
                        <span aria-hidden="true" className={styles.barLabel}>
                          {r.title}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div key={role.key} id="role-panel" role="tabpanel" aria-labelledby={`tab-${role.key}`} tabIndex={0} className={styles.panel}>
        <div className={styles.meta}>
          <p className={styles.dates}>
            {role.start} to {role.end}
          </p>
          <p>{role.company}</p>
          <p>
            {role.type}
            {role.location && <>, {role.location}</>}
          </p>
        </div>
        <div>
          <h3 className={`${styles.title} wide`}>{role.title}</h3>
          {role.summary && <p className={styles.summary}>{role.summary}</p>}
          <ul className={styles.list}>
            {role.contributions.map((c) => (
              <li key={c.slice(0, 32)}>{c}</li>
            ))}
          </ul>
          {role.learning && (
            <p className={styles.learning}>
              <span>{role.learning}</span>
            </p>
          )}
          <p className={styles.tech}>{role.tech.join(', ')}</p>
        </div>
      </div>
    </div>
  );
}
