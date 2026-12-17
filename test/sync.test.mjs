import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { drift, skillsDir, sync } from '../sync.mjs';

test('every skill copy is byte-equal to shared/ (run npm run sync to fix)', () => {
  assert.deepEqual(drift(), []);
});

test('drift test fails on a differing copy and passes after sync', () => {
  const copy = join(skillsDir, 'add-be-dev-agent', 'install.mjs');
  const original = readFileSync(copy);
  try {
    appendFileSync(copy, '\n// drift\n');
    assert.deepEqual(drift(), ['add-be-dev-agent/install.mjs']);
    sync();
    assert.deepEqual(drift(), []);
  } finally {
    writeFileSync(copy, original);
  }
});
