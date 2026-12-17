import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const installer = join(import.meta.dirname, '..', 'skills', 'add-be-dev-agent', 'install.mjs');
const fixture = join(import.meta.dirname, 'fixture-project');

const project = () => {
  const dir = mkdtempSync(join(tmpdir(), 'ss-agents-'));
  cpSync(fixture, dir, { recursive: true });
  return dir;
};
const run = (dir) => spawnSync('node', [installer, dir], { encoding: 'utf8' });
const snapshot = (dir, rel = '') =>
  Object.fromEntries(
    readdirSync(join(dir, rel)).flatMap((n) => {
      const p = join(rel, n);
      return statSync(join(dir, p)).isDirectory() ? Object.entries(snapshot(dir, p)) : [[p, readFileSync(join(dir, p), 'utf8')]];
    }),
  );

test('writes agent, skill, agent-config and AGENTS.md rows; second run changes nothing', () => {
  const dir = project();
  assert.equal(run(dir).status, 0);
  const agent = readFileSync(join(dir, '.claude/agents/be-dev-agent.md'), 'utf8');
  assert.match(agent, /^model: sonnet$/m);
  for (const s of ['sync-task', 'implement-task']) assert.ok(existsSync(join(dir, `skills/${s}/SKILL.md`)));
  assert.equal(readFileSync(join(dir, 'agent-config.yml'), 'utf8').trim().split('\n').every((l) => l.startsWith('#')), true);
  const agents = readFileSync(join(dir, 'AGENTS.md'), 'utf8');
  for (const p of ['docs/code-rules/', 'agent-config.yml', '.claude/agents/'])
    assert.equal(agents.split(`| \`${p}\` |`).length, 2, p);
  const before = snapshot(dir);
  assert.equal(run(dir).status, 0);
  assert.deepEqual(snapshot(dir), before);
});

test('an edited installed file survives a re-run', () => {
  const dir = project();
  run(dir);
  const f = join(dir, 'skills/sync-task/SKILL.md');
  writeFileSync(f, 'edited by team\n');
  run(dir);
  assert.equal(readFileSync(f, 'utf8'), 'edited by team\n');
});

for (const [missing, skill] of [['docs/project.md', 'project-setup'], ['docs/tasks', 'project-task']]) {
  test(`refuses a folder without ${missing}, naming ${skill}, writing nothing`, () => {
    const dir = project();
    spawnSync('rm', ['-rf', join(dir, missing)]);
    const before = snapshot(dir);
    const r = run(dir);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, new RegExp(skill));
    assert.deepEqual(snapshot(dir), before);
  });
}

test('add-be-dev-agent SKILL.md disables model invocation', () => {
  const skill = readFileSync(join(import.meta.dirname, '..', 'skills', 'add-be-dev-agent', 'SKILL.md'), 'utf8');
  assert.match(skill, /^disable-model-invocation: true$/m);
});

test('installs the 13 Code Rules, precedence, 3 Skeleton and 3 framework files; an edited rule survives a re-run', () => {
  const dir = project();
  run(dir);
  const rules = join(dir, 'docs/code-rules');
  assert.equal(readdirSync(rules).filter((f) => f.startsWith('cr-')).length, 13);
  assert.equal(readdirSync(join(rules, 'skeleton')).length, 3);
  assert.equal(readdirSync(join(rules, 'framework')).length, 3);
  assert.ok(existsSync(join(rules, 'precedence.md')));
  const before = snapshot(dir);
  run(dir);
  assert.deepEqual(snapshot(dir), before);
  const f = join(rules, 'cr-001-dependency-direction.md');
  writeFileSync(f, 'edited by team\n');
  run(dir);
  assert.equal(readFileSync(f, 'utf8'), 'edited by team\n');
});

test('add-code-review-agent installs test-gate-agent, code-review-agent, unit-test-gate, code-review-task, coverage-gate and gate.mjs; second run changes nothing', () => {
  const dir = project();
  const r = (d) => spawnSync('node', [join(import.meta.dirname, '..', 'skills', 'add-code-review-agent', 'install.mjs'), d], { encoding: 'utf8' });
  assert.equal(r(dir).status, 0);
  assert.match(readFileSync(join(dir, '.claude/agents/test-gate-agent.md'), 'utf8'), /^model: haiku$/m);
  assert.match(readFileSync(join(dir, '.claude/agents/code-review-agent.md'), 'utf8'), /^model: opus$/m);
  for (const f of ['skills/unit-test-gate/SKILL.md', 'skills/coverage-gate/SKILL.md', 'skills/code-review-task/SKILL.md', 'scripts/gate.mjs']) assert.ok(existsSync(join(dir, f)), f);
  const before = snapshot(dir);
  assert.equal(r(dir).status, 0);
  assert.deepEqual(snapshot(dir), before);
});
