import type { AnchorHTMLAttributes } from 'react';
import { useMagnetic } from '../hooks/useMagnetic';

/** A link that leans towards a nearby pointer. Style it with `translate: var(--mx) var(--my)`. */
export function MagneticLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ref = useMagnetic<HTMLAnchorElement>();
  return <a ref={ref} {...props} />;
}
