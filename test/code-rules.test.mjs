import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(import.meta.dirname, '..', 'shared', 'templates', 'docs', 'code-rules');
const files = readdirSync(dir).sort();
const read = (f) => readFileSync(join(dir, f), 'utf8');

test('holds CR-001 to CR-013, ids unique and equal to the file names', () => {
  assert.equal(files.length, 13);
  const ids = files.map((f) => read(f).match(/^# (CR-\d{3}) /)?.[1]);
  assert.equal(new Set(ids).size, 13);
  files.forEach((f, i) => {
    assert.equal(ids[i], `CR-${String(i + 1).padStart(3, '0')}`, f);
    assert.ok(f.startsWith(ids[i].toLowerCase() + '-'), f);
  });
});

for (const f of files)
  test(`${f} has five sections, a FAIL or WARN Severity, and Node, PHP, Go examples`, () => {
    const text = read(f);
    for (const s of ['Aturan', 'Alasan', 'Severity', 'Cara Cek', 'Contoh']) assert.match(text, new RegExp(`^## ${s}$`, 'm'));
    assert.match(text, /^## Severity\n\n(FAIL|WARN)\n/m);
    const contoh = text.split(/^## Contoh$/m)[1];
    for (const l of ['Node', 'PHP', 'Go']) {
      const part = contoh.split(new RegExp(`^### ${l}$`, 'm'))[1];
      assert.ok(part && part.includes('❌') && part.includes('✅'), l);
    }
  });
