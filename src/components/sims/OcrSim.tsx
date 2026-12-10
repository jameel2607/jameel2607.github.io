import { useRef } from 'react';
import { useSim, type Step } from '../../hooks/useSim';
import { Trace } from './Trace';
import { pushLine, type TraceLine } from './traceLines';
import styles from './Sim.module.css';

type JobState = 'pending' | 'processing' | 'result' | 'failed';

interface Job {
  id: number;
  doc: string;
  state: JobState;
}

interface State {
  jobs: Job[];
  log: TraceLine[];
  results: number;
  failures: number;
}

const INITIAL: State = { jobs: [], log: [], results: 0, failures: 0 };

const tone: Record<JobState, string> = { pending: 'wait', processing: 'work', result: 'ok', failed: 'bad' };
const label: Record<JobState, string> = { pending: 'pending', processing: 'processing', result: 'result', failed: 'clear failure' };

const log = (s: State, text: string, result: string, t?: TraceLine['tone']): State => ({
  ...s,
  log: pushLine(s.log, { text, result, tone: t }),
});
const move = (s: State, id: number, state: JobState): State => ({
  ...s,
  jobs: s.jobs.map((j) => (j.id === id ? { ...j, state } : j)),
  results: s.results + (state === 'result' ? 1 : 0),
  failures: s.failures + (state === 'failed' ? 1 : 0),
});

const accept = (id: number, doc: string): Step<State> => [
  0,
  (s) => log({ ...s, jobs: [...s.jobs, { id, doc, state: 'pending' as const }].slice(-4) }, `job ${id} saved and enqueued together`, 'pending', 'hold'),
];
const start = (delay: number, id: number): Step<State> => [delay, (s) => log(move(s, id, 'processing'), `job ${id} picked up by worker`, 'processing', 'skip')];
const finish = (delay: number, id: number): Step<State> => [
  delay,
  (s) => log(move(s, id, 'result'), `job ${id} fields validated`, 'result topic'),
];

const scenarios = {
  clean: (id: number): Step<State>[] => [accept(id, 'Passport, clean scan'), start(600, id), finish(1500, id)],
  rotated: (id: number): Step<State>[] => [
    accept(id, 'Driving licence, sideways photo'),
    start(600, id),
    [1300, (s) => log(s, `job ${id} orientation corrected`, 'retry on second engine', 'skip')],
    finish(2200, id),
  ],
  killed: (id: number): Step<State>[] => [
    accept(id, 'Insurance document'),
    start(600, id),
    [1300, (s) => log(move(s, id, 'pending'), `job ${id} worker died`, 'stuck in pending', 'bad')],
    [2700, (s) => log(s, `sweeper finds job ${id}`, 're-enqueued', 'hold')],
    start(3300, id),
    finish(4200, id),
  ],
  unreadable: (id: number): Step<State>[] => [
    accept(id, 'Passport, unreadable scan'),
    start(600, id),
    [1300, (s) => log(s, `job ${id} first engine fails`, 'retry on second engine', 'skip')],
    [2200, (s) => log(move(s, id, 'failed'), `job ${id} check digits do not validate`, 'failure topic', 'bad')],
  ],
};

const actions: { key: keyof typeof scenarios; label: string }[] = [
  { key: 'clean', label: 'Upload a clean scan' },
  { key: 'rotated', label: 'Upload a sideways photo' },
  { key: 'killed', label: 'Kill the worker mid-job' },
  { key: 'unreadable', label: 'Upload an unreadable scan' },
];

/** A toy model of the asynchronous OCR pipeline: every job reaches a terminal state. */
export function OcrSim() {
  const { state, run, reset } = useSim(INITIAL);
  const next = useRef(1);
  const open = state.jobs.filter((j) => j.state === 'pending' || j.state === 'processing').length;

  return (
    <section className={styles.sheet} aria-label="Document pipeline simulation">
      <div className={styles.head}>
        <h4 className={styles.title}>Try to lose a document</h4>
        <p className={styles.hint}>
          A toy model of the pipeline. Upload awkward documents or kill the worker. Each job should still end in
          a result or a clear failure.
        </p>
      </div>

      <div className={styles.controls}>
        {actions.map((a, i) => (
          <button key={a.key} type="button" className={styles.btn} data-kind={i === 0 ? 'primary' : undefined} onClick={() => run(scenarios[a.key](next.current++))}>
            {a.label}
          </button>
        ))}
        <button
          type="button"
          className={styles.btn}
          data-kind="quiet"
          onClick={() => {
            next.current = 1;
            reset();
          }}
        >
          Reset
        </button>
      </div>

      <div className={styles.body}>
        <table className={styles.table}>
          <caption className="visually-hidden">Jobs, most recent last</caption>
          <thead>
            <tr>
              <th scope="col">Job</th>
              <th scope="col">Document</th>
              <th scope="col">State</th>
            </tr>
          </thead>
          <tbody>
            {state.jobs.length === 0 && (
              <tr>
                <td colSpan={3}>No uploads yet.</td>
              </tr>
            )}
            {state.jobs.map((j) => (
              <tr key={j.id}>
                <td>{j.id}</td>
                <td style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9375rem' }}>{j.doc}</td>
                <td>
                  <span key={j.state} className={styles.chip} data-tone={tone[j.state]}>
                    {label[j.state]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Trace lines={state.log} empty="No events yet. Press a button above." rows={4} />
      </div>

      <p className={styles.foot}>
        <span>
          Results <b>{state.results}</b>
        </span>
        <span>
          Clear failures <b>{state.failures}</b>
        </span>
        <span>
          In flight <b>{open}</b>
        </span>
        <span className={styles.verdict} data-busy={open > 0}>
          {open > 0 ? 'Working…' : 'None left unknown'}
        </span>
      </p>
    </section>
  );
}
