import { readFileSync, writeFileSync } from 'node:fs';
const lib = readFileSync('dist/index.js', 'utf8').replace(/^export /gm, '');
const frame = readFileSync('tool/frame.html', 'utf8');
const source = readFileSync('example/main.ts', 'utf8');
const raw = source.replace(
  /\/\/ settings[\s\S]*?\/\/ end settings/,
  '/*params*/',
);
const body = source
  .split('// end settings')[1]
  .split('console.log(')[0]
  .replaceAll(' as const', '')
  // デモの言語に合わせて区間名と読み上げ用の文言を切り替えます。
  .replace('renderTimeline(root, visits, view)', `renderTimeline(root, visits, japanese
    ? { ...view, labels: timelineLabels }
    : view)`);
const content = frame
  .replace('@@library', () => lib)
  .replace('@@raw', () => JSON.stringify(raw))
  .replace('@@body', () => body);
writeFileSync('docs/index.html', content.split('\n').map(line => line.trimEnd()).join('\n'));
