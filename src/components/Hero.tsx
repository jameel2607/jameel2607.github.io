import { useCallback, useEffect, useRef, useState } from 'react';
import { profile } from '../content/profile';
import type { FieldHandle, FieldOptions } from '../field/field';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { onTick } from '../lib/ticker';
import { CopyEmail } from './CopyEmail';
import { Icon } from './Icon';
import { MagneticLink } from './Magnetic';
import { Rise } from './Rise';
import styles from './Hero.module.css';

/** Fewer points and a lower pixel ratio on phones and on machines with few cores. */
function quality(): FieldOptions {
  const small = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (small) return { rows: 100, cols: 300, maxDpr: 1.5 };
  if (cores <= 4) return { rows: 130, cols: 420, maxDpr: 1.5 };
  return { rows: 180, cols: 600, maxDpr: 2 };
}

const [first, ...rest] = profile.shortName.split(' ');
const nameLines = [first, rest.join(' ')];

export function Hero() {
  const reduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orderRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const fieldRef = useRef<FieldHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setShown(true), 120);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    let cancelled = false;
    let cleanup = () => {};

    void import('../field/field').then(({ createField }) => {
      if (cancelled) return;
      const settled = import.meta.env.DEV && location.search.includes('settled');
      const field = createField(canvas, { ...quality(), settled });
      if (!field) return;
      fieldRef.current = field;
      setReady(true);

      const onResize = () => {
        field.resize();
        if (reduced) field.drawStill();
      };
      window.addEventListener('resize', onResize);

      if (reduced) {
        field.drawStill();
        cleanup = () => {
          window.removeEventListener('resize', onResize);
          field.destroy();
        };
        return;
      }

      // Render only while the stage is on screen and the tab is visible.
      let visible = true;
      let off: (() => void) | null = null;
      let n = 0;
      const sync = () => {
        const run = visible && !document.hidden;
        if (run && !off) {
          off = onTick((time, dt) => {
            const order = field.frame(time, dt);
            if (++n % 5 === 0) {
              if (orderRef.current) orderRef.current.textContent = order.toFixed(2);
              if (barRef.current) barRef.current.style.transform = `scaleX(${order.toFixed(3)})`;
            }
          });
        } else if (!run && off) {
          off();
          off = null;
        }
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        sync();
      });
      io.observe(stage);
      document.addEventListener('visibilitychange', sync);
      sync();

      cleanup = () => {
        io.disconnect();
        document.removeEventListener('visibilitychange', sync);
        window.removeEventListener('resize', onResize);
        off?.();
        field.destroy();
      };
    });

    return () => {
      cancelled = true;
      cleanup();
      fieldRef.current = null;
    };
  }, [reduced]);

  const apply = useCallback(
    (p: number, el: HTMLElement) => {
      if (reduced) return;
      el.style.setProperty('--p', p.toFixed(4));
      fieldRef.current?.setScroll(p);
    },
    [reduced],
  );
  useScrollProgress(heroRef, apply, 'pin');

  const ndc = (e: React.PointerEvent): [number, number] => {
    const r = stageRef.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
  };

  return (
    <section
      ref={heroRef}
      id="top"
      className={styles.hero}
      data-static={reduced}
      aria-label="Introduction"
      onPointerMove={(e) => fieldRef.current?.setPointer(...ndc(e))}
      onPointerLeave={() => fieldRef.current?.setPointer(null)}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('a, button')) return;
        fieldRef.current?.ring(...ndc(e));
      }}
    >
      <div ref={stageRef} className={styles.stage}>
        <canvas ref={canvasRef} className={styles.canvas} data-ready={ready} aria-hidden="true" />
        <div className={styles.scrim} aria-hidden="true" />

        <div className={styles.copy}>
          <p className={styles.meta} data-in={shown}>
            {profile.role} at {profile.employer}
            <span aria-hidden="true"> · </span>
            <span className={styles.place}>{profile.location}</span>
          </p>
          <h1 className={styles.name} data-in={shown} aria-label={profile.shortName}>
            {nameLines.map((line, li) => (
              <span key={line} className={styles.nameLine} aria-hidden="true">
                {[...line].map((ch, i) => (
                  <span key={i} className={styles.ch}>
                    <span
                      style={
                        {
                          '--d': `${0.15 + (li * 5 + i) * 0.055}s`,
                          '--t': `${((i / Math.max(1, line.length - 1)) * 100).toFixed(0)}%`,
                        } as React.CSSProperties
                      }
                    >
                      {ch}
                    </span>
                  </span>
                ))}{' '}
              </span>
            ))}
          </h1>
          <Rise
            className={styles.headline}
            text={profile.headline}
            em={profile.headlineEmphasis}
            delay={0.75}
            stagger={0.028}
            show={shown}
          />
          <div className={styles.actions} data-in={shown}>
            <MagneticLink className={styles.primary} href="#work">
              <span>See the work</span>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M9 3v11M4.5 9.8 9 14.3l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </MagneticLink>
            {profile.resumeHref && (
              <MagneticLink className={styles.secondary} href={`${import.meta.env.BASE_URL}${profile.resumeHref}`} download>
                <Icon name="download" size={17} />
                <span>
                  <span className={styles.wide}>Download </span>résumé
                </span>
              </MagneticLink>
            )}
            <CopyEmail />
          </div>
        </div>

        {!reduced && (
          <p className={styles.statement}>
            <span>{profile.statement}</span>
          </p>
        )}

        {ready && !reduced && (
          <div className={styles.hud} data-in={shown} aria-hidden="true">
            <p className={styles.hint}>
              <span className={styles.fine}>Move to disturb the field. Click to send a wave.</span>
              <span className={styles.coarse}>Touch the field to disturb it.</span>
            </p>
            <p className={styles.order}>
              order <span ref={orderRef}>0.00</span>
              <span className={styles.bar}>
                <span ref={barRef} />
              </span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
