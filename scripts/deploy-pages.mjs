/**
 * Builds the site and publishes dist/ to the `gh-pages` branch, which GitHub Pages serves.
 *
 * Usage: npm run deploy
 *
 * `main` keeps the source; each deploy force-pushes a fresh single commit containing the
 * built site to `gh-pages`. Authentication uses your existing git credentials for `origin`
 * (for example, the gh CLI credential helper).
 */
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd, args, cwd, extra = {}) => execFileSync(cmd, args, { cwd, stdio: 'inherit', ...extra });

const gitValue = (args) => {
  try {
    return execFileSync('git', args, { cwd: projectRoot, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
};

const remote = gitValue(['remote', 'get-url', 'origin']);
if (!remote) {
  console.error('No git remote named "origin". Add one first: git remote add origin <url>');
  process.exit(1);
}
const userName = gitValue(['config', '--get', 'user.name']);
const userEmail = gitValue(['config', '--get', 'user.email']);

// 1. Build the production bundle into dist/
// (On Windows npm is a .cmd shim, which Node can only spawn through a shell.)
if (process.platform === 'win32') {
  execSync('npm run build', { cwd: projectRoot, stdio: 'inherit' });
} else {
  run('npm', ['run', 'build'], projectRoot);
}

// 2. Publish dist/ as a fresh commit on the gh-pages branch
const publishDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alu-gh-pages-'));
try {
  const git = (args) => run('git', args, publishDir);
  git(['init', '-q', '-b', 'gh-pages']);
  if (userName) git(['config', 'user.name', userName]);
  if (userEmail) git(['config', 'user.email', userEmail]);

  fs.cpSync(path.join(projectRoot, 'dist'), publishDir, { recursive: true });
  git(['add', '-A']);
  git(['commit', '-q', '-m', `Publish site (${new Date().toISOString()})`]);
  git(['push', '--force', remote, 'gh-pages']);
  console.log('\nPublished dist/ to the gh-pages branch.');
} finally {
  fs.rmSync(publishDir, { recursive: true, force: true });
}
