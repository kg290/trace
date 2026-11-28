import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { tempRoot } from './fixtures.js';

test('docs check rejects a missing HTML image and accepts it once present', async t => {
  const cwd = await tempRoot(t, 'docs-check');
  for (const name of ['README.md', 'INSTALL.md', 'ROADMAP.md', 'CONTRIBUTING.md', 'SECURITY.md', 'CHANGELOG.md']) {
    await fs.writeFile(path.join(cwd, name), '');
  }
  for (const dir of ['docs', 'skills', 'examples', '.github']) await fs.mkdir(path.join(cwd, dir));
  for (const entry of ['assets', 'native-criteria.json', 'native-validation.json']) {
    await fs.cp(path.join('docs', entry), path.join(cwd, 'docs', entry), { recursive: true });
  }
  await fs.writeFile(path.join(cwd, 'docs', 'example.md'), [
    '<img alt="Feature overview" src="missing-image.png">',
    '<img src="https://example.org/badge.png">',
    '```html', '<img src="example-only.png">', '```'
  ].join('\n'));
  const check = () => execFileSync(process.execPath, [path.resolve('scripts/docs-check.mjs')], { cwd, stdio: 'pipe' });
  assert.throws(check, /missing-image\.png/);
  await fs.copyFile('docs/assets/profile-initial.png', path.join(cwd, 'docs', 'missing-image.png'));
  check();
});
