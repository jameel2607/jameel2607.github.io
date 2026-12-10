import { profile } from '../content/profile';
import styles from './Footer.module.css';

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p>
          © {YEAR} {profile.name}
        </p>
        <p>Designed and built by me, in React and TypeScript.</p>
        <a href="/v2/">Design v2</a>
        <a href="/v3/">Design v3</a>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
