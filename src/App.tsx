import { useEffect, useState } from 'react';
import { Nav } from './components/Nav';
import { CommandPalette } from './components/CommandPalette';
import { Hero } from './components/Hero';
import { Section } from './components/Section';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Work } from './components/Work';
import { Skills } from './components/Skills';
import { Credentials } from './components/Credentials';
import { Principles } from './components/Principles';
import { Contact } from './components/Contact';
import { sections } from './content/sections';

const ORDER = ['top', ...sections.map((s) => s.id)];

/** J and K step through the sections, like a pager. */
function useSectionKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const step = e.key === 'j' ? 1 : e.key === 'k' ? -1 : 0;
      if (!step) return;
      const line = window.innerHeight * 0.35;
      let current = 0;
      ORDER.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      const next = document.getElementById(ORDER[Math.min(ORDER.length - 1, Math.max(0, current + step))]);
      next?.scrollIntoView({ block: 'start' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  useSectionKeys();

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav
        items={sections
          .filter((s) => s.nav)
          .map((s) => ({ id: s.id, label: 'navLabel' in s ? s.navLabel : s.title }))}
        onOpenPalette={() => setPaletteOpen(true)}
      />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Section
          id="work"
          title="Selected work"
          lede="Each project starts from the rule it had to keep, and opens into a small working model you can try. Client work is described without product or client details."
        >
          <Work />
        </Section>
        <Section id="experience" title="Experience" lede="Four roles on one schedule. Select a bar to read about that role.">
          <Experience />
        </Section>
        <Section id="about" title="About">
          <About />
        </Section>
        <Section id="principles" title="How I work">
          <Principles />
        </Section>
        <Section id="skills" title="Skills" lede="Tools I have used in real work or projects.">
          <Skills />
        </Section>
        <Section id="credentials" title="Credentials">
          <Credentials />
        </Section>
        <Contact />
      </main>
    </>
  );
}
