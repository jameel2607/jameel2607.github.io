import type { ComponentType } from 'react';
import type { CaseStudy as CaseStudyData } from '../content/types';
import { FlowDiagram } from './FlowDiagram';
import { KeysSim } from './sims/KeysSim';
import { LedgerSim } from './sims/LedgerSim';
import { OcrSim } from './sims/OcrSim';
import { RulesSim } from './sims/RulesSim';
import styles from './CaseStudy.module.css';

/** A small working model for each case study, keyed by its id. */
const sims: Record<string, ComponentType> = {
  payments: () => <LedgerSim heading="h4" />,
  rules: RulesSim,
  encryption: KeysSim,
  ocr: OcrSim,
};

interface Props {
  study: CaseStudyData;
  open: boolean;
  onToggle: () => void;
}

export function CaseStudy({ study, open, onToggle }: Props) {
  const panelId = `case-${study.id}-panel`;
  const titleId = `case-${study.id}-title`;
  const Sim = sims[study.id];

  return (
    <article id={`case-${study.id}`} className={styles.case} data-open={open} aria-labelledby={titleId}>
      <div className={styles.summary}>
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

        <div className={styles.main}>
          <p className={`${styles.invariant} wide`}>{study.invariant}</p>
          <h3 id={titleId} className={styles.title}>
            {study.title}
          </h3>
          <p className={styles.context}>{study.context}</p>
          <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
            <span className={styles.toggleIcon} aria-hidden="true" />
            {open ? 'Close the case study' : Sim ? 'Open the case study and its working model' : 'Open the case study'}
          </button>
        </div>
      </div>

      <div id={panelId} className={styles.panel} inert={!open}>
        <div className={styles.panelInner}>
          <div className={styles.bench}>
            {Sim && open && <Sim />}
            <FlowDiagram diagram={study.diagram} drawn={open} beside={Boolean(Sim)} />
          </div>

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
          </div>

          <p className={styles.stack}>
            <span>Stack</span> {study.stack.join(', ')}
          </p>
        </div>
      </div>
    </article>
  );
}
