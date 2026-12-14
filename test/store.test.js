'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Store = require('../src/store');

function tempStore() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'swiftlink-'));
  return new Store(path.join(dir, 'links.json'));
}

test('creates a link with a code and timestamps', () => {
  const store = tempStore();
  const link = store.create('https://example.com');
  assert.equal(link.url, 'https://example.com');
  assert.equal(link.code.length, 6);
  assert.equal(link.clicks, 0);
  assert.ok(link.createdAt);
});

test('generates unique codes', () => {
  const store = tempStore();
  const codes = new Set();
  for (let i = 0; i < 50; i++) codes.add(store.create('https://example.com/' + i).code);
  assert.equal(codes.size, 50);
});

test('get returns null for unknown codes', () => {
  const store = tempStore();
  assert.equal(store.get('nope'), null);
});

test('records clicks and updates stats', () => {
  const store = tempStore();
  const link = store.create('https://example.org');
  store.recordClick(link.code);
  store.recordClick(link.code);
  assert.equal(store.get(link.code).clicks, 2);
  assert.deepEqual(store.stats(), { totalLinks: 1, totalClicks: 2 });
});

test('persists data across instances', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'swiftlink-'));
  const file = path.join(dir, 'links.json');
  new Store(file).create('https://persist.dev');
  const reloaded = new Store(file);
  assert.equal(reloaded.list().length, 1);
});
