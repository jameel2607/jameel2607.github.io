import type { CaseStudy, SideProject } from './types';

/**
 * Selected work. Professional case studies are generalised: no product names,
 * client names, internal service names or ticket numbers.
 */
export const caseStudies: CaseStudy[] = [
  {
    id: 'payments',
    short: 'Payments',
    hue: 'gold',
    invariant: 'A payment counts only when the processor confirms it.',
    title: 'Card payments for a clinical platform',
    context:
      'Clinics take money at the front desk, by emailed pay link and on card readers. The platform’s ledger has to agree with the payment processor, even when messages arrive late, twice or out of order.',
    role: 'Designed and built, backend and UI',
    period: '2026',
    where: 'Gnapi Technologies',
    problem: [
      'Each clinic is its own merchant, so every payment, refund and fee belongs to one tenant and one clinic account.',
      'Processor events are asynchronous and unordered. A refund notice can arrive before the platform has recorded the payment it refers to.',
      'Front-desk staff need a clear answer — paid, pending or failed — and never a button that fails after they press it.',
    ],
    built: [
      'A billing service with its own tables and a typed contract shared between API and UI.',
      'Pay links with QR codes and patient pay pages, card-reader payments at the desk, refunds and dispute handling.',
      'A reconciliation engine with a timer and a catch-up for missed events, plus a daily consistency check.',
      'Email receipts sent through an outbox, and staff notifications for payments that need attention.',
      'An invariant runner, a sandbox end-to-end suite against the processor’s test mode, and a mutation-testing job.',
    ],
    decisions: [
      {
        title: 'Money is an integer',
        detail:
          'Amounts are stored in the currency’s smallest unit. The API refuses any amount finer than that, and each column is sized to the largest value it must hold.',
      },
      {
        title: 'Events are assumed out of order',
        detail:
          'A processor message that arrives before its payment is stored and re-applied once the payment exists, so nothing is dropped or counted twice.',
      },
      {
        title: 'Receipts go through an outbox',
        detail:
          'The receipt is written in the same transaction as the payment and sent afterwards, so a failed email can be retried without being lost or duplicated.',
      },
      {
        title: 'Never refund money twice',
        detail:
          'A lost dispute has already returned the money to the patient, so the refund path checks dispute outcomes before issuing anything.',
      },
    ],
    diagram: {
      title: 'How a card payment becomes a ledger entry',
      columns: [
        [
          { id: 'desk', label: 'Front desk' },
          { id: 'link', label: 'Pay link' },
          { id: 'reader', label: 'Card reader' },
        ],
        [{ id: 'proc', label: 'Processor', note: 'charges the card' }],
        [{ id: 'recon', label: 'Reconcile', note: 'orders, dedupes' }],
        [
          { id: 'ledger', label: 'Ledger', note: 'paid only here' },
          { id: 'outbox', label: 'Outbox' },
        ],
        [{ id: 'receipt', label: 'Receipt' }],
      ],
      edges: [
        ['desk', 'proc'],
        ['link', 'proc'],
        ['reader', 'proc'],
        ['proc', 'recon', 'events'],
        ['recon', 'ledger'],
        ['recon', 'outbox'],
        ['outbox', 'receipt'],
      ],
    },
    stack: ['NestJS', 'PostgreSQL', 'Drizzle ORM', 'Stripe API', 'React', 'Vitest', 'Stryker'],
  },
  {
    id: 'rules',
    short: 'Rule engine',
    hue: 'iris',
    invariant: 'A hard stop can never be overridden.',
    title: 'A rule engine for clinics in different regions',
    context:
      'Booking, consent and record-retention rules differ by region and by clinic. They had grown into scattered checks that were hard to audit. I replaced them with one engine where each rule is declared once and resolved the same way everywhere.',
    role: 'Designed and built',
    period: '2026',
    where: 'Gnapi Technologies',
    problem: [
      'An organisation wants one setting, but a single location sometimes needs a different value.',
      'Some values are bounded by regional regulation. Others, such as consent before treatment, must never be switched off.',
      'Administrators need to see the value in force, and which level set it.',
    ],
    built: [
      'A rule catalogue where each rule declares its type, default, limits and whether it can be overridden.',
      'Resolution through four levels: platform limits, region, organisation, location.',
      'Exception windows and scheduled changes, with a plain refusal when a value already has a change pending.',
      'A clinic Rules page showing the value in force and where it came from, plus an override report for administrators.',
      'A rule census kept in the repository and checked in CI, and tests that prove hard stops reject every override.',
    ],
    decisions: [
      {
        title: 'Declare, then resolve',
        detail:
          'Rules are data in a catalogue, not code paths. Adding a rule means declaring it, and the engine handles storage, resolution and UI.',
      },
      {
        title: 'Limits travel with the region',
        detail:
          'Floors and ceilings are attached to the jurisdiction, so an organisation can tune a value but never move it outside what its region allows.',
      },
      {
        title: 'Hard stops are proven, not promised',
        detail:
          'Non-overridable rules have tests that attempt every override path and expect a refusal.',
      },
    ],
    diagram: {
      title: 'How the value in force is resolved',
      columns: [
        [
          { id: 'platform', label: 'Platform', note: 'floors, ceilings', row: 0 },
          { id: 'hard', label: 'Hard stop', note: 'fixed value', row: 1 },
        ],
        [{ id: 'region', label: 'Region', row: 0 }],
        [{ id: 'org', label: 'Organisation', row: 0 }],
        [{ id: 'loc', label: 'Location', note: 'optional', row: 0 }],
        [{ id: 'value', label: 'Value in force', row: 0 }],
      ],
      edges: [
        ['platform', 'region'],
        ['region', 'org', 'bounds'],
        ['org', 'loc'],
        ['loc', 'value'],
        ['hard', 'value', 'no override can reach it'],
      ],
    },
    stack: ['NestJS', 'PostgreSQL', 'Drizzle ORM', 'React', 'Vitest'],
  },
  {
    id: 'encryption',
    short: 'Encryption',
    hue: 'ice',
    invariant: 'Patient data is unreadable without its own key.',
    title: 'Encrypting patient records at rest',
    context:
      'Health information has to stay protected even if a database backup leaks. A single key for everyone is a single point of failure, and keys need to rotate without downtime.',
    role: 'Designed and built',
    period: '2026',
    where: 'Gnapi Technologies',
    problem: [
      'Personal health information has to be encrypted at rest, in a multi-tenant database.',
      'Rotating the master key must not mean re-encrypting every record in one risky pass.',
      'Encryption must not quietly turn list screens into one key lookup per patient.',
    ],
    built: [
      'Per-patient data keys protecting each patient’s sensitive fields, with the keys themselves protected by a master key.',
      'Master-key rotation that re-protects patient keys without rewriting patient data.',
      'A compact, versioned ciphertext envelope, a setting to choose the writer version, and a command to convert existing rows.',
      'Batched key reads alongside clinical notes, so a page of patients costs one query, not one per patient.',
      'Removal of query parameter values from every logged database error.',
    ],
    decisions: [
      {
        title: 'Version the envelope',
        detail:
          'Every ciphertext says which format wrote it, so the format can improve while old rows stay readable until they are converted.',
      },
      {
        title: 'Rotate keys, not data',
        detail:
          'Only the small per-patient keys are re-protected during rotation, which keeps it fast and resumable.',
      },
      {
        title: 'Logs are part of the attack surface',
        detail:
          'A failed query used to log its parameters. Stripping them from every stack trace closed a leak that encryption alone would not.',
      },
    ],
    diagram: {
      title: 'What protects a patient record',
      columns: [
        [{ id: 'master', label: 'Master key', note: 'rotates' }],
        [{ id: 'pkey', label: 'Patient key', note: 'one per patient' }],
        [{ id: 'env', label: 'Envelope', note: 'versioned' }],
        [{ id: 'row', label: 'Stored record' }],
      ],
      edges: [
        ['master', 'pkey', 'protects'],
        ['pkey', 'env', 'encrypts'],
        ['env', 'row'],
      ],
    },
    stack: ['TypeScript', 'NestJS', 'PostgreSQL', 'Node.js crypto', 'Drizzle ORM'],
  },
  {
    id: 'ocr',
    short: 'Document OCR',
    hue: 'rose',
    invariant: 'Every uploaded document ends in a result or a clear failure.',
    title: 'An identity-document OCR service',
    context:
      'A service that reads passports, driving licences, ID cards and insurance documents from photos and scans, and returns structured, validated fields to other systems.',
    role: 'Built, as an intern',
    period: '2026',
    where: 'Gnapi Technologies',
    problem: [
      'Photos arrive rotated, cropped and noisy, and each document type has its own layout and field formats.',
      'OCR is slow and memory-hungry, so it cannot run inside the upload request.',
      'Callers must never be left polling a job that silently died.',
    ],
    built: [
      'Template-based extractors per document type, including passport machine-readable-zone parsing with check digits and visual fallbacks.',
      'Orientation correction and image preprocessing, with a retry on a second OCR engine.',
      'An asynchronous pipeline: upload, job state in Redis, worker processing, results and failures published to Kafka.',
      'An atomic save-and-enqueue, a non-blocking sweeper for jobs stuck in pending, and a guard against reprocessing finished jobs.',
      'Structured logging, support for CI quality gates, and a container image with high-severity CVEs removed.',
    ],
    decisions: [
      {
        title: 'Validate, don’t just read',
        detail:
          'Extracted fields are checked against their format (dates, licence numbers, check digits) before they are returned.',
      },
      {
        title: 'Failure is a result',
        detail:
          'Every job ends on a terminal state, and failures are published to their own topic so callers can act on them.',
      },
    ],
    diagram: {
      title: 'The life of an uploaded document',
      columns: [
        [{ id: 'client', label: 'Client' }],
        [{ id: 'api', label: 'Upload API', note: 'FastAPI' }],
        [
          { id: 'jobs', label: 'Job state', note: 'Redis' },
          { id: 'worker', label: 'Worker', note: 'OCR + validate' },
        ],
        [
          { id: 'ok', label: 'Result topic' },
          { id: 'fail', label: 'Failure topic' },
        ],
      ],
      edges: [
        ['client', 'api', 'upload'],
        ['api', 'jobs'],
        ['api', 'worker', 'enqueue'],
        ['worker', 'ok'],
        ['worker', 'fail'],
      ],
    },
    stack: ['Python', 'FastAPI', 'Redis', 'Kafka', 'Tesseract', 'EasyOCR', 'PaddleOCR', 'Docker'],
  },
];

export const sideProjects: SideProject[] = [
  {
    title: 'TestGen',
    kind: 'Internal hackathon, published on npm',
    year: '2026',
    description:
      'A CLI and VS Code extension that writes Jest tests and mocks for TypeScript as you save. It detects dependencies, mocks constructor injection, builds realistic data from interfaces and generates async and error cases.',
    stack: ['TypeScript', 'Node.js', 'Jest', 'VS Code API'],
    links: [{ label: 'View on npm', href: 'https://www.npmjs.com/package/testgen-ts' }],
  },
  {
    title: '91CrPC Analyzer',
    kind: '2nd prize, AI 4 Andhra Police Hackathon',
    year: '2025',
    description:
      'Built in 36 hours by a team of five, for investigating IT Act cases. It used local LLM agents to spot scammer decoys in messaging groups, draft legal notices and simulate the follow-up email workflow.',
    stack: ['Python', 'Ollama', 'LLM agents'],
    links: [],
  },
  {
    title: 'Career Intelligence System',
    kind: 'Personal project',
    year: '2025',
    description:
      'Reads a student’s certificates with OCR and NLP, scores career readiness, and produces a report with skill gaps and recommendations grounded in a job-role knowledge base.',
    stack: ['FastAPI', 'Python', 'RAG', 'OCR'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/jameel2607/career-intelligence-system' }],
  },
  {
    title: 'RAG Chatbot',
    kind: 'Personal project',
    year: '2025',
    description:
      'Chat with your own PDF, DOCX and HTML documents. It has a FastAPI backend, a ChromaDB vector store and session memory, and uses Gemini through LangChain.',
    stack: ['FastAPI', 'LangChain', 'ChromaDB', 'Streamlit'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/jameel2607/RAG-Chatbot' }],
  },
];
