#!/usr/bin/env node
// Usage: node gate.mjs changes [--layers '<json>'] <changed-file>...
// Layer map: {"<layer>": ["<path prefix>", ...]}. Default is the CR-013 layout for Node, Laravel and Go.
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

if (process.argv[1] === import.meta.filename) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd !== 'changes') {
    console.error("Usage: node gate.mjs changes [--layers '<json>'] <changed-file>...");
    process.exit(2);
  }
  const i = args.indexOf('--layers');
  const layers = i >= 0 ? JSON.parse(args.splice(i, 2)[1]) : undefined;
  console.log(JSON.stringify(changes(args, layers)));
}
