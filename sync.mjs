// Copies every file under shared/ into every folder under skills/. Skips node_modules.
import { cpSync, existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = import.meta.dirname;
export const sharedDir = join(root, 'shared');
export const skillsDir = join(root, 'skills');

export function sharedFiles(dir = sharedDir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules') return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? sharedFiles(p) : [relative(sharedDir, p)];
  });
}

export function skillNames() {
  return readdirSync(skillsDir).filter((n) => statSync(join(skillsDir, n)).isDirectory());
}

export function sync() {
  for (const skill of skillNames())
    for (const f of sharedFiles())
      cpSync(join(sharedDir, f), join(skillsDir, skill, f), { recursive: true });
}

export function drift() {
  const out = [];
  for (const skill of skillNames())
    for (const f of sharedFiles()) {
      const copy = join(skillsDir, skill, f);
      if (!existsSync(copy) || !readFileSync(copy).equals(readFileSync(join(sharedDir, f))))
        out.push(`${skill}/${f}`);
    }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) sync();
