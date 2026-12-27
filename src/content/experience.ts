import type { Employer } from './types';

export const experience: Employer[] = [
  {
    company: 'Gnapi Technologies',
    roles: [
      {
        title: 'Associate Software Engineer',
        type: 'Full-time',
        start: 'Aug 2026',
        end: 'Present',
        location: 'Trichy, on-site',
        summary:
          'Full-stack work on a multi-tenant clinical practice-management platform built for physiotherapy and rehabilitation clinics.',
        contributions: [
          'Designed and built card payments for clinics: pay links with QR codes, card-reader payments at the front desk, refunds and disputes, with every payment reconciled against the processor.',
          'Designed a configurable rule engine: organisation-wide settings, per-location overrides inside regional limits, and hard-stop rules that can never be overridden.',
          'Designed and built per-patient encryption of health records with master-key rotation, and removed sensitive values from logged database errors.',
          'Built scheduling features, including appointment lifecycle, drag-to-reschedule, parallel-booking limits, waitlist follow-up and reassignment when a practitioner is on leave. Removed N+1 lookups and a blocking data waterfall from the schedule page.',
          'Built case management and insurance-claim tracking across API and UI, with actions shown only to staff the server allows.',
          'Moved modules onto a Clean Architecture and domain-driven layout, and covered features with unit, integration and end-to-end tests.',
        ],
        tech: ['TypeScript', 'React 19', 'NestJS', 'PostgreSQL', 'Drizzle ORM', 'Nx', 'Stripe API', 'Redis', 'Vitest', 'Playwright', 'Storybook', 'Docker', 'GitHub Actions'],
        learning:
          'Money, permissions and patient data leave no room for "mostly works". Every feature ships with its failure states designed and tested.',
      },
      {
        title: 'Software Engineer Intern',
        type: 'Apprenticeship',
        start: 'Jan 2026',
        end: 'Jul 2026',
        summary: 'Backend and developer-tooling work before moving onto the clinical platform.',
        contributions: [
          'Built an identity-document OCR service in Python, with extraction for passports (machine-readable zone), UK driving licences, service ID cards and insurance documents. Added orientation correction and fallback between OCR engines.',
          'Made processing asynchronous: FastAPI accepts the upload, Redis tracks job state and results are published to Kafka. Added an atomic save-and-enqueue and a sweeper for stuck jobs.',
          'Contributed to functional, exploratory, API, integration, regression, end-to-end and performance testing: prepared test cases, investigated defects, verified fixes and wrote automated tests with Jest, Vitest and Playwright.',
          'Supported CI quality gates with strict linting and container scanning, and fixed high-severity vulnerabilities in the service’s image.',
          'Helped establish the shared ESLint, Prettier and TypeScript configurations.',
          'Built TestGen, a test generator for TypeScript, at an internal company hackathon and published it on npm.',
        ],
        tech: ['Python', 'FastAPI', 'Tesseract', 'EasyOCR', 'PaddleOCR', 'Redis', 'Kafka', 'Docker', 'Trivy', 'TypeScript', 'Jest', 'Vitest', 'Playwright'],
      },
    ],
  },
  {
    company: 'SMAART Healthcare',
    roles: [
      {
        title: 'Software & Data Consultant – AI Solutions',
        type: 'Full-time',
        start: 'Aug 2025',
        end: 'Nov 2025',
        location: 'Chennai',
        contributions: [
          'Built an AI clinical decision support prototype for physiotherapy (knee osteoarthritis) using retrieval-augmented generation, vector search and structured clinical schemas.',
          'Worked with physiotherapists to turn treatment protocols into recommendations the system could explain.',
          'Built parts of a hospital management system covering appointment booking and health records (React, Express, Node.js, MongoDB). Secured it with JWT, role-based access and AES-256 encryption, and tested it with Jest, Postman and OWASP ZAP.',
          'Took part in requirement analysis and agile planning with the core team.',
        ],
        tech: ['Python', 'RAG', 'Vector search', 'React', 'Node.js', 'Express', 'MongoDB', 'Jest'],
      },
    ],
  },
  {
    company: 'Quant5X',
    roles: [
      {
        title: 'Machine Learning Engineer Intern',
        type: 'Internship',
        start: 'Apr 2025',
        end: 'Jun 2025',
        location: 'Remote',
        contributions: [
          'Supported research and development of model-based machine learning workflows.',
          'Handled data preparation, documentation and reporting for the ML team.',
        ],
        tech: ['Python', 'Machine learning'],
      },
    ],
  },
];
