// Publishes the built site (dist/) to the gh-pages branch, which GitHub Pages serves.
// Usage: npm run deploy   (runs the build first)
import { execFileSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html is missing. Run "npm run build" first.');
  process.exit(1);
}

const remote = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
const sha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
const run = (args) => execFileSync('git', args, { cwd: dist, stdio: 'inherit' });

rmSync(join(dist, '.git'), { recursive: true, force: true });
run(['init', '-q', '-b', 'gh-pages']);
run(['add', '-A']);
run(['-c', 'user.name=Abdul Jameel A M', '-c', 'user.email=abduljameel2607@gmail.com', 'commit', '-q', '-m', `Deploy ${sha}`]);
run(['push', '-f', remote, 'gh-pages']);
rmSync(join(dist, '.git'), { recursive: true, force: true });
console.log(`Published ${sha} to gh-pages.`);
