#!/usr/bin/env node
// Usage: node gate.mjs changes [--layers '<json>'] <changed-file>...
//        node gate.mjs coverage [--layers '<json>'] [--pass 70] [--warn 50] <report> <changed-file>...
// Layer map: {"<layer>": ["<path prefix>", ...]}. Default is the CR-013 layout for Node, Laravel and Go.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const defaultLayers = {
  domain: ['src/domain/', 'app/Domain/', 'internal/domain/'],
  application: ['src/application/', 'app/Application/', 'internal/application/'],
  infrastructure: ['src/infrastructure/', 'app/Infrastructure/', 'internal/infrastructure/'],
  presentation: ['src/presentation/', 'app/Http/', 'routes/', 'internal/presentation/'],
};

const isTest = (f) => /(^|\/)(tests?|__tests__)\/|\.(test|spec)\.[^/]+$|_test\.go$|Test\.php$/.test(f);
// shortcut: stem match is by name only, upgrade to import tracing if false passes appear.
const stem = (f) =>
  basename(f).replace(/\.[^.]+$/, '').replace(/[._-]?(test|spec)$/i, '').replace(/[^a-z0-9]/gi, '').toLowerCase();

export function changes(files, layers = defaultLayers) {
  const layerOf = (f) =>
    isTest(f) ? 'test' : Object.keys(layers).find((l) => layers[l].some((p) => f.startsWith(p))) ?? 'config';
  const out = files.map((file) => ({ file, layer: layerOf(file) }));
  const tested = new Set(out.filter((o) => o.layer === 'test').map((o) => stem(o.file)));
  const core = out.filter((o) => o.layer === 'domain' || o.layer === 'application');
  const untested = core.filter((o) => !tested.has(stem(o.file))).map((o) => o.file);
  const sources = out.filter((o) => o.layer !== 'test');
  if (untested.length)
    return { files: out, verdict: 'FAIL', findings: untested.map((f) => `${f}: domain/application change has no test`) };
  if (sources.length && !tested.size)
    return { files: out, verdict: 'WARN', findings: ['no test in a change that touches only presentation, infrastructure or config'] };
  return { files: out, verdict: 'PASS', findings: [] };
}

// Returns {path: [covered, total]} from lcov, clover or Go coverprofile text.
export function parseCoverage(text) {
  const out = {};
  const add = (f, hit, n = 1) => {
    const e = (out[f] ??= [0, 0]);
    e[1] += n;
    if (hit) e[0] += n;
  };
  if (text.startsWith('mode:')) {
    for (const m of text.matchAll(/^(.+):\d+\.\d+,\d+\.\d+ (\d+) (\d+)$/gm)) add(m[1], +m[3] > 0, +m[2]);
  } else if (text.includes('<coverage')) {
    for (const f of text.matchAll(/<file\b[^>]*\bname="([^"]+)"[^>]*>([\s\S]*?)<\/file>/g))
      for (const l of f[2].matchAll(/<line\b[^>]*>/g))
        if (/type="stmt"/.test(l[0])) add(f[1], +/count="(\d+)"/.exec(l[0])?.[1] > 0);
  } else {
    let file;
    for (const line of text.split('\n')) {
      if (line.startsWith('SF:')) file = line.slice(3);
      else if (line.startsWith('DA:')) add(file, +line.slice(3).split(',')[1] > 0);
    }
  }
  return out;
}

export function coverage(report, files, layers = defaultLayers, { pass = 70, warn = 50 } = {}) {
  const core = changes(files, layers).files.filter((o) => o.layer === 'domain' || o.layer === 'application');
  const data = parseCoverage(report);
  // shortcut: report paths match by suffix, upgrade if two files share a path tail.
  const match = (f) => Object.keys(data).filter((k) => k.endsWith(f) || f.endsWith(k));
  const [hit, total] = core.reduce(
    (acc, o) => match(o.file).reduce((a, k) => [a[0] + data[k][0], a[1] + data[k][1]], acc),
    [0, 0],
  );
  if (!core.length) return { percentage: null, verdict: 'PASS', findings: [] };
  if (!total) return { percentage: null, verdict: 'FAIL', findings: ['no coverage data for the changed domain/application files'] };
  const pct = (hit / total) * 100;
  const verdict = pct >= pass ? 'PASS' : pct >= warn ? 'WARN' : 'FAIL';
  return { percentage: Math.round(pct * 100) / 100, verdict, findings: verdict === 'PASS' ? [] : [`line coverage ${pct.toFixed(2)}% of changed domain/application files`] };
}

if (process.argv[1] === import.meta.filename) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd !== 'changes' && cmd !== 'coverage') {
    console.error("Usage: node gate.mjs changes|coverage [--layers '<json>'] [--pass N] [--warn N] [<report>] <changed-file>...");
    process.exit(2);
  }
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args.splice(i, 2)[1] : undefined;
  };
  const layersJson = opt('--layers');
  const layers = layersJson ? JSON.parse(layersJson) : undefined;
  const pass = opt('--pass');
  const warn = opt('--warn');
  for (const [name, v] of [['--pass', pass], ['--warn', warn]])
    if (v !== undefined && !Number.isFinite(+v)) {
      console.error(`${name} must be a number, got "${v}"`);
      process.exit(2);
    }
  if (cmd === 'changes') console.log(JSON.stringify(changes(args, layers)));
  else
    console.log(
      JSON.stringify(
        coverage(readFileSync(args[0], 'utf8'), args.slice(1), layers, { pass: pass ? +pass : 70, warn: warn ? +warn : 50 }),
      ),
    );
}
