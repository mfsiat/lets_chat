const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const repositoryRoot = path.resolve(__dirname, '../..');
const supportedNodeVersion = fs.readFileSync(path.join(repositoryRoot, '.nvmrc'), 'utf8').trim();

for (const packageDirectory of ['client', 'server']) {
  const packageRoot = path.join(repositoryRoot, packageDirectory);
  const manifest = JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));
  const lockfile = JSON.parse(fs.readFileSync(path.join(packageRoot, 'package-lock.json'), 'utf8'));

  test(`${packageDirectory} lockfile matches its package manifest`, () => {
    assert.equal(lockfile.lockfileVersion, 3);
    assert.deepEqual(lockfile.packages[''].dependencies || {}, manifest.dependencies || {});
    assert.deepEqual(lockfile.packages[''].devDependencies || {}, manifest.devDependencies || {});
  });

  test(`${packageDirectory} supports the repository Node.js version`, () => {
    assert.equal(manifest.engines.node, `${supportedNodeVersion}.x`);
  });
}
