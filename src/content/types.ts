/** Shapes for every piece of portfolio content. Edit the data files, not the components. */

export interface Link {
  label: string;
  href: string;
}

export interface Profile {
  name: string;
  shortName: string;
  role: string;
  employer: string;
  location: string;
  headline: string;
  intro: string;
  email: string;
  links: { github: string; linkedin: string };
  /** Optional site path. The PDF lives in the main design's /public and is shared, so it 404s in this design's dev server. Leave undefined to hide the button. */
  resumeHref?: string;
  about: string[];
  seo: { title: string; description: string; siteUrl?: string };
}

export interface Role {
  title: string;
  type: string;
  start: string; // "Aug 2026"
  end: string; // "Present"
  location?: string;
  summary?: string;
  contributions: string[];
  tech: string[];
  learning?: string;
}

export interface Employer {
  company: string;
  context?: string;
  roles: Role[];
}

export interface DiagramNode {
  id: string;
  label: string;
  note?: string;
  /** Pin to a lane (0 = first). Use when an edge should route around other nodes. */
  row?: number;
}

export interface Diagram {
  title: string;
  /** Left-to-right columns of nodes. */
  columns: DiagramNode[][];
  /** [fromId, toId, optional label] */
  edges: [string, string, string?][];
}

export interface CaseStudy {
  id: string;
  invariant: string;
  title: string;
  context: string;
  role: string;
  period: string;
  where: string;
  problem: string[];
  built: string[];
  decisions: { title: string; detail: string }[];
  diagram: Diagram;
  stack: string[];
}

export interface SideProject {
  title: string;
  kind: string;
  year: string;
  description: string;
  stack: string[];
  links: Link[];
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  credentialId?: string;
  url?: string;
}

export interface Award {
  title: string;
  event: string;
  date: string;
  detail?: string;
}

export interface Principle {
  title: string;
  body: string;
  evidence: string;
}
