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
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
