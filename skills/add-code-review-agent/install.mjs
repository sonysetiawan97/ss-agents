#!/usr/bin/env node
// Usage: node install.mjs <project-root>. Copies ./templates into the Project, writing only paths that do not exist.
// templates/skills/ goes into every App under apps/ instead, git-excluded there; the rest goes to the Project root.
import { existsSync, lstatSync, realpathSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, copyFileSync, appendFileSync, symlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, relative, resolve } from 'node:path';

const templates = join(import.meta.dirname, 'templates');
// Template folders whose Project path differs from their template path.
const destination = { agents: '.claude/agents' };

const rows = [
  ['docs/code-rules/', 'Code Rule bersama agent dev dan agent review, satu file per aturan', 'skill `add-*-agent`'],
  ['agent-config.yml', 'perintah test dan coverage, ambang, batas Fix Round per app', '`dev-loop`'],
  ['.claude/agents/', 'definisi Agent', 'skill `add-*-agent`'],
];

const root = process.argv[2];
if (!root) fail('Usage: node install.mjs <project-root>');

if (!existsSync(join(root, 'docs/project.md'))) fail('docs/project.md tidak ada: jalankan project-setup dulu.');
if (!existsSync(join(root, 'docs/tasks'))) fail('docs/tasks/ tidak ada: jalankan project-task dulu.');

const apps = existsSync(join(root, 'apps'))
  ? readdirSync(join(root, 'apps')).filter((n) => statSync(join(root, 'apps', n)).isDirectory()).map((n) => `apps/${n}`)
  : [];
if (!apps.length) fail('apps/ tidak berisi App: clone repo App ke apps/<app>/ dulu.');

// Optional requires.json maps an Installer name to a path it must have installed; stops before any write.
const requiresFile = join(import.meta.dirname, 'requires.json');
if (existsSync(requiresFile)) {
  const missing = Object.entries(JSON.parse(readFileSync(requiresFile, 'utf8'))).filter(([, p]) => !existsSync(join(root, p)));
  if (missing.length) fail(`Jalankan dulu: ${missing.map(([n]) => n).join(', ')}.`);
}

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function copyTemplates(wrote, skipped) {
  for (const file of walk(templates)) {
    const rel = relative(templates, file);
    const [top, ...rest] = rel.split('/');
    const targets = top === 'skills' ? apps.map((app) => join(app, rel)) : [join(destination[top] ?? top, ...rest)];
    for (const target of targets) {
      if (existsSync(join(root, target))) {
        skipped.push(target);
        continue;
      }
      mkdirSync(dirname(join(root, target)), { recursive: true });
      copyFileSync(file, join(root, target));
      wrote.push(target);
    }
  }
}

// Each skill is reached from the App's .claude/skills and .agents/skills by symlink, and kept out of the App repo
// through .git/info/exclude, so the App's git status stays clean for the Dev Loop preflight.
function linkAppSkills(wrote, skipped) {
  if (!existsSync(join(templates, 'skills'))) return;
  const skills = readdirSync(join(templates, 'skills'));
  for (const app of apps) {
    const ignore = [];
    for (const name of skills) {
      ignore.push(`/skills/${name}/`);
      for (const dir of ['.claude/skills', '.agents/skills']) {
        const link = join(app, dir, name);
        ignore.push(`/${dir}/${name}`);
        if (lstatExists(join(root, link))) {
          skipped.push(link);
          continue;
        }
        mkdirSync(join(root, app, dir), { recursive: true });
        symlinkSync(`../../skills/${name}`, join(root, link));
        wrote.push(link);
      }
    }
    excludeFromGit(app, ignore, wrote);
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

function excludeFromGit(app, lines, wrote) {
  const dir = realpathSync(join(root, app));
  const r = spawnSync('git', ['-C', dir, 'rev-parse', '--show-toplevel', '--git-path', 'info/exclude'], { encoding: 'utf8' });
  const [top, path] = r.stdout.trim().split('\n');
  if (r.status !== 0 || realpathSync(top) !== dir) {
    console.log(`${app} bukan repo git sendiri: skill tidak dikecualikan dari git.`);
    return;
  }
  const file = resolve(dir, path);
  const have = existsSync(file) ? readFileSync(file, 'utf8').split('\n') : [];
  const missing = lines.filter((l) => !have.includes(l));
  if (!missing.length) return;
  mkdirSync(dirname(file), { recursive: true });
  const sep = have.length && have.at(-1) !== '' ? '\n' : '';
  appendFileSync(file, sep + missing.join('\n') + '\n');
  wrote.push(join(app, relative(dir, file)));
}

function addPetaFolderRows(wrote) {
  const agentsMd = join(root, 'AGENTS.md');
  if (!existsSync(agentsMd)) return;
  const lines = readFileSync(agentsMd, 'utf8').split('\n');
  const head = lines.findIndex((l) => l.trim() === '## Peta Folder');
  if (head < 0) {
    console.log('AGENTS.md tanpa tabel Peta Folder: baris tidak ditambahkan.');
    return;
  }
  let end = head + 1;
  while (end < lines.length && !lines[end].startsWith('|')) end++;
  while (end < lines.length && lines[end].startsWith('|')) end++;
  const missing = rows.filter(([p]) => !lines.some((l) => l.startsWith(`| \`${p}\` |`)));
  if (!missing.length) return;
  lines.splice(end, 0, ...missing.map(([p, isi, by]) => `| \`${p}\` | ${isi} | ${by} |`));
  writeFileSync(agentsMd, lines.join('\n'));
  wrote.push('AGENTS.md');
}

const wrote = [];
const skipped = [];
copyTemplates(wrote, skipped);
linkAppSkills(wrote, skipped);
addPetaFolderRows(wrote);

console.log(`Ditulis: ${wrote.join(', ') || '-'}\nDilewati (sudah ada): ${skipped.join(', ') || '-'}`);

function fail(msg) {
  console.error(msg);
  process.exit(1);
}
