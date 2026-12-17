#!/usr/bin/env node
// Usage: node install.mjs <project-root>. Copies ./templates into the Project, writing only paths that do not exist.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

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
    const target = join(destination[top] ?? top, ...rest);
    if (existsSync(join(root, target))) {
      skipped.push(target);
      continue;
    }
    mkdirSync(dirname(join(root, target)), { recursive: true });
    copyFileSync(file, join(root, target));
    wrote.push(target);
  }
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
addPetaFolderRows(wrote);

console.log(`Ditulis: ${wrote.join(', ') || '-'}\nDilewati (sudah ada): ${skipped.join(', ') || '-'}`);

function fail(msg) {
  console.error(msg);
  process.exit(1);
}
