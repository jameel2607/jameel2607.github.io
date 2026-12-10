import type { TraceLine } from './traceLines';
import styles from './Sim.module.css';

/** A short, live-announced event log. */
export function Trace({ lines, empty, rows = 5 }: { lines: TraceLine[]; empty: string; rows?: number }) {
  return (
    <ol className={styles.trace} style={{ minHeight: `calc(${rows} * 1.5em + 1.2rem)` }} aria-live="polite" aria-label="Event log">
      {lines.length === 0 && <li className={styles.traceEmpty}>{empty}</li>}
      {lines.map((l) => (
        <li key={l.key} data-tone={l.tone ?? 'ok'}>
          <span>{l.text}</span>
          <span>{l.result}</span>
        </li>
      ))}
    </ol>
  );
}
