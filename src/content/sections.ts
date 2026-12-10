/** Page sections in order. `nav` controls whether a section appears in the top navigation. */
export const sections = [
  { id: 'about', title: 'About', nav: true },
  { id: 'experience', title: 'Experience', nav: true },
  { id: 'work', title: 'Selected work', navLabel: 'Work', nav: true },
  { id: 'skills', title: 'Skills', nav: true },
  { id: 'credentials', title: 'Credentials', nav: false },
  { id: 'principles', title: 'How I work', navLabel: 'Approach', nav: true },
  { id: 'contact', title: 'Contact', nav: true },
] as const;
