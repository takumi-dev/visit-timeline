# Visit Timeline

Visit Timeline lines up each person’s visits on the same time axis. Render the bars in a browser or use the positions and widths from this TypeScript library to build a custom view.

[Interactive demo](https://takumi-dev.github.io/visit-timeline/) · [Use cases](#who-can-use-it) · [Quick start](#quick-start) · [Examples](example/) · [API](src/index.ts) · [日本語](README.ja.md) · [MIT](LICENSE)

## Example · Which gap is lunch, and which visit needs a check?

Review office logs at 17:00 UTC. Mira entered at 08:00, left at noon and returned at 12:45. Noa entered at noon and the exit record is missing.

![Mira is away for 45 minutes and returns at 12:45. A striped bar marks Noa’s unresolved visit from noon.](docs/lunch-break.png)

The space between Mira’s bars shows **45 minutes away**. By default `end: null` means the visit is ongoing. For Noa, explicitly setting `status: 'missing-exit'` marks the bar with stripes. Its length is unconfirmed and should be checked before totaling time.

In the [demo](https://takumi-dev.github.io/visit-timeline/), select **Compare 45 and 90 minute breaks**. A 90-minute break moves Mira’s return to 13:30 and leaves Noa’s row unchanged.

Save [docs/index.html](docs/index.html) to try it offline. Select **Copy code** to get the TypeScript example with your settings.

## Who can use it?

| Who | Use case |
|---|---|
| Office reception | Spot who returned from a break and whose exit needs checking. |
| Event companies | Review departures and returns during conference sessions. |
| Schools and tutors | Compare study room visits by student. |
| Hourly rental venues | Review unresolved stays before finalizing charges. |
| Dashboard developers | Use `layoutVisits` coordinates to draw visits on an existing schedule. |

## Install

Use an ESM project with Git and Node.js 22+. The Git install runs the TypeScript build. There are no runtime dependencies.

```sh
npm install github:takumi-dev/visit-timeline#v0.1.0
```

To try it without installing anything, open [docs/index.html](docs/index.html) locally in a browser.

To install from a checkout, run `npm ci` and `npm pack` in the repository. In your app, run `npm install /path/to/visit-timeline-0.1.0.tgz`.

## Quick start

**Supply `visits` → group by person with `layoutVisits` → sum the duration of `gap` segments**

Add `<div id="timeline"></div>` to the browser page and call the cleanup function returned by `renderTimeline` when removing the view.

Display 08:00–18:00 and sum each gap to show time spent away alongside the timeline.

Save the code as `example.mts` in your app and run `node example.mts` with Node.js 22.18 or later. The final `// =>` shows the expected output.

```ts
import { layoutVisits, renderTimeline } from 'visit-timeline';

// 1. Set lunch in minutes, the cutoff and Noa’s arrival in hours.
const lunchMinutes = 45;
const currentHour = 17;
const entryHour = 12;

// 2. Represent time as milliseconds since midnight.
const hour = 3600000;
const visits = [
  // Supply two visits for Mira. The 45 minutes between them become a gap.
  { person: 'Mira', start: 8 * hour, end: 12 * hour },
  { person: 'Mira', start: 12 * hour + lunchMinutes * 60000, end: null },
  {
    person: 'Noa',
    start: entryHour * hour,
    end: null,
    // Mark an explicitly missing exit separately from an ongoing stay.
    status: 'missing-exit' as const,
  },
];

// 3. Use an 08:00–18:00 axis and lay out visits through 17:00.
const view = { start: 8 * hour, end: 18 * hour, asOf: currentHour * hour };
const result = layoutVisits(visits, view);

// 4. Draw only in the browser. The calculation below also runs in Node.js.
if (typeof document !== 'undefined') {
  const root = document.getElementById('timeline');
  if (root) renderTimeline(root, visits, view);
}

// 5. Flatten all rows into one list of segments, then keep only gaps.
const breaks = result.flatMap(row => row.segments).filter(s => s.kind === 'gap');

// Sum each end minus start, then convert milliseconds to minutes.
console.log(breaks.reduce((sum, s) => sum + s.end - s.start, 0) / 60000); // => 45
```

| Setting or value | How to read the result |
|---|---|
| `lunchMinutes = 45` | Mira’s noon to 12:45 gap is 2,700,000 ms. Dividing by 60,000 prints `45`. |
| `lunchMinutes = 90` | Mira returns at 13:30 and the total becomes `90`. |
| Noa’s `missing-exit` | The unresolved visit is excluded by the filter because its kind is different. |

The total covers everyone. To show only Mira’s breaks, replace `result.flatMap` with `result.filter(row => row.person === 'Mira').flatMap`.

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
  // Scope the color override to this timeline.
  mount.style.setProperty('--visit-closed', '#4338ca');
  renderTimeline(mount, visits, {
    ...view,
    divisions: 2,
    format: (ms) => ms + ' ms',
    segmentLabel: (s) => (s.kind === 'closed' ? 'Present' : 'Review'),
    // Read the selected segment’s start and end times.
    onSelect: (s) => console.log(s.start, s.end),
  });
}
```

## Draw bars in your own view

`layoutVisits` returns one row per person without a DOM. Use `left` and `width` as percentages of the time window. This bar starts at 10% and spans 30%. Stack overlapping intervals by zero-based `lane` and size the row using `lanes`. Filter by `area` first for separate views per location.

Save the following block as `example.mts` in your app and run `node example.mts` with Node.js 22.18 or later. The last comment shows the expected output.

```ts
import { layoutVisits } from 'visit-timeline';

const rows = layoutVisits([{ person: 'A', start: 10, end: 40 }], { start: 0, end: 100 });

// Start at 10% and draw a width of 30% in this 100-unit window.
const bar = rows[0].segments[0];
console.log(bar.left, bar.width, bar.lane); // => 10 30 0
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
