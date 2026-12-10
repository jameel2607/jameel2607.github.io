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

// Alternate designs live in sibling worktrees and are served under sub-paths:
//   ../site-alt (branch design/alt) -> /v2/
//   ../site-v3  (branch design/v3)  -> /v3/
// Each one that is present gets built into dist/<path>.
const variants = [
  ['site-alt', 'v2'],
  ['site-v3', 'v3'],
];
for (const [folder, path] of variants) {
  const dir = join(process.cwd(), '..', folder);
  if (!existsSync(join(dir, 'package.json'))) continue;
  execFileSync('npx', ['vite', 'build', `--base=/${path}/`, '--outDir', join(dist, path), '--emptyOutDir'], {
    cwd: dir,
    stdio: 'inherit',
    shell: true,
  });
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
