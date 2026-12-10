import type { Profile } from './types';

export const profile: Profile = {
  name: 'Abdul Jameel A M',
  shortName: 'Abdul Jameel',
  role: 'Associate Software Engineer',
  employer: 'Gnapi Technologies',
  location: 'Chennai, India',
  headline:
    'I design and build the parts of healthcare software that have to be right: payments, clinical rules and patient data.',
  headlineEmphasis: 'have to be right',
  intro:
    'Full-stack engineer working in TypeScript, with React on the front and NestJS and PostgreSQL behind it. I came to software through mathematics and applied AI.',
  statement: 'I still like problems that have a provably correct answer.',
  invite:
    'I’m open to conversations about software engineering roles, especially on products where correctness and care for data matter. Email is the quickest way to reach me.',
  email: 'abduljameel2607@gmail.com',
  links: {
    github: 'https://github.com/jameel2607',
    linkedin: 'https://www.linkedin.com/in/abdul-jameel-a-m/',
  },
  resumeHref: undefined,
  about: [
    'I studied mathematics at Loyola College, then took a Master of Computer Applications at MEASI Institute of Information Technology, finishing second in the University of Madras MCA examinations in 2025. My first technical work was data: SQL contests, Power BI dashboards, and early experiments with retrieval-augmented generation.',
    'Healthcare is where that turned into engineering. At SMAART Healthcare I built an AI-assisted decision support prototype with physiotherapists and worked on a hospital management system. It taught me that software touching patient care has to be secure and explainable before it can be clever.',
    'I joined Gnapi Technologies as an intern in January 2026, building an identity-document OCR service in Python. Since then I have moved onto a multi-tenant clinical practice-management platform, where I design and build features end to end: card payments, a configurable rule engine, encryption of patient data, scheduling and case management.',
    'I like work where the database, the API and the screen have to agree. I start from the data and the failure cases, write the tests that prove the rules hold, and keep the interface honest about what happened.',
  ],
  education: [
    {
      what: 'Master of Computer Applications',
      where: 'MEASI Institute of Information Technology',
      note: '2nd rank, University of Madras examinations, 2025',
    },
    { what: 'Mathematics', where: 'Loyola College, Chennai' },
  ],
  seo: {
    title: 'Abdul Jameel A M | Software Engineer',
    description:
      'Abdul Jameel A M is a full-stack software engineer in Chennai who designs and builds healthcare software: payments, clinical rules and patient-data security, in TypeScript, React, NestJS and PostgreSQL.',
  },
};
