import type { SkillGroup } from './types';

/** Only tools used in real work or projects. No proficiency levels. */
export const skills: SkillGroup[] = [
  { name: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'SQL'] },
  { name: 'Frontend', items: ['React', 'Vite', 'HTML and CSS', 'Tailwind CSS', 'Storybook', 'Accessibility'] },
  { name: 'Backend', items: ['NestJS', 'Node.js', 'Express', 'FastAPI'] },
  { name: 'Data', items: ['PostgreSQL', 'Drizzle ORM', 'Redis', 'MongoDB', 'ChromaDB', 'Schema design and migrations'] },
  { name: 'APIs and messaging', items: ['REST', 'OpenAPI', 'Kafka', 'Webhooks', 'JWT', 'Role-based access'] },
  { name: 'Testing and quality', items: ['Vitest', 'Jest', 'Playwright', 'Mutation testing', 'Postman', 'OWASP ZAP'] },
  { name: 'Infrastructure and tools', items: ['Docker', 'GitHub Actions', 'Nx', 'pnpm', 'Trivy', 'Git'] },
  { name: 'AI and data', items: ['RAG', 'LangChain', 'Vector search', 'OCR', 'Power BI', 'pandas'] },
];
