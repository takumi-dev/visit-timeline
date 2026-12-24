# Visit Timeline

Render accessible visit timelines with gaps, open visits and suspected missing exits in any DOM app.

[Interactive demo](https://takumi-dev.github.io/visit-timeline/) · [Examples](example/) · [API](src/index.ts) · [日本語](README.ja.md) · [MIT](LICENSE)

入退場と中抜け、未退場、記録漏れをタイムラインで表示します。

## Where did the afternoon go?

Move the clock and lunch sliders. Closed stays show measured spans. The striped bar marks a missing exit and should be treated as unresolved.

**Expected result** — 2 rows, one break and one missing exit.

## Install

Use an ESM project with Git and Node.js 22+. The Git install runs the TypeScript build. There are no runtime dependencies.

```sh
npm install github:takumi-dev/visit-timeline#v0.1.0
```

To try it without installing anything, open [docs/index.html](docs/index.html) locally in a browser.

## Quick start

```ts
import { layoutVisits, renderTimeline } from 'visit-timeline';

const lunchMinutes = 45;
const currentHour = 17;
const entryHour = 12;
const hour = 3600000;
const visits = [
  { person: 'Mira', start: 8 * hour, end: 12 * hour },
  { person: 'Mira', start: 12 * hour + lunchMinutes * 60000, end: null },
  {
    person: 'Noa',
    start: entryHour * hour,
    end: null,
    status: 'missing-exit' as const,
  },
];
const view = { start: 8 * hour, end: 18 * hour, asOf: currentHour * hour };
const result = layoutVisits(visits, view);
if (typeof document !== 'undefined') {
  const root = document.getElementById('timeline');
  if (root) renderTimeline(root, visits, view);
}
console.log(result);
```

## Localize the labels and handle selection

```ts
import { renderTimeline, layoutVisits } from 'visit-timeline';
const visits = [{ person: 'A', start: 100, end: 500 }];
const view = { start: 0, end: 1000 };
if (layoutVisits(visits, view)[0]?.segments[0]?.width !== 40)
  throw Error('Wrong width');
if (typeof document !== 'undefined') {
  const mount = document.createElement('div');
  document.body.append(mount);
  mount.style.setProperty('--visit-closed', '#4338ca');
  renderTimeline(mount, visits, {
    ...view,
    divisions: 2,
    format: (ms) => ms + ' ms',
    segmentLabel: (s) => (s.kind === 'closed' ? 'Present' : 'Review'),
    onSelect: (s) => console.log(s.start, s.end),
  });
}
```

## API and limits

`layoutVisits` · `renderTimeline`

Use non-negative integer milliseconds for timestamps and durations. layoutVisits works in Node and returns percentage coordinates, gaps and lanes per person. Mount renderTimeline in a dedicated element with id timeline. Supply format, labels, onSelect and CSS variables --visit-closed, --visit-open, --visit-gap, --visit-missing-exit and --visit-track. Call the returned cleanup function on unmount. Default ticks are UTC. Use explicit local-day boundaries to handle DST. The viewport clips at asOf.

| Setting | Behavior |
|---|---|
| `format` | Turn a timestamp into a label. Defaults to UTC hours and minutes. |
| `divisions` | Number of equal divisions across the visible time range. Defaults to four. |
| `segmentLabel` | Override the visible labels for individual bars. |
| `onSelect` | Create focusable buttons and receive a copy of the selected segment. |

## Development

Run the following from a clean checkout.

```sh
npm ci
npm test
npm run check:examples
npm run example
npm pack --dry-run
```

The [playground](docs/index.html) bundles the library and the [main example](example/main.ts). Run `npm run build` after edits. See [contributing](CONTRIBUTING.md) for test and privacy guidelines.

The generated TypeScript declarations include usage examples. CI type-checks the examples and executes both sample programs.
