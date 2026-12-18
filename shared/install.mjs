#!/usr/bin/env node
// Usage: node install.mjs <app-root>, run from the App folder apps/<app>/ of a Project. Copies ./templates into that App,
// writing only paths that do not exist. The Project root two levels up is only checked, never written.
import { existsSync, lstatSync, realpathSync, mkdirSync, readFileSync, readdirSync, statSync, copyFileSync, appendFileSync, symlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, relative, resolve } from 'node:path';

const templates = join(import.meta.dirname, 'templates');
// Template folders whose App path differs from their template path.
const destination = { agents: '.claude/agents' };

if (!process.argv[2]) fail('Usage: node install.mjs <app-root>');
const appDir = resolve(process.argv[2]);
if (basename(dirname(appDir)) !== 'apps') fail('Bukan folder App: jalankan dari apps/<app>/ di dalam Project.');
const root = dirname(dirname(appDir));

if (!existsSync(join(root, 'docs/project.md'))) fail('docs/project.md tidak ada: jalankan project-setup dulu.');
if (!existsSync(join(root, 'docs/tasks'))) fail('docs/tasks/ tidak ada: jalankan project-task dulu.');

// Optional requires.json maps an Installer name to an App path it must have installed; stops before any write.
const requiresFile = join(import.meta.dirname, 'requires.json');
if (existsSync(requiresFile)) {
  const missing = Object.entries(JSON.parse(readFileSync(requiresFile, 'utf8'))).filter(([, p]) => !existsSync(join(appDir, p)));
  if (missing.length) fail(`Jalankan dulu: ${missing.map(([n]) => n).join(', ')}.`);
}

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function copyTemplates(wrote, skipped, owned) {
  for (const file of walk(templates)) {
    const [top, ...rest] = relative(templates, file).split('/');
    const target = join(destination[top] ?? top, ...rest);
    owned.push(target);
    if (existsSync(join(appDir, target))) {
      skipped.push(target);
      continue;
    }
    mkdirSync(dirname(join(appDir, target)), { recursive: true });
    copyFileSync(file, join(appDir, target));
    wrote.push(target);
  }
}

// Each skill is reached from the App's .claude/skills and .agents/skills by symlink.
function linkSkills(wrote, skipped, owned) {
  if (!existsSync(join(templates, 'skills'))) return;
  for (const name of readdirSync(join(templates, 'skills')))
    for (const dir of ['.claude/skills', '.agents/skills']) {
      const link = join(dir, name);
      owned.push(link);
      if (lstatExists(join(appDir, link))) {
        skipped.push(link);
        continue;
      }
      mkdirSync(join(appDir, dir), { recursive: true });
      symlinkSync(`../../skills/${name}`, join(appDir, link));
      wrote.push(link);
    }
}

function lstatExists(p) {
  try {
    lstatSync(p);
    return true;
  } catch {
    return false;
  }
}

// Installed paths go into the App repo's .git/info/exclude, not .gitignore, so its git status stays clean
// for the Dev Loop preflight.
function excludeFromGit(paths, wrote) {
  const dir = realpathSync(appDir);
  const r = spawnSync('git', ['-C', dir, 'rev-parse', '--show-toplevel', '--git-path', 'info/exclude'], { encoding: 'utf8' });
  const [top, path] = r.stdout.trim().split('\n');
  if (r.status !== 0 || realpathSync(top) !== dir) {
    console.log('App bukan repo git sendiri: file terpasang tidak dikecualikan dari git.');
    return;
  }
  const file = resolve(dir, path);
  const have = existsSync(file) ? readFileSync(file, 'utf8').split('\n') : [];
  const missing = paths.map((p) => `/${p}`).filter((l) => !have.includes(l));
  if (!missing.length) return;
  mkdirSync(dirname(file), { recursive: true });
  const sep = have.length && have.at(-1) !== '' ? '\n' : '';
  appendFileSync(file, sep + missing.join('\n') + '\n');
  wrote.push(relative(dir, file));
}

const wrote = [];
const skipped = [];
const owned = [];
copyTemplates(wrote, skipped, owned);
linkSkills(wrote, skipped, owned);
excludeFromGit(owned, wrote);

console.log(`Ditulis: ${wrote.join(', ') || '-'}\nDilewati (sudah ada): ${skipped.join(', ') || '-'}`);

function fail(msg) {
  console.error(msg);
  process.exit(1);
}
