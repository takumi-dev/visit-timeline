import { layoutVisits, renderTimeline } from 'visit-timeline';

// settings
const lunchMinutes = 45;
const currentHour = 17;
const entryHour = 12;
// end settings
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
const breaks = result.flatMap(row => row.segments).filter(s => s.kind === 'gap');
console.log(breaks.reduce((sum, s) => sum + s.end - s.start, 0) / 60000);
