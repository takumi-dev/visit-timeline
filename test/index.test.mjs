import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutVisits as layout } from '../dist/index.js';
const w = { start: 100, end: 200 };
const v = (start, end, person = 'a') => ({ person, start, end });
const row = (...visits) => layout(visits, w)[0];
test('clip day', () => {
  const s = row(v(50, 110)).segments[0];
  assert.equal(s.width, 10);
  assert.equal(s.left, 0);
});
test('clipped after now', () =>
  assert.equal(
    layout([v(120, null)], { ...w, asOf: 130 })[0].segments[0].width,
    10,
  ));
test('gap', () =>
  assert.deepEqual(
    row(v(180, 200), v(100, 110)).segments.map((s) => s.kind),
    ['closed', 'gap', 'closed'],
  ));
test('overlaps use separate lanes', () =>
  assert.equal(row(v(100, 200), v(105, 130), v(130, 150)).lanes, 2));
test('nested segment does not create false gap', () =>
  assert.equal(row(v(105, 130), v(110, 120), v(125, 140)).segments.length, 3));
test('missing mark', () =>
  assert.equal(
    row({ ...v(120, null), status: 'missing-exit' }).segments[0].kind,
    'missing-exit',
  ));
test('exclusive window end', () =>
  assert.equal(layout([v(200, 240)], w).length, 0));
test('distinct people', () =>
  assert.equal(layout([v(100, 150), v(100, 150, 'b')], w).length, 2));
test('reversed', () => assert.throws(() => row(v(150, 130))));
