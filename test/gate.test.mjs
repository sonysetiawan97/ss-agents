import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const gate = join(import.meta.dirname, '..', 'shared', 'templates', 'scripts', 'gate.mjs');
const changes = (...files) => JSON.parse(spawnSync('node', [gate, 'changes', ...files], { encoding: 'utf8' }).stdout);

test('domain or application change with no test is FAIL', () => {
  for (const f of ['src/domain/order/order.ts', 'app/Application/Order/PlaceOrder.php']) {
    const r = changes(f);
    assert.equal(r.verdict, 'FAIL');
    assert.equal(r.files[0].layer, f.includes('omain') ? 'domain' : 'application');
  }
});

test('presentation- or config-only change with no test is WARN', () => {
  assert.equal(changes('src/presentation/order/routes.ts').verdict, 'WARN');
  assert.equal(changes('package.json').verdict, 'WARN');
});

test('domain files with their tests are PASS, across runtimes', () => {
  assert.equal(changes('src/domain/order/order.ts', 'test/domain/order/order.test.ts').verdict, 'PASS');
  assert.equal(changes('internal/domain/order/place_order.go', 'internal/domain/order/place_order_test.go').verdict, 'PASS');
  assert.equal(changes('app/Domain/Order/PlaceOrder.php', 'tests/Unit/PlaceOrderTest.php').verdict, 'PASS');
});

test('a test for another file does not cover a domain file', () => {
  assert.equal(changes('src/domain/order/order.ts', 'test/domain/payment.test.ts').verdict, 'FAIL');
});

test('--layers replaces the default layout', () => {
  const r = JSON.parse(
    spawnSync('node', [gate, 'changes', '--layers', '{"domain":["lib/core/"]}', 'lib/core/order.js'], { encoding: 'utf8' }).stdout,
  );
  assert.equal(r.verdict, 'FAIL');
});

// Build a report with `covered` of 100 lines covered for src/domain/a.ts-like file `name`.
const reports = {
  lcov: (name, c, extra = '') =>
    `SF:/abs/${name}\n${Array.from({ length: 100 }, (_, i) => `DA:${i + 1},${i < c ? 1 : 0}`).join('\n')}\nend_of_record\n${extra}`,
  clover: (name, c, extra = '') =>
    `<coverage><project><file name="/abs/${name}">${Array.from({ length: 100 }, (_, i) => `<line num="${i + 1}" type="stmt" count="${i < c ? 1 : 0}"/>`).join('')}</file>${extra}</project></coverage>`,
  go: (name, c, extra = '') =>
    `mode: set\nmod/${name}:1.1,2.2 ${c} 1\nmod/${name}:3.1,4.2 ${100 - c} 0\n${extra}`,
};
const files = { lcov: 'src/domain/a.ts', clover: 'app/Domain/A.php', go: 'internal/domain/a.go' };
const cov = (fmt, covered, extra, changed = [files[fmt]]) => {
  const f = join(mkdtempSync(join(tmpdir(), 'cov-')), 'report');
  writeFileSync(f, reports[fmt](files[fmt], covered, extra));
  return JSON.parse(spawnSync('node', [gate, 'coverage', f, ...changed], { encoding: 'utf8' }).stdout);
};

const boundaries = [[70, 'PASS'], [69, 'WARN'], [50, 'WARN'], [49, 'FAIL']];
for (const fmt of Object.keys(reports))
  for (const [c, v] of boundaries) {
    test(`${fmt} coverage ${c}% gives verdict ${v}`, () => assert.equal(cov(fmt, c).verdict, v));
    test(`${fmt} coverage ${c}% reports percentage ${c}`, () => assert.equal(cov(fmt, c).percentage, c));
  }

test('a non-numeric --pass or --warn is refused', () => {
  const f = join(mkdtempSync(join(tmpdir(), 'cov-')), 'report');
  writeFileSync(f, reports.lcov(files.lcov, 70));
  for (const flag of ['--pass', '--warn']) {
    const r = spawnSync('node', [gate, 'coverage', flag, 'abc', f, files.lcov], { encoding: 'utf8' });
    assert.equal(r.status, 2, flag);
    assert.match(r.stderr, new RegExp(`${flag} must be a number`));
  }
});

test('files outside domain and application do not change the percentage', () => {
  const other = { lcov: 'SF:/abs/src/presentation/r.ts\nDA:1,0\nDA:2,0\nend_of_record\n', clover: '<file name="/abs/routes/r.php"><line num="1" type="stmt" count="0"/></file>', go: 'mod/internal/presentation/r.go:1.1,2.2 50 0\n' };
  for (const fmt of Object.keys(reports)) {
    const r = cov(fmt, 70, other[fmt], [files[fmt], { lcov: 'src/presentation/r.ts', clover: 'routes/r.php', go: 'internal/presentation/r.go' }[fmt]]);
    assert.equal(r.percentage, 70, fmt);
    assert.equal(r.verdict, 'PASS', fmt);
  }
});
