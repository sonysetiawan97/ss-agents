import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, statSync, writeFileSync } from 'node:fs';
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
const run = (dir) => spawnSync('node', [installer, join(dir, 'apps/api')], { encoding: 'utf8' });
const snapshot = (dir, rel = '') =>
  Object.fromEntries(
    readdirSync(join(dir, rel)).flatMap((n) => {
      const p = join(rel, n);
      return statSync(join(dir, p)).isDirectory() ? Object.entries(snapshot(dir, p)) : [[p, readFileSync(join(dir, p), 'utf8')]];
    }),
  );

const installed = () => {
  const dir = project();
  assert.equal(run(dir).status, 0);
  return dir;
};

test('writes the be-dev-agent definition with model sonnet', () => {
  const agent = readFileSync(join(installed(), 'apps/api/.claude/agents/be-dev-agent.md'), 'utf8');
  assert.match(agent, /^model: sonnet$/m);
});

test('writes the sync-task and implement-task skills into the App it runs in, linked from .claude/skills and .agents/skills, not the Project root', () => {
  const dir = installed();
  for (const s of ['sync-task', 'implement-task']) {
    assert.ok(existsSync(join(dir, `apps/api/skills/${s}/SKILL.md`)), s);
    for (const d of ['.claude/skills', '.agents/skills']) {
      assert.equal(readlinkSync(join(dir, `apps/api/${d}/${s}`)), `../../skills/${s}`);
      assert.ok(existsSync(join(dir, `apps/api/${d}/${s}/SKILL.md`)));
    }
  }
  assert.equal(existsSync(join(dir, 'skills')), false);
});

test('keeps every installed path out of an App repo through .git/info/exclude, leaving its status clean', () => {
  const dir = project();
  const app = join(dir, 'apps/api');
  const git = (...a) => spawnSync('git', ['-C', app, ...a], { encoding: 'utf8' });
  git('init', '-q');
  git('add', '.');
  git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'init');
  assert.equal(run(dir).status, 0);
  assert.equal(git('status', '--short').stdout, '');
  const exclude = readFileSync(join(app, '.git/info/exclude'), 'utf8');
  for (const l of ['/skills/sync-task/SKILL.md', '/.claude/skills/sync-task', '/.agents/skills/implement-task', '/.claude/agents/be-dev-agent.md', '/docs/code-rules/cr-001-dependency-direction.md', '/agent-config.yml', '/scripts/gate.mjs']) assert.ok(exclude.split('\n').includes(l), l);
  assert.equal(run(dir).status, 0);
  assert.equal(readFileSync(join(app, '.git/info/exclude'), 'utf8'), exclude);
});

test('installs skills only into the App it runs in, leaving another App untouched', () => {
  const dir = project();
  mkdirSync(join(dir, 'apps/web'));
  assert.equal(run(dir).status, 0);
  assert.deepEqual(readdirSync(join(dir, 'apps/web')), []);
});

test('refuses a folder that is not apps/<app>/ of a Project, writing nothing', () => {
  const dir = project();
  const before = snapshot(dir);
  const r = spawnSync('node', [installer, dir], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /apps\/<app>/);
  assert.deepEqual(snapshot(dir), before);
});

test('writes an agent-config.yml with comments only', () => {
  const lines = readFileSync(join(installed(), 'apps/api/agent-config.yml'), 'utf8').trim().split('\n');
  assert.equal(lines.every((l) => l.startsWith('#')), true);
});

test('writes nothing outside the App: the Project root is left as it was', () => {
  const dir = project();
  const outside = () => Object.fromEntries(Object.entries(snapshot(dir)).filter(([p]) => !p.startsWith('apps/')));
  const before = outside();
  for (const name of ['add-be-dev-agent', 'add-code-review-agent', 'add-dev-loop'])
    assert.equal(spawnSync('node', [join(import.meta.dirname, '..', 'skills', name, 'install.mjs'), join(dir, 'apps/api')]).status, 0, name);
  assert.deepEqual(outside(), before);
});

test('a second run changes nothing', () => {
  const dir = installed();
  const before = snapshot(dir);
  assert.equal(run(dir).status, 0);
  assert.deepEqual(snapshot(dir), before);
});

test('an edited installed file survives a re-run', () => {
  const dir = project();
  run(dir);
  const f = join(dir, 'apps/api/skills/sync-task/SKILL.md');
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
  const rules = join(dir, 'apps/api/docs/code-rules');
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
  const r = (d) => spawnSync('node', [join(import.meta.dirname, '..', 'skills', 'add-code-review-agent', 'install.mjs'), join(d, 'apps/api')], { encoding: 'utf8' });
  assert.equal(r(dir).status, 0);
  assert.match(readFileSync(join(dir, 'apps/api/.claude/agents/test-gate-agent.md'), 'utf8'), /^model: haiku$/m);
  assert.match(readFileSync(join(dir, 'apps/api/.claude/agents/code-review-agent.md'), 'utf8'), /^model: opus$/m);
  for (const f of ['apps/api/skills/unit-test-gate/SKILL.md', 'apps/api/skills/coverage-gate/SKILL.md', 'apps/api/skills/code-review-task/SKILL.md', 'apps/api/scripts/gate.mjs']) assert.ok(existsSync(join(dir, f)), f);
  const before = snapshot(dir);
  assert.equal(r(dir).status, 0);
  assert.deepEqual(snapshot(dir), before);
});

test('add-dev-loop stops naming each missing Installer, then installs idempotently', () => {
  const dir = project();
  const skills = join(import.meta.dirname, '..', 'skills');
  const r = (name) => spawnSync('node', [join(skills, name, 'install.mjs'), join(dir, 'apps/api')], { encoding: 'utf8' });
  const before = snapshot(dir);
  let res = r('add-dev-loop');
  assert.notEqual(res.status, 0);
  assert.match(res.stderr, /add-be-dev-agent/);
  assert.match(res.stderr, /add-code-review-agent/);
  assert.deepEqual(snapshot(dir), before);
  r('add-be-dev-agent');
  res = r('add-dev-loop');
  assert.notEqual(res.status, 0);
  assert.match(res.stderr, /add-code-review-agent/);
  assert.doesNotMatch(res.stderr, /add-be-dev-agent/);
  r('add-code-review-agent');
  assert.equal(r('add-dev-loop').status, 0);
  assert.match(readFileSync(join(dir, 'apps/api/.claude/agents/commit-agent.md'), 'utf8'), /^model: haiku$/m);
  for (const s of ['dev-commit', 'dev-loop']) assert.match(readFileSync(join(dir, `apps/api/skills/${s}/SKILL.md`), 'utf8'), /^disable-model-invocation: true$/m);
  const after = snapshot(dir);
  assert.equal(r('add-dev-loop').status, 0);
  assert.deepEqual(snapshot(dir), after);
});
