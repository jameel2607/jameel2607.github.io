import { useEffect, useRef } from 'react';
import { skills } from '../content/skills';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { scrollVelocity } from '../lib/scroll';
import { onTick } from '../lib/ticker';
import { SectionHead } from './SectionHead';
import styles from './Skills.module.css';

const all = skills.flatMap((g) => g.items);
const bands = [all.filter((_, i) => i % 2 === 0), all.filter((_, i) => i % 2 === 1)];

/** Two bands of every skill that drift sideways, faster while the page is scrolling. */
function Bands() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const rows = [...el.children] as HTMLElement[];
    let widths = rows.map(() => 0);
    const measure = () => {
      widths = rows.map((row) => (row.firstElementChild as HTMLElement).offsetWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    void document.fonts?.ready.then(measure);

    let visible = false;
    let x = 0;
    let dir = 1;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const off = onTick((_, dt) => {
      if (!visible) return;
      const v = scrollVelocity();
      if (Math.abs(v) > 0.5) dir = v > 0 ? 1 : -1;
      x += dir * (28 + Math.min(900, Math.abs(v) * 26)) * dt;
      rows.forEach((row, i) => {
        const w = widths[i] || 1;
        const o = (((i ? -x : x) % w) + w) % w;
        row.style.transform = `translate3d(${(-o).toFixed(1)}px,0,0)`;
      });
    });
    return () => {
      off();
      io.disconnect();
      ro.disconnect();
    };
  }, [reduced]);

  return (
    <div ref={ref} className={styles.bands} aria-hidden="true">
      {bands.map((band, b) => (
        <div key={b} className={styles.band} data-reverse={b === 1}>
          {[0, 1, 2].map((copy) => (
            <span key={copy} className={styles.run}>
              {band.map((item, i) => (
                <span key={item} data-lit={(i + b) % 4 === 0}>
                  {item}
                </span>
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Skills() {
  return (
    <section id="skills" className={styles.skills} aria-labelledby="skills-title">
      <div className="wrap">
        <div id="skills-title">
          <SectionHead id="skills" em="reach for." />
        </div>
      </div>
      <Bands />
      <div className="wrap">
        <dl className={styles.groups}>
          {skills.map((g) => (
            <div key={g.name} className={styles.group}>
              <dt>{g.name}</dt>
              <dd>
                <ul>
                  {g.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
