import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

// Test the declarations consumers actually receive. A stripped comment would otherwise go unnoticed.
const declarations = readFileSync('dist/index.d.ts', 'utf8');
const api = Array.from(declarations.matchAll(/export declare function (\w+)/g), m => m[1]);
const examples = Array.from(declarations.matchAll(/@example\n([\s\S]*?)\*\//g),
  match => match[1].replace(/^ *\* ?/gm, '').trim());
if (!api.length || examples.length !== api.length) {
  throw new Error('Include one @example per exported function');
}
const { name } = JSON.parse(readFileSync('package.json', 'utf8'));
mkdirSync('.sample', { recursive: true });
writeFileSync('.sample/docs.ts', 'import { ' + api.join(', ') + ' } from "' + name + '"\n' +
  examples.map(code => '{\n' + code + '\n}').join('\n'));
