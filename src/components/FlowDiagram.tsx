import { useEffect, useState } from 'react';
import type { Diagram } from '../content/types';
import { useReducedMotion } from '../hooks/useReducedMotion';
import styles from './FlowDiagram.module.css';

interface Placed {
  id: string;
  label: string;
  note?: string;
  x: number;
  y: number;
}

interface Layout {
  width: number;
  height: number;
  nodeW: number;
  nodeH: number;
  placed: Map<string, Placed>;
  vertical: boolean;
}

const NARROW = '(max-width: 40rem)';

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return narrow;
}

/**
 * Stages ("columns" in the data) run left to right on wide screens and top to bottom on
 * narrow ones. A node's optional `row` pins it to a lane so long edges can route around others.
 */
function layout(diagram: Diagram, vertical: boolean): Layout {
  const stages = diagram.columns;
  const lanes = Math.max(...stages.map((s) => Math.max(s.length, ...s.map((n) => (n.row ?? -1) + 1))));

  const nodeW = vertical ? 106 : 120;
  const nodeH = 54;
  const laneGap = vertical ? 14 : 26;
  const stageGap = vertical ? 46 : 0; // horizontal stage spacing is derived from width
  const width = vertical ? 360 : 860;
  const pad = 8;

  const laneSpan = lanes * (vertical ? nodeW : nodeH) + (lanes - 1) * laneGap;
  const crossSize = vertical ? width : laneSpan + 28;
  const stageStep = vertical
    ? nodeH + stageGap
    : stages.length > 1
      ? (width - pad * 2 - nodeW) / (stages.length - 1)
      : 0;
  const height = vertical ? pad * 2 + stages.length * nodeH + (stages.length - 1) * stageGap + 10 : crossSize;

  const placed = new Map<string, Placed>();
  stages.forEach((stage, si) => {
    const pinned = stage.some((n) => n.row !== undefined);
    const count = stage.length;
    const size = vertical ? nodeW : nodeH;
    const span = count * size + (count - 1) * laneGap;
    const centredStart = ((vertical ? width : crossSize) - span) / 2;
    const laneStart = ((vertical ? width : crossSize) - laneSpan) / 2;

    stage.forEach((n, i) => {
      const cross = pinned ? laneStart + (n.row ?? i) * (size + laneGap) : centredStart + i * (size + laneGap);
      const along = (vertical ? pad + 4 : pad) + si * stageStep;
      placed.set(n.id, {
        ...n,
        x: vertical ? cross : along,
        y: vertical ? along : cross,
      });
    });
  });

  return { width, height, nodeW, nodeH, placed, vertical };
}

/** Lays out stages of nodes and connects them with curved, labelled edges. */
export function FlowDiagram({ diagram, drawn }: { diagram: Diagram; drawn: boolean }) {
  const narrow = useNarrow();
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);
  const { width, height, nodeW, nodeH, placed, vertical } = layout(diagram, narrow);
  const uid = `dg-${diagram.columns[0][0].id}`;

  // Hovering a node highlights the edges that touch it and the nodes at their other end.
  const linked = new Set<string>();
  if (hovered) {
    linked.add(hovered);
    for (const [from, to] of diagram.edges) {
      if (from === hovered) linked.add(to);
      if (to === hovered) linked.add(from);
    }
  }
  const edgeState = (from: string, to: string) =>
    !hovered ? undefined : from === hovered || to === hovered ? 'on' : 'off';
  const nodeState = (id: string) => (!hovered ? undefined : linked.has(id) ? 'on' : 'off');

  return (
    <figure className={styles.figure} data-drawn={drawn} data-focus={hovered ? 'true' : undefined}>
      <svg className={styles.svg} viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={`${uid}-t`}>
        <title id={`${uid}-t`}>{diagram.title}</title>
        <defs>
          <marker id={`${uid}-a`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M1 1 9 5 1 9" className={styles.arrow} />
          </marker>
        </defs>

        {diagram.edges.map(([from, to, label], i) => {
          const a = placed.get(from);
          const b = placed.get(to);
          if (!a || !b) return null;

          let d: string;
          let lx: number;
          let ly: number;
          let anchor: 'start' | 'middle' = 'start';

          if (vertical) {
            const x1 = a.x + nodeW / 2;
            const y1 = a.y + nodeH;
            const x2 = b.x + nodeW / 2;
            const y2 = b.y - 4;
            const cy = y2 - 22;
            d = `M${x1} ${y1} C${x1} ${cy}, ${x2} ${cy}, ${x2} ${y2}`;
            lx = Math.max(x1, x2) + 8;
            ly = (y1 + y2) / 2 + 4;
            const textW = (label?.length ?? 0) * 6.3;
            if (lx + textW > width - 4) lx = width - 4 - textW;
          } else {
            const x1 = a.x + nodeW;
            const y1 = a.y + nodeH / 2;
            const x2 = b.x - 4;
            const y2 = b.y + nodeH / 2;
            // Bend in the last gap so long edges travel along their own lane.
            const gap = 60;
            const cx = Math.max((x1 + x2) / 2, x2 - gap / 2);
            d = `M${x1} ${y1} C${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
            lx = x1 + 8;
            ly = y2 > y1 + 1 ? y1 + 17 : y1 - 8;
            if (Math.abs(y2 - y1) < 1 && x2 - x1 < 140) {
              lx = (x1 + x2) / 2;
              anchor = 'middle';
            }
          }

          return (
            <g key={`${from}-${to}`} style={{ '--i': i } as React.CSSProperties} data-state={edgeState(from, to)} className={styles.edgeGroup}>
              <path id={`${uid}-e${i}`} d={d} className={styles.edge} pathLength={1} markerEnd={`url(#${uid}-a)`} />
              {drawn && !reduced && (
                <circle r={2.8} className={styles.pulse}>
                  <animateMotion dur={`${2.2 + (i % 3) * 0.35}s`} begin={`${(i * 0.45) % 2}s`} repeatCount="indefinite" rotate="auto">
                    <mpath href={`#${uid}-e${i}`} />
                  </animateMotion>
                </circle>
              )}
              {label && (
                <text x={lx} y={ly} className={styles.edgeLabel} textAnchor={anchor}>
                  {label}
                </text>
              )}
            </g>
          );
        })}

        {[...placed.values()].map((n, i) => (
          <g
            key={n.id}
            className={styles.node}
            style={{ '--i': i } as React.CSSProperties}
            data-state={nodeState(n.id)}
            onMouseEnter={() => setHovered(n.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <rect x={n.x} y={n.y} width={nodeW} height={nodeH} rx={8} />
            <text x={n.x + nodeW / 2} y={n.y + (n.note ? 23 : 31)} textAnchor="middle" className={styles.label}>
              {n.label}
            </text>
            {n.note && (
              <text x={n.x + nodeW / 2} y={n.y + 40} textAnchor="middle" className={styles.note}>
                {n.note}
              </text>
            )}
          </g>
        ))}
      </svg>
      <figcaption className={styles.caption}>{diagram.title}</figcaption>
    </figure>
  );
}
