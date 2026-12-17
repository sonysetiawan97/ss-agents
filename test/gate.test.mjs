import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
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
