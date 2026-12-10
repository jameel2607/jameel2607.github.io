import type { CaseStudy as CaseStudyData } from '../content/types';
import { FlowDiagram } from './FlowDiagram';
import styles from './CaseStudy.module.css';

interface Props {
  study: CaseStudyData;
  open: boolean;
  onToggle: () => void;
}

export function CaseStudy({ study, open, onToggle }: Props) {
  const panelId = `case-${study.id}-panel`;
  const titleId = `case-${study.id}-title`;

  return (
    <article id={`case-${study.id}`} className={styles.case} data-open={open} aria-labelledby={titleId}>
      <p className={styles.invariant}>{study.invariant}</p>

      <div className={styles.summary}>
        <div>
          <h3 id={titleId} className={styles.title}>
            {study.title}
          </h3>
          <p className={styles.context}>{study.context}</p>
        </div>
        <dl className={styles.facts}>
          <div>
            <dt>Role</dt>
            <dd>{study.role}</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>
              {study.where}, {study.period}
            </dd>
          </div>
        </dl>
      </div>

      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className={styles.toggleIcon} aria-hidden="true" />
        {open ? 'Close the case study' : 'Read the case study'}
      </button>

      <div id={panelId} className={styles.panel} inert={!open}>
        <div className={styles.panelInner}>
          <FlowDiagram diagram={study.diagram} drawn={open} />

          <div className={styles.columns}>
            <section>
              <h4 className={styles.subhead}>The problem</h4>
              <ul className={styles.list}>
                {study.problem.map((p) => (
                  <li key={p.slice(0, 32)}>{p}</li>
                ))}
              </ul>
            </section>
            <section>
              <h4 className={styles.subhead}>What I built</h4>
              <ul className={styles.list}>
                {study.built.map((b) => (
                  <li key={b.slice(0, 32)}>{b}</li>
                ))}
              </ul>
            </section>
          </div>

          <section>
            <h4 className={styles.subhead}>Decisions and trade-offs</h4>
            <dl className={styles.decisions}>
              {study.decisions.map((d) => (
                <div key={d.title}>
                  <dt>{d.title}</dt>
                  <dd>{d.detail}</dd>
                </div>
              ))}
            </dl>
          </section>

          <p className={styles.stack}>
            <span>Stack</span> {study.stack.join(', ')}
          </p>
        </div>
      </div>
    </article>
  );
}
