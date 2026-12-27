import { profile } from '../content/profile';
import { section } from '../content/sections';
import { CopyEmail } from './CopyEmail';
import { Icon } from './Icon';
import { MagneticLink } from './Magnetic';
import { Rise } from './Rise';
import styles from './Contact.module.css';

const YEAR = new Date().getFullYear();
const [user, domain] = profile.email.split('@');

export function Contact() {
  return (
    <div className={styles.contact}>
      <div className={styles.glow} aria-hidden="true" />
      <section id="contact" className={`wrap ${styles.inner}`} aria-labelledby="contact-title">
        <div id="contact-title">
          <Rise as="h2" className={styles.title} text={section('contact').title} em="talk." />
        </div>
        <p className={styles.invite}>{profile.invite}</p>

        <a className={styles.email} href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`}>
          <span>{user}</span>
          <span>@{domain}</span>
        </a>

        <div className={styles.actions}>
          <CopyEmail size="l" label="Copy the address" />
          {profile.resumeHref && (
            <MagneticLink className={styles.pill} href={`${import.meta.env.BASE_URL}${profile.resumeHref}`} download>
              <Icon name="download" />
              Download résumé
            </MagneticLink>
          )}
          <MagneticLink className={styles.pill} href={profile.links.linkedin} target="_blank" rel="noreferrer">
            <Icon name="linkedin" />
            LinkedIn
            <span className="visually-hidden"> (opens in a new tab)</span>
          </MagneticLink>
          <MagneticLink className={styles.pill} href={profile.links.github} target="_blank" rel="noreferrer">
            <Icon name="github" />
            GitHub
            <span className="visually-hidden"> (opens in a new tab)</span>
          </MagneticLink>
        </div>
      </section>

      <footer className={`wrap ${styles.footer}`}>
        <p>
          © {YEAR} {profile.name}. Designed and built by me, in React, TypeScript and WebGL.
        </p>
        <ul>
          <li>
            <a className="link" href="/">
              Main design
            </a>
          </li>
          <li>
            <a className="link" href="#top">
              Back to top
            </a>
          </li>
        </ul>
      </footer>
    </div>
  );
}
