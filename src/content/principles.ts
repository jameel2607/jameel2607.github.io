import type { Principle } from './types';

export const principles: Principle[] = [
  {
    title: 'Make the wrong state impossible to store',
    body: 'Constraints belong in the schema and the types, not only in a form. If a value cannot be valid, the database should refuse it.',
    evidence: 'Money is stored in the currency’s smallest unit, and each column is sized to the largest value it must hold.',
  },
  {
    title: 'Design the data before the screen',
    body: 'I start with tables, migrations and the API contract, then build the interface against a typed client that cannot drift from the server.',
    evidence: 'The billing service started from its tables and wire contract, then a typed client for every route.',
  },
  {
    title: 'Assume the network lies',
    body: 'Webhooks arrive twice and out of order, emails fail and workers die. Each of these gets a designed path, not a log line.',
    evidence: 'An outbox for receipts, re-applied early events, and a sweeper for stuck OCR jobs.',
  },
  {
    title: 'Security is a default',
    body: 'Encryption, permission checks and clean logs are part of a feature’s definition of done, not a later hardening pass.',
    evidence: 'Per-patient encryption, privilege-gated actions, scrubbed error logs, and container images with high-severity CVEs removed.',
  },
  {
    title: 'Test the failure, not just the path',
    body: 'The interesting bugs live in refusals, retries and limits, so that is where most of the tests go.',
    evidence: 'An invariant runner, mutation testing, and tests that try every override of a hard stop.',
  },
  {
    title: 'Tell people what actually happened',
    body: 'Interfaces should say what changed and what to do next. A button that is going to fail should not be offered at all.',
    evidence: 'Paid billing lines are locked instead of showing an action the server will refuse.',
  },
];
