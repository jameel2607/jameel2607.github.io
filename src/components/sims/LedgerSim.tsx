import { useRef } from 'react';
import { useSim, type Step } from '../../hooks/useSim';
import { Trace } from './Trace';
import { pushLine, type TraceLine } from './traceLines';
import styles from './Sim.module.css';

type Status = 'pending' | 'paid' | 'refunded';

interface Entry {
  id: number;
  /** Smallest currency unit, as in the real ledger. */
  amount: number;
  status: Status;
}

interface State {
  entries: Entry[];
  log: TraceLine[];
}

const INITIAL: State = {
  entries: [
    { id: 1041, amount: 4500, status: 'paid' },
    { id: 1042, amount: 6000, status: 'paid' },
  ],
  log: [],
};

const AMOUNTS = [8000, 3500, 12000, 5500, 4500];
const money = (minor: number) => (minor / 100).toFixed(2);

const tone: Record<Status, string> = { pending: 'wait', paid: 'ok', refunded: 'void' };

const log = (s: State, text: string, result: string, t?: TraceLine['tone']): State => ({
  ...s,
  log: pushLine(s.log, { text, result, tone: t }),
});
const setStatus = (s: State, id: number, status: Status): State => ({
  ...s,
  entries: s.entries.map((e) => (e.id === id ? { ...e, status } : e)),
});
const addEntry = (s: State, e: Entry): State => ({ ...s, entries: [...s.entries, e].slice(-5) });

type Scenario = (id: number, amount: number) => Step<State>[];

const charge = (id: number, amount: number): Step<State> => [
  0,
  (s) => log(addEntry(s, { id, amount, status: 'pending' }), `#${id} card charged ${money(amount)}`, 'pending', 'hold'),
];
const confirm = (delay: number, id: number): Step<State> => [
  delay,
  (s) => log(setStatus(s, id, 'paid'), `#${id} payment.succeeded`, 'recorded as paid'),
];

const scenarios: Record<'pay' | 'twice' | 'early' | 'lost', Scenario> = {
  pay: (id, amount) => [charge(id, amount), confirm(800, id)],
  twice: (id, amount) => [
    charge(id, amount),
    confirm(800, id),
    [1500, (s) => log(s, `#${id} payment.succeeded again`, 'duplicate, ignored', 'skip')],
  ],
  early: (id, amount) => [
    [0, (s) => log(s, `#${id} refund arrives first`, 'held, no payment yet', 'hold')],
    [900, (s) => log(addEntry(s, { id, amount, status: 'paid' }), `#${id} payment.succeeded`, 'recorded as paid')],
    [1700, (s) => log(setStatus(s, id, 'refunded'), `#${id} held refund re-applied`, 'refunded once')],
  ],
  lost: (id, amount) => [
    charge(id, amount),
    [800, (s) => log(s, `#${id} payment.succeeded`, 'never arrives', 'bad')],
    [2200, (s) => log(setStatus(s, id, 'paid'), `#${id} catch-up asks the processor`, 'recorded as paid')],
  ],
};

const actions: { key: keyof typeof scenarios; label: string }[] = [
  { key: 'pay', label: 'Take a payment' },
  { key: 'twice', label: 'Deliver an event twice' },
  { key: 'early', label: 'Send the refund first' },
  { key: 'lost', label: 'Lose an event' },
];

/**
 * A toy model of payment reconciliation: the ledger only counts money the processor
 * has confirmed, whatever order the events arrive in.
 */
export function LedgerSim({ heading = 'h2' }: { heading?: 'h2' | 'h4' }) {
  const { state, run, reset, busy } = useSim(INITIAL);
  const next = useRef(1043);
  const H = heading;

  const fire = (key: keyof typeof scenarios) => {
    const id = next.current++;
    run(scenarios[key](id, AMOUNTS[id % AMOUNTS.length]));
  };

  const ledger = state.entries.reduce((sum, e) => sum + (e.status === 'paid' ? e.amount : 0), 0);
  const charged = state.entries.reduce((sum, e) => sum + (e.status === 'refunded' ? 0 : e.amount), 0);
  const pending = state.entries.some((e) => e.status === 'pending');
  const settled = !busy && !pending;

  return (
    <section className={styles.sheet} aria-label="Payment ledger simulation">
      <div className={styles.head}>
        <H className={styles.title}>Try to break this ledger</H>
        <p className={styles.hint}>
          A toy model of the reconciliation I built. Send it late, repeated or missing events. A payment should
          count only when the processor confirms it.
        </p>
      </div>

      <div className={styles.controls}>
        {actions.map((a, i) => (
          <button key={a.key} type="button" className={styles.btn} data-kind={i === 0 ? 'primary' : undefined} onClick={() => fire(a.key)}>
            {a.label}
          </button>
        ))}
        <button
          type="button"
          className={styles.btn}
          data-kind="quiet"
          onClick={() => {
            next.current = 1043;
            reset();
          }}
        >
          Reset
        </button>
      </div>

      <div className={styles.body}>
        <table className={styles.table}>
          <caption className="visually-hidden">Ledger entries, most recent last</caption>
          <thead>
            <tr>
              <th scope="col">Payment</th>
              <th scope="col" className={styles.num}>
                Amount
              </th>
              <th scope="col">Ledger says</th>
            </tr>
          </thead>
          <tbody>
            {state.entries.map((e) => (
              <tr key={e.id}>
                <td>#{e.id}</td>
                <td className={styles.num}>{money(e.amount)}</td>
                <td>
                  <span key={e.status} className={styles.chip} data-tone={tone[e.status]}>
                    {e.status}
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
          Held by processor <b>{money(charged)}</b>
        </span>
        <span>
          Paid in ledger <b>{money(ledger)}</b>
        </span>
        <span className={styles.verdict} data-busy={!settled}>
          {settled ? (ledger === charged ? 'They agree' : 'Mismatch') : 'Reconciling…'}
        </span>
      </p>
    </section>
  );
}

