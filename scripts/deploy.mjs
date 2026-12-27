// Publishes the site to the gh-pages branch, which GitHub Pages serves.
//   npm run deploy                          build everything and publish
//   node scripts/deploy.mjs --build-only    build everything into dist/ and stop
//
// The designs live in sibling worktrees and are served under sub-paths. /v3/ is the main
// site: / forwards to it, and its address is printed on résumés, so it must not move.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dist = join(root, 'dist');
const designs = [
  ['site', 'v1'],
  ['site-alt', 'v2'],
  ['site-v3', 'v3'],
];

for (const [folder] of designs) {
  if (!existsSync(join(root, '..', folder, 'package.json'))) {
    console.error(`../${folder} is missing. Publishing without it would take its pages offline.`);
    process.exit(1);
  }
}

rmSync(dist, { recursive: true, force: true });
for (const [folder, path] of designs) {
  execFileSync('npx', ['vite', 'build', `--base=/${path}/`, '--outDir', join(dist, path), '--emptyOutDir'], {
    cwd: join(root, '..', folder),
    stdio: 'inherit',
    shell: true,
  });
}

// The root holds the forwarding page, plus the favicon and résumé that /v1/ and /v2/ link to.
cpSync(join(root, 'public'), dist, { recursive: true });
cpSync(join(root, 'scripts', 'forward.html'), join(dist, 'index.html'));

if (process.argv.includes('--build-only')) process.exit(0);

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
