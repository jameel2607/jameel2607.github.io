import type { Award, Certification } from './types';

/** Newest first. Add `url` for a credential link. */
export const certifications: Certification[] = [
  {
    name: 'ISTQB Certified Tester Foundation Level (CTFL)',
    issuer: 'ISTQB',
    date: 'May 2026',
  },
  {
    name: 'PCEP – Certified Entry-Level Python Programmer',
    issuer: 'OpenEDG Python Institute',
    date: 'Mar 2026',
    credentialId: 'h2nf.TBc1.EFCX',
  },
  {
    name: 'JSE – Certified Entry-Level JavaScript Programmer',
    issuer: 'JS Institute',
    date: 'Feb 2026',
    credentialId: 'hSR0.SQRM.AoUQ',
  },
  {
    name: 'IBM Data Analyst Professional Certificate',
    issuer: 'IBM, through Coursera',
    date: 'Sep 2024',
  },
];

/** Courses completed; dates not recorded. */
export const learning: { name: string; issuer: string }[] = [
  { name: 'Machine Learning with Python', issuer: 'IBM Cognitive Class' },
  { name: 'Generative AI Fundamentals', issuer: 'Google Cloud Skills Boost' },
  { name: 'Introduction to Natural Language Processing', issuer: 'Great Learning' },
  { name: 'Prompt Engineering for ChatGPT', issuer: 'Great Learning' },
];

export const awards: Award[] = [
  {
    title: '2nd rank, MCA',
    event: 'University of Madras examinations',
    date: 'Apr 2025',
  },
  {
    title: '2nd prize',
    event: 'AI 4 Andhra Police Hackathon',
    date: '2025',
    detail: '91CrPC Analyzer, team Quantum Mavericks',
  },
  {
    title: '1st prize, Data Visualization Dash',
    event: 'OLAP, MOP Vaishnav College',
    date: '2024',
  },
  {
    title: '3rd prize, SQL War',
    event: 'NIRAL, Anna University',
    date: '2024',
  },
];
