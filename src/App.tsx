import { useEffect } from 'react';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Credentials } from './components/Credentials';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { Nav } from './components/Nav';
import { Principles } from './components/Principles';
import { Skills } from './components/Skills';
import { Work } from './components/Work';
import { startSmoothScroll } from './lib/scroll';

export default function App() {
  useEffect(() => startSmoothScroll(), []);

  // Development aid for screenshots: ?y=1200 jumps to a scroll position after load.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const y = new URLSearchParams(location.search).get('y');
    if (!y) return;
    const t = window.setTimeout(() => window.scrollTo(0, Number(y)), 400);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Work />
        <Experience />
        <Principles />
        <Skills />
        <Credentials />
      </main>
      <Contact />
    </>
  );
}
