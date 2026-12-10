import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

/** One timed change to a simulation's state: [delay in ms, pure update]. */
export type Step<S> = [number, (state: S) => S];

type Action<S> = { apply: (state: S) => S } | { reset: S };

function reducer<S>(state: S, action: Action<S>): S {
  return 'reset' in action ? action.reset : action.apply(state);
}

/**
 * Runs small scripted scenarios against a piece of state. Scenarios may overlap.
 * With reduced motion every step applies at once, so the outcome is shown without animation.
 */
export function useSim<S>(initial: S) {
  const [state, dispatch] = useReducer(reducer<S>, initial);
  const [running, setRunning] = useState(0);
  const timers = useRef(new Set<number>());
  const reduced = useReducedMotion();

  useEffect(() => {
    const set = timers.current;
    return () => set.forEach((t) => window.clearTimeout(t));
  }, []);

  const run = useCallback(
    (steps: Step<S>[]) => {
      if (reduced) {
        steps.forEach(([, apply]) => dispatch({ apply }));
        return;
      }
      const last = Math.max(...steps.map(([delay]) => delay));
      if (last > 0) setRunning((n) => n + 1);
      steps.forEach(([delay, apply], i) => {
        if (delay === 0) {
          dispatch({ apply });
          return;
        }
        const isLast = delay === last && i === steps.length - 1;
        const t = window.setTimeout(() => {
          timers.current.delete(t);
          dispatch({ apply });
          if (isLast) setRunning((n) => Math.max(0, n - 1));
        }, delay);
        timers.current.add(t);
      });
    },
    [reduced],
  );

  const reset = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current.clear();
    setRunning(0);
    dispatch({ reset: initial });
  }, [initial]);

  return { state, run, reset, busy: running > 0 };
}
