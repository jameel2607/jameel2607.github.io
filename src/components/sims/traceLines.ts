export interface TraceLine {
  key: number;
  text: string;
  result: string;
  tone?: 'ok' | 'hold' | 'skip' | 'bad';
}

/** Appends a line to a trace, keeping only what fits on screen. */
export function pushLine(lines: TraceLine[], line: Omit<TraceLine, 'key'>, keep = 5): TraceLine[] {
  const key = (lines[lines.length - 1]?.key ?? 0) + 1;
  return [...lines, { ...line, key }].slice(-keep);
}

