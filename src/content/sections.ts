/** Page sections in order. `nav` controls whether a section appears in the navigation. */
export const sections = [
  { id: 'about', label: 'About', nav: true, title: 'Mathematics first, then software.', lede: '' },
  {
    id: 'work',
    label: 'Work',
    nav: true,
    title: 'Four systems, each built around one rule.',
    lede: 'Every project here starts from the sentence it must never break. Client work is described without product or client details.',
  },
  { id: 'experience', label: 'Experience', nav: true, title: 'Where I have worked.', lede: 'Four roles, newest first.' },
  { id: 'principles', label: 'Approach', nav: true, title: 'How I work.', lede: 'Six habits, each with the place it showed up.' },
  { id: 'skills', label: 'Skills', nav: true, title: 'The tools I reach for.', lede: 'Only what I have used in real work or projects.' },
  { id: 'credentials', label: 'Credentials', nav: false, title: 'Awards, certificates and courses.', lede: '' },
  { id: 'contact', label: 'Contact', nav: true, title: 'Let’s talk.', lede: '' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export function section(id: SectionId) {
  return sections.find((s) => s.id === id)!;
}
