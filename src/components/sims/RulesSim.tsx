import { useState } from 'react';
import styles from './Sim.module.css';
import own from './RulesSim.module.css';

/** Example jurisdictions with made-up limits, to show how resolution behaves. */
const REGIONS = [
  { name: 'Example region A', floor: 6, ceiling: 10, fallback: 7 },
  { name: 'Example region B', floor: 8, ceiling: 25, fallback: 10 },
];
const PLATFORM = { floor: 1, ceiling: 30 };

/**
 * A toy rule engine: one tunable rule resolved through platform, region, organisation
 * and location, next to a hard stop that refuses every override.
 */
export function RulesSim() {
  const [regionIndex, setRegionIndex] = useState(0);
  const [org, setOrg] = useState(8);
  const [locOn, setLocOn] = useState(false);
  const [loc, setLoc] = useState(9);
  const [attempts, setAttempts] = useState(0);

  const region = REGIONS[regionIndex];
  const allowed = (v: number) => v >= region.floor && v <= region.ceiling;
  const orgOk = allowed(org);
  const locOk = locOn && allowed(loc);

  const winner = locOk ? 'location' : orgOk ? 'organisation' : 'region';
  const value = winner === 'location' ? loc : winner === 'organisation' ? org : region.fallback;
  const refusal = `Refused. ${region.name} allows ${region.floor} to ${region.ceiling}.`;

  return (
    <section className={styles.sheet} aria-label="Rule engine simulation">
      <div className={styles.head}>
        <h4 className={styles.title}>Try to override the rules</h4>
        <p className={styles.hint}>
          A toy model with an example rule and made-up limits. Move a value outside its region’s bounds, or try
          to switch off the hard stop.
        </p>
      </div>

      <div className={styles.body}>
        <p className={own.ruleName}>Record retention, in years</p>
        <ol className={own.levels}>
          <li className={own.level}>
            <span className={own.levelName}>Platform</span>
            <span className={own.levelBody}>
              Limits {PLATFORM.floor} to {PLATFORM.ceiling}
            </span>
          </li>

          <li className={own.level} data-win={winner === 'region'}>
            <label className={own.levelName} htmlFor="rule-region">
              Region
            </label>
            <span className={own.levelBody}>
              <select id="rule-region" className={own.select} value={regionIndex} onChange={(e) => setRegionIndex(Number(e.target.value))}>
                {REGIONS.map((r, i) => (
                  <option key={r.name} value={i}>
                    {r.name}
                  </option>
                ))}
              </select>
              <span className={styles.note}>
                Allows {region.floor} to {region.ceiling}, default {region.fallback}
              </span>
            </span>
          </li>

          <li className={own.level} data-win={winner === 'organisation'} data-refused={!orgOk}>
            <label className={own.levelName} htmlFor="rule-org">
              Organisation
            </label>
            <span className={own.levelBody}>
              <Slider id="rule-org" value={org} onChange={setOrg} region={region} />
              <span className={own.verdict} data-ok={orgOk} role="status">
                {orgOk ? 'Accepted' : refusal}
              </span>
            </span>
          </li>

          <li className={own.level} data-win={winner === 'location'} data-refused={locOn && !locOk}>
            <span className={own.levelName}>
              <label className={own.check}>
                <input type="checkbox" checked={locOn} onChange={(e) => setLocOn(e.target.checked)} />
                Location
              </label>
            </span>
            <span className={own.levelBody}>
              {locOn ? (
                <>
                  <Slider id="rule-loc" label="Location value" value={loc} onChange={setLoc} region={region} />
                  <span className={own.verdict} data-ok={locOk} role="status">
                    {locOk ? 'Accepted' : refusal}
                  </span>
                </>
              ) : (
                <span className={styles.note}>No override. Tick to add one.</span>
              )}
            </span>
          </li>
        </ol>

        <p className={own.inForce}>
          <span>Value in force</span>
          <b key={`${value}-${winner}`} className={styles.flash}>
            {value} years
          </b>
          <span>
            set by the {winner}
            {winner === 'region' ? ' default' : ''}
          </span>
        </p>

        <div className={own.hard}>
          <div>
            <p className={own.ruleName}>Consent before treatment</p>
            <p className={styles.note}>A hard stop. Its value is fixed.</p>
          </div>
          <button
            key={attempts}
            type="button"
            className={own.switch}
            data-shake={attempts > 0}
            aria-pressed="true"
            onClick={() => setAttempts((n) => n + 1)}
          >
            <span className={own.knob} aria-hidden="true" />
            Required
            <span className="visually-hidden">. Press to try switching it off.</span>
          </button>
          <p className={own.hardResult} role="status">
            {attempts === 0
              ? 'Try switching it off.'
              : `Refused. No level can override a hard stop. ${attempts} ${attempts === 1 ? 'attempt' : 'attempts'}, ${attempts} refused.`}
          </p>
        </div>
      </div>
    </section>
  );
}

function Slider({
  id,
  label,
  value,
  onChange,
  region,
}: {
  id: string;
  label?: string;
  value: number;
  onChange: (v: number) => void;
  region: (typeof REGIONS)[number];
}) {
  const span = PLATFORM.ceiling - PLATFORM.floor;
  const from = ((region.floor - PLATFORM.floor) / span) * 100;
  const to = ((region.ceiling - PLATFORM.floor) / span) * 100;
  return (
    <span className={own.slider} style={{ '--from': `${from}%`, '--to': `${to}%` } as React.CSSProperties}>
      <span className={own.rail}>
        <input
          id={id}
          type="range"
          aria-label={label}
          min={PLATFORM.floor}
          max={PLATFORM.ceiling}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <span className={own.band} aria-hidden="true" />
      </span>
      <output htmlFor={id}>{value}</output>
    </span>
  );
}
