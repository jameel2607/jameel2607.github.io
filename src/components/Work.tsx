import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { caseStudies, sideProjects } from '../content/projects';
import type { CaseStudy } from '../content/types';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { lockScroll } from '../lib/scroll';
import { clamp, onTick } from '../lib/ticker';
import { CaseVisual } from './CaseVisual';
import { FlowDiagram } from './FlowDiagram';
import { Icon } from './Icon';
import { SectionHead } from './SectionHead';
import styles from './Work.module.css';

function CaseCard({
  study,
  index,
  named,
  onOpen,
}: {
  study: CaseStudy;
  index: number;
  named: boolean;
  onOpen: () => void;
}) {
  const [ref, inView] = useInView<HTMLLIElement>({ once: false, margin: '0px' });

  // The card's own light follows the pointer.
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--x', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--y', `${(y * 100).toFixed(1)}%`);
    el.style.setProperty('--px', (x * 2 - 1).toFixed(3));
    el.style.setProperty('--py', (y * 2 - 1).toFixed(3));
  };

  return (
    <li ref={ref} className={styles.slot} style={{ '--i': index } as React.CSSProperties}>
      <article
        className={styles.card}
        data-hue={study.hue}
        data-case={study.id}
        data-named={named}
        onPointerMove={onMove}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('button, a')) onOpen();
        }}
      >
        <div className={styles.text}>
          <p className={styles.kicker}>
            <span className={styles.dot} aria-hidden="true" />
            {study.short}
            <span className={styles.kickerRole}>{study.role}</span>
          </p>
          <p className={styles.invariant} data-named={named}>
            {study.invariant}
          </p>
          <h3 className={styles.title}>{study.title}</h3>
          <p className={styles.context}>{study.context}</p>
          <button type="button" className={styles.open} onClick={onOpen} aria-haspopup="dialog">
            <span>Read the case study</span>
            <span className={styles.openIcon} aria-hidden="true" />
            <span className="visually-hidden">: {study.title}</span>
          </button>
        </div>
        <div className={styles.visual}>
          <CaseVisual study={study} active={inView} />
        </div>
      </article>
    </li>
  );
}

function CaseSheet({
  study,
  open,
  onClose,
  onNext,
}: {
  study: CaseStudy;
  open: boolean;
  onClose: () => void;
  onNext: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  const next = caseStudies[(caseStudies.indexOf(study) + 1) % caseStudies.length];

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    scrollRef.current?.scrollTo(0, 0);
    const t = window.setTimeout(() => setDrawn(true), 500);
    return () => {
      window.clearTimeout(t);
      setDrawn(false);
    };
  }, [open, study]);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      data-hue={study.hue}
      aria-labelledby="case-sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div ref={scrollRef} className={styles.sheetScroll} data-lenis-prevent>
        <button type="button" className={styles.close} onClick={onClose}>
          <Icon name="close" size={18} />
          <span>Close</span>
        </button>

        <header className={styles.sheetTop}>
          <div className={styles.sheetTopInner}>
            <p className={styles.kicker}>
              <span className={styles.dot} aria-hidden="true" />
              {study.short}
              <span className={styles.kickerRole}>
                {study.where}, {study.period}
              </span>
            </p>
            <p className={styles.sheetInvariant}>{study.invariant}</p>
            <h2 id="case-sheet-title" className={styles.sheetTitle}>
              {study.title}
            </h2>
            <p className={styles.sheetRole}>{study.role}</p>
          </div>
        </header>

        <div className={styles.sheetBody}>
          <p className={styles.sheetContext}>{study.context}</p>

          <div className={styles.pair}>
            <section aria-labelledby="case-problem">
              <h3 id="case-problem">The problem</h3>
              <ul className={styles.points}>
                {study.problem.map((p) => (
                  <li key={p.slice(0, 32)}>{p}</li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="case-built">
              <h3 id="case-built">What I built</h3>
              <ul className={styles.points}>
                {study.built.map((p) => (
                  <li key={p.slice(0, 32)}>{p}</li>
                ))}
              </ul>
            </section>
          </div>

          <FlowDiagram diagram={study.diagram} drawn={drawn} />

          <section aria-labelledby="case-decisions">
            <h3 id="case-decisions">Decisions that mattered</h3>
            <ul className={styles.decisions}>
              {study.decisions.map((d) => (
                <li key={d.title}>
                  <h4>{d.title}</h4>
                  <p>{d.detail}</p>
                </li>
              ))}
            </ul>
          </section>

          <ul className={styles.stack} aria-label="Technologies">
            {study.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>

          <button type="button" className={styles.next} data-hue={next.hue} onClick={onNext}>
            <span className={styles.nextLabel}>Next case study</span>
            <span className={styles.nextTitle}>{next.invariant}</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function Work() {
  const reduced = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(null);
  const [shownId, setShownId] = useState(caseStudies[0].id);
  const stackRef = useRef<HTMLOListElement>(null);

  // Opening and closing morph between the card and the sheet where the browser can.
  const change = (next: string | null) => {
    const apply = () =>
      flushSync(() => {
        setOpenId(next);
        if (next) setShownId(next);
      });
    if (!reduced && 'startViewTransition' in document) {
      flushSync(() => {
        if (next) setShownId(next);
      });
      document.startViewTransition(apply);
    } else apply();
  };

  useEffect(() => {
    lockScroll(openId !== null);
    return () => lockScroll(false);
  }, [openId]);

  // As the next card slides over, the one beneath steps back.
  useEffect(() => {
    const list = stackRef.current;
    if (!list || reduced) return;
    const slots = [...list.children] as HTMLElement[];
    let lastY = -1;
    let near = false;
    const io = new IntersectionObserver(([e]) => (near = e.isIntersecting), { rootMargin: '20% 0px' });
    io.observe(list);
    const off = onTick(() => {
      if (!near || window.scrollY === lastY) return;
      lastY = window.scrollY;
      const rects = slots.map((s) => s.getBoundingClientRect());
      slots.forEach((slot, i) => {
        const next = rects[i + 1];
        const k = next ? clamp(1 - (next.top - rects[i].top - 24) / rects[i].height) : 0;
        slot.style.setProperty('--k', k.toFixed(3));
      });
    });
    return () => {
      off();
      io.disconnect();
    };
  }, [reduced]);

  const shown = caseStudies.find((c) => c.id === shownId)!;
  const nextId = caseStudies[(caseStudies.indexOf(shown) + 1) % caseStudies.length].id;

  return (
    <section id="work" className={styles.work} aria-labelledby="work-title">
      <div className="wrap">
        <div id="work-title">
          <SectionHead id="work" em="one rule." />
        </div>
      </div>

      <ol ref={stackRef} className={styles.stackList}>
        {caseStudies.map((study, i) => (
          <CaseCard
            key={study.id}
            study={study}
            index={i}
            named={shownId === study.id && openId === null}
            onOpen={() => change(study.id)}
          />
        ))}
      </ol>

      <CaseSheet study={shown} open={openId !== null} onClose={() => change(null)} onNext={() => change(nextId)} />

      <div className={`wrap ${styles.also}`}>
        <h3 className={styles.alsoTitle}>Also built</h3>
        <ul className={styles.sideList}>
          {sideProjects.map((p) => (
            <li key={p.title} className={styles.side}>
              <div className={styles.sideHead}>
                <h4>{p.title}</h4>
                <p>
                  {p.kind}, {p.year}
                </p>
              </div>
              <div className={styles.sideBody}>
                <p>{p.description}</p>
                <p className={styles.sideStack}>{p.stack.join(' / ')}</p>
                {p.links.map((l) => (
                  <a key={l.href} className={`link ${styles.sideLink}`} href={l.href} target="_blank" rel="noreferrer">
                    {l.label}
                    <Icon name="external" size={15} />
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
