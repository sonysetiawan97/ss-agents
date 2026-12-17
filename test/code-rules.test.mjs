import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(import.meta.dirname, '..', 'shared', 'templates', 'docs', 'code-rules');
const files = readdirSync(dir).filter((f) => /^cr-/.test(f)).sort();
const tree = (d) => readdirSync(join(dir, d)).sort();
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

test('framework rules use the Code Rule format with the next IDs', () => {
  assert.deepEqual(tree('framework'), ['express.md', 'gin.md', 'laravel.md']);
  tree('framework').forEach((f, i) => {
    const text = readFileSync(join(dir, 'framework', f), 'utf8');
    assert.match(text, new RegExp(`^# CR-0${14 + i} `));
    for (const s of ['Aturan', 'Alasan', 'Severity', 'Cara Cek', 'Contoh']) assert.match(text, new RegExp(`^## ${s}$`, 'm'));
    assert.ok(text.includes('❌') && text.includes('✅'));
  });
});

test('skeleton files only point, and precedence and ADR-0002 live in precedence.md alone', () => {
  assert.deepEqual(tree('skeleton'), ['go-bono.md', 'laravel.md', 'node-bono.md']);
  const others = [...tree('skeleton').map((f) => join('skeleton', f)), ...tree('framework').map((f) => join('framework', f))];
  for (const f of others) {
    const text = readFileSync(join(dir, f), 'utf8');
    assert.doesNotMatch(text, /ADR-0002|dependensi CA inti/, f);
    if (f.startsWith('skeleton'))
      for (const p of ['CLAUDE.md', 'docs/governance/', '.claude/agents/sagara-code-reviewer.md', '../precedence.md']) assert.ok(text.includes(p), `${f} ${p}`);
  }
  const prec = readFileSync(join(dir, 'precedence.md'), 'utf8');
  assert.match(prec, /CR-001\) > aturan Skeleton .* > aturan framework/);
  assert.match(prec, /ADR-0002/);
});
