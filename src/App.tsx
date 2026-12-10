import { useState } from 'react';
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
import { Footer } from './components/Footer';
import { sections } from './content/sections';


export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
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
        <Section id="about" title="About">
          <About />
        </Section>
        <Section id="experience" title="Experience" lede="Four roles, newest first.">
          <Experience />
        </Section>
        <Section
          id="work"
          title="Selected work"
          lede="Each project starts from the rule it had to keep. Client work is described without product or client details."
        >
          <Work />
        </Section>
        <Section id="skills" title="Skills" lede="Tools I have used in real work or projects.">
          <Skills />
        </Section>
        <Section id="credentials" title="Credentials">
          <Credentials />
        </Section>
        <Section id="principles" title="How I work">
          <Principles />
        </Section>
        <Section id="contact" title="Contact">
          <Contact />
        </Section>
      </main>
      <Footer />
    </>
  );
}
