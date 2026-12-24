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
