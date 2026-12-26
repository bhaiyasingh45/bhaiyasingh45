import fs from 'node:fs';
import path from 'node:path';
import Module from 'node:module';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Exercise the actual route handlers without a live email account, database,
// Next server, or secrets files. Only service transports and cookie context
// are replaced. The production TypeScript compiler still checks these files.
export function harness() {
  const cache = new Map();
  const jar = new Map();
  const sent = [];
  const transport = { error: null };
  function load(filename) {
    filename = path.resolve(filename);
    if (cache.has(filename)) return cache.get(filename).exports;
    const mod = { exports: {} };
    cache.set(filename, mod);
    const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText;
    const localRequire = (name) => {
      if (name === 'next/headers') return { cookies: async () => ({ get: (key) => jar.get(key), set: (key, value, options) => jar.set(key, { value, options }) }) };
      if (name === 'resend') return { Resend: class { emails = { send: async (body) => { sent.push(body); return transport; } }; } };
      if (name.endsWith('.json')) return JSON.parse(fs.readFileSync(path.resolve(path.dirname(filename), name), 'utf8'));
      if (name.startsWith('.')) return load(path.resolve(path.dirname(filename), `${name}.ts`));
      return Module.createRequire(filename)(name);
    };
    vm.runInThisContext(Module.wrap(code), { filename })(mod.exports, localRequire, mod, filename, path.dirname(filename));
    return mod.exports;
  }
  return { load: (name) => load(path.join(__dirname, '..', 'app', name)), jar, sent, transport };
}
