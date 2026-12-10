import { useEffect, useRef, useState } from 'react';
import type { CaseStudy } from '../content/types';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { onTick } from '../lib/ticker';
import styles from './CaseVisual.module.css';

/** A small living scene for each case study. Decorative: the facts are in the text beside it. */
export function CaseVisual({ study, active }: { study: CaseStudy; active: boolean }) {
  switch (study.id) {
    case 'payments':
      return <Ledger active={active} />;
    case 'rules':
      return <Levels study={study} />;
    case 'encryption':
      return <Cipher text={study.invariant} active={active} />;
    default:
      return <Scan active={active} />;
  }
}

/* ---- Payments: events arrive out of order, the ledger puts them right ---- */

const events = [
  { label: 'refund', at: 2, dup: false },
  { label: 'payment', at: 0, dup: false },
  { label: 'receipt', at: 3, dup: false },
  { label: 'payment', at: 0, dup: true },
  { label: 'confirmed', at: 1, dup: false },
];

function Ledger({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [sorted, setSorted] = useState(false);

  useEffect(() => {
    if (reduced) return;
    if (!active) return;
    const first = window.setTimeout(() => setSorted(true), 900);
    const loop = window.setInterval(() => setSorted((s) => !s), 3600);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(loop);
    };
  }, [active, reduced]);

  const settled = sorted || reduced;
  return (
    <div className={`${styles.scene} ${styles.ledger}`} data-sorted={settled} aria-hidden="true">
      <p className={styles.caption}>
        <span data-on={!settled}>as received</span>
        <span data-on={settled}>as recorded</span>
      </p>
      <ul>
        {events.map((e, i) => (
          <li
            key={i}
            data-dup={e.dup}
            style={{ '--from': i, '--to': e.dup ? 4 : e.at, '--w': `${58 + ((i * 37) % 34)}%` } as React.CSSProperties}
          >
            <span className={styles.tick}>
              <svg viewBox="0 0 16 16" width="14" height="14">
                <path d="m3 8.5 3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className={styles.eventLabel}>{e.label}</span>
            <span className={styles.amount} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---- Rules: four nested levels, and a hard stop nothing can reach ---- */

function Levels({ study }: { study: CaseStudy }) {
  const levels = study.diagram.columns
    .flat()
    .filter((n) => ['platform', 'region', 'org', 'loc'].includes(n.id))
    .map((n) => n.label);
  return (
    <div className={`${styles.scene} ${styles.levels}`} aria-hidden="true">
      {levels.map((label, i) => (
        <div key={label} className={styles.level} style={{ '--i': i } as React.CSSProperties}>
          <span>{label}</span>
        </div>
      ))}
      <div className={styles.core}>
        <svg viewBox="0 0 24 24" width="20" height="20">
          <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" fill="currentColor" />
          <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <span>hard stop</span>
      </div>
    </div>
  );
}

/* ---- Encryption: a wall of ciphertext that only reads clearly under the key ---- */

const GLYPHS = '0123456789abcdef+/=#%&$*<>{}[]';

function Cipher({ text, active }: { text: string; active: boolean }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const plain = `${text.replace(/\s+/g, ' ')}  `;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    const cell = { w: 15, h: 24 };
    let noise: string[] = [];
    const lens = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, held: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell.w = w < 380 ? 12 : 15;
      cell.h = w < 380 ? 20 : 24;
      cols = Math.ceil(w / cell.w);
      rows = Math.ceil(h / cell.h);
      noise = Array.from({ length: cols * rows }, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = `500 ${cell.w < 14 ? 12 : 14}px "JetBrains Mono Variable", ui-monospace, monospace`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      const lx = lens.x * w;
      const ly = lens.y * h;
      const radius = Math.min(w, h) * 0.42;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const x = c * cell.w + cell.w / 2;
          const y = r * cell.h + cell.h / 2;
          const d = Math.hypot(x - lx, y - ly) / radius;
          const clear = d < 1 ? 1 - d * d : 0;
          // Inside the lens a character settles into plaintext. Outside it keeps churning.
          const shimmer = (Math.sin(i * 12.9898 + time * 2.2) + 1) / 2;
          const readable = clear > 0.18 + shimmer * 0.22;
          if (!readable && !reduced && Math.random() < 0.02) noise[i] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          const ch = readable ? plain[i % plain.length] : noise[i];
          if (readable) {
            ctx.fillStyle = `rgba(244, 250, 255, ${0.55 + clear * 0.45})`;
          } else {
            ctx.fillStyle = `rgba(180, 236, 255, ${0.13 + shimmer * 0.16})`;
          }
          ctx.fillText(ch, x, y);
        }
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      draw(0);
    });
    ro.observe(canvas);

    const host = canvas.closest('[data-case]') as HTMLElement | null;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      lens.tx = (e.clientX - r.left) / r.width;
      lens.ty = (e.clientY - r.top) / r.height;
      lens.held = true;
    };
    const onLeave = () => (lens.held = false);
    host?.addEventListener('pointermove', onMove);
    host?.addEventListener('pointerleave', onLeave);

    let off = () => {};
    if (reduced || !active) draw(0);
    else {
      off = onTick((time, dt) => {
        if (!lens.held) {
          // With no pointer the lens wanders on its own.
          lens.tx = 0.5 + Math.sin(time * 0.5) * 0.3;
          lens.ty = 0.5 + Math.cos(time * 0.37) * 0.22;
        }
        const k = 1 - Math.exp(-6 * dt);
        lens.x += (lens.tx - lens.x) * k;
        lens.y += (lens.ty - lens.y) * k;
        draw(time);
      });
    }

    return () => {
      off();
      ro.disconnect();
      host?.removeEventListener('pointermove', onMove);
      host?.removeEventListener('pointerleave', onLeave);
    };
  }, [text, active, reduced]);

  return (
    <div className={`${styles.scene} ${styles.cipher}`} aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}

/* ---- OCR: a scan line crosses a document and fields come out checked ---- */

function Scan({ active }: { active: boolean }) {
  return (
    <div className={`${styles.scene} ${styles.scan}`} data-active={active} aria-hidden="true">
      <div className={styles.doc}>
        <span className={styles.photo} />
        <span className={styles.lines}>
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className={styles.mrz}>
          {'P<<<<<<<<<<<<<<<<<<<<<<<<<<'}
          <br />
          {'<<<<<<<<<<<<<<<<<<<<<<<<<<<<'}
        </span>
        <span className={styles.beam} />
      </div>
      <ul className={styles.fields}>
        {['type', 'name', 'number', 'expiry'].map((f, i) => (
          <li key={f} style={{ '--i': i } as React.CSSProperties}>
            <span>{f}</span>
            <b />
            <svg viewBox="0 0 16 16" width="14" height="14">
              <path d="m3 8.5 3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}
