const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const serverRoot = path.resolve(__dirname, '..');

const readManifest = () => JSON.parse(fs.readFileSync(path.join(serverRoot, 'package.json'), 'utf8'));

test('express dependency targets the 5.x line', () => {
  const manifest = readManifest();

  assert.match(manifest.dependencies.express, /^\^5\./);
});

test('the installed express version is 5.x', () => {
  const installed = JSON.parse(
    fs.readFileSync(path.join(serverRoot, 'node_modules/express/package.json'), 'utf8')
  );

  assert.equal(installed.version.split('.')[0], '5');
});

test('nodemon is not a production dependency', () => {
  const manifest = readManifest();

  assert.equal(manifest.dependencies.nodemon, undefined);
});

test('a development script is available', () => {
  const manifest = readManifest();

  assert.match(manifest.scripts.dev, /^node --watch /);
});
