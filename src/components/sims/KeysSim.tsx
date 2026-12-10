import { useSim, type Step } from '../../hooks/useSim';
import styles from './Sim.module.css';
import own from './KeysSim.module.css';

interface Row {
  patient: string;
  /** Which master-key version currently protects this patient's key. */
  wrappedBy: number;
  envelope: 1 | 2;
  cipher: string;
}

interface State {
  master: number;
  rows: Row[];
  rewrapped: number;
  dataRewrites: number;
  message: string;
}

const INITIAL: State = {
  master: 1,
  rows: [
    { patient: 'Patient A', wrappedBy: 1, envelope: 1, cipher: '9f3a61d07be2c4' },
    { patient: 'Patient B', wrappedBy: 1, envelope: 1, cipher: '04c8e97a15fd3b' },
    { patient: 'Patient C', wrappedBy: 1, envelope: 1, cipher: 'b71e2d90a46c8f' },
    { patient: 'Patient D', wrappedBy: 1, envelope: 1, cipher: '5a0df3c8172e96' },
  ],
  rewrapped: 0,
  dataRewrites: 0,
  message: 'Nothing has run yet.',
};

function rotate(current: State): Step<State>[] {
  const target = current.master + 1;
  const steps: Step<State>[] = [[0, (s) => ({ ...s, master: Math.max(s.master, target), message: `Master key v${target} created. Re-protecting patient keys…` })]];
  current.rows.forEach((_, i) => {
    steps.push([
      350 * (i + 1),
      (s) => ({
        ...s,
        rewrapped: s.rows[i].wrappedBy < target ? s.rewrapped + 1 : s.rewrapped,
        rows: s.rows.map((r, j) => (j === i ? { ...r, wrappedBy: Math.max(r.wrappedBy, target) } : r)),
      }),
    ]);
  });
  steps.push([350 * (current.rows.length + 1), (s) => ({ ...s, message: `Rotation to v${target} finished. Stored records were not touched.` })]);
  return steps;
}

function convert(current: State): Step<State>[] {
  const steps: Step<State>[] = [[0, (s) => ({ ...s, message: 'Converting rows to envelope v2…' })]];
  current.rows.forEach((_, i) => {
    steps.push([
      300 * (i + 1),
      (s) => ({
        ...s,
        dataRewrites: s.rows[i].envelope === 1 ? s.dataRewrites + 1 : s.dataRewrites,
        rows: s.rows.map((r, j) => (j === i ? { ...r, envelope: 2 } : r)),
      }),
    ]);
  });
  steps.push([300 * (current.rows.length + 1), (s) => ({ ...s, message: 'Every row now uses envelope v2. Old rows stayed readable throughout.' })]);
  return steps;
}

/** A toy model of envelope encryption: rotating the master key re-wraps small keys, not data. */
export function KeysSim() {
  const { state, run, reset } = useSim(INITIAL);
  const allV2 = state.rows.every((r) => r.envelope === 2);

  return (
    <section className={styles.sheet} aria-label="Key rotation simulation">
      <div className={styles.head}>
        <h4 className={styles.title}>Rotate the master key</h4>
        <p className={styles.hint}>
          A toy model with four made-up patients. Rotate the key and watch which column changes, then convert
          the stored format separately.
        </p>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.btn} data-kind="primary" onClick={() => run(rotate(state))}>
          Rotate the master key
        </button>
        <button type="button" className={styles.btn} onClick={() => !allV2 && run(convert(state))} aria-disabled={allV2}>
          Convert rows to envelope v2
        </button>
        <button type="button" className={styles.btn} data-kind="quiet" onClick={reset}>
          Reset
        </button>
      </div>

      <div className={styles.body}>
        <p className={own.master}>
          Master key{' '}
          <b key={state.master} className={`${styles.chip} ${own.big}`} data-tone="work">
            v{state.master}
          </b>
        </p>
        <table className={styles.table}>
          <caption className="visually-hidden">Patient keys and stored records</caption>
          <thead>
            <tr>
              <th scope="col">Patient</th>
              <th scope="col">Patient key protected by</th>
              <th scope="col">Stored record</th>
            </tr>
          </thead>
          <tbody>
            {state.rows.map((r) => (
              <tr key={r.patient}>
                <td className={own.patient}>{r.patient}</td>
                <td>
                  <span key={r.wrappedBy} className={styles.chip} data-tone={r.wrappedBy === state.master ? 'ok' : 'wait'}>
                    master v{r.wrappedBy}
                  </span>
                </td>
                <td className={own.cipher}>
                  <span key={r.envelope} className={r.envelope === 2 ? styles.flash : undefined}>
                    <b>v{r.envelope}</b>:{r.envelope === 2 ? r.cipher.slice(0, 10) : r.cipher}…
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={styles.note} role="status">
          {state.message}
        </p>
      </div>

      <p className={styles.foot}>
        <span>
          Patient keys re-protected <b>{state.rewrapped}</b>
        </span>
        <span>
          Records rewritten by rotation <b>0</b>
        </span>
        <span>
          Rows converted <b>{state.dataRewrites}</b>
        </span>
      </p>
    </section>
  );
}
