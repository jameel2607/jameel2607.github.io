import { profile } from '../content/profile';
import { CopyEmail } from './CopyEmail';
import { Icon } from './Icon';
import styles from './Contact.module.css';

const YEAR = new Date().getFullYear();

/** Closing band: contact details and the page footer, back on the blueprint. */
export function Contact() {
  return (
    <section id="contact" className={`${styles.band} on-blue`} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <h2 id="contact-title" className={`${styles.title} wide`}>
          Contact
        </h2>
        <p className={styles.invite}>
          I’m open to conversations about software engineering roles, especially work on products where correctness
          and data care matter. Email is the quickest way to reach me.
        </p>

        <div className={styles.emailRow}>
          <a className={`${styles.email} wide`} href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <CopyEmail className={styles.copy} />
        </div>

        <ul className={styles.links}>
          {profile.resumeHref && (
            <li>
              <a href={profile.resumeHref} download>
                <Icon name="download" />
                Download résumé
              </a>
            </li>
          )}
          <li>
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer">
              <Icon name="linkedin" />
              LinkedIn
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={profile.links.github} target="_blank" rel="noreferrer">
              <Icon name="github" />
              GitHub
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
          <li>{profile.location}</li>
        </ul>

        <footer className={styles.footer}>
          <p>
            © {YEAR} {profile.name}
          </p>
          <p>Designed and built by me, in React and TypeScript.</p>
          <a href="/">Original design</a>
          <a href="#top">Back to top</a>
        </footer>
      </div>
    </section>
  );
}
