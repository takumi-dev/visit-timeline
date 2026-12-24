function integer(
  n: number,
  name: string,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
) {
  if (!Number.isSafeInteger(n) || n < min || n > max)
    throw new RangeError(name);
  return n;
}

/** A measured visit or an unresolved span. Use an opaque person label in public views. */
export interface Stay {
  person: string;
  start: number;
  end: number | null;
  status?: 'open' | 'closed' | 'missing-exit';
  area?: string;
}
/** Explicit day bounds in epoch milliseconds. The visible day can span a clock change. */
export interface WindowOptions {
  start: number;
  end: number;
  asOf?: number;
}
/** Position and lane of a clipped interval. Left and width are percentages. */
export type Segment = {
  person: string;
  start: number;
  end: number;
  kind: 'open' | 'closed' | 'missing-exit' | 'gap';
  left: number;
  width: number;
  lane: number;
};
/**
 * Clip rows to a time window and allocate overlapping visits to distinct lanes.
 * @returns Headless geometry suitable for custom renderers or server-side output.
 *
 * @example
 * layoutVisits([{person:'M',start:100,end:null}],{start:0,end:500,asOf:200})
 */
export function layoutVisits(visits: readonly Stay[], window: WindowOptions) {
  const { start, end, asOf = end } = window;
  integer(start, 'start');
  integer(end, 'end');
  integer(asOf, 'asOf');
  if (end <= start) throw new RangeError('Invalid window');
  const rows = new Map<string, Segment[]>();
  for (const v of visits) {
    if (!v.person.trim()) throw new TypeError('Expected label');
    integer(v.start, 'start');
    if (v.end !== null && integer(v.end, 'end') < v.start)
      throw new RangeError('Reversed visit');
    if (
      v.status !== undefined &&
      !(v.end === null
        ? ['open', 'missing-exit'].includes(v.status)
        : v.status === 'closed')
    )
      throw new TypeError('Inconsistent status');
    const a = Math.max(start, v.start),
      b = Math.min(end, v.end ?? asOf, asOf);
    if (a >= b) continue;
    const row = rows.get(v.person) ?? [];
    row.push({
      person: v.person,
      start: a,
      end: b,
      kind: v.status ?? (v.end === null ? 'open' : 'closed'),
      left: (100 * (a - start)) / (end - start),
      width: (100 * (b - a)) / (end - start),
      lane: 0,
    });
    rows.set(v.person, row);
  }
  return [...rows].map(([person, items]) => {
    const lanes: number[] = [],
      segments: Segment[] = [];
    let until: number | null = null;
    for (const item of items.sort((a, b) => a.start - b.start)) {
      if (until !== null && until < item.start)
        segments.push({
          person,
          start: until,
          end: item.start,
          kind: 'gap',
          left: (100 * (until - start)) / (end - start),
          width: (100 * (item.start - until)) / (end - start),
          lane: 0,
        });
      let i = lanes.findIndex((t) => t <= item.start);
      if (i < 0) i = lanes.length;
      item.lane = i;
      lanes[i] = item.end;
      segments.push(item);
      until = Math.max(until ?? 0, item.end);
    }
    return { person, segments, lanes: lanes.length };
  });
}
/** Display hooks for the built-in DOM renderer. */
export interface TimelineOptions extends WindowOptions {
  /** Turn a timestamp into a label. Defaults to UTC hours and minutes. */
  format?: (at: number) => string;
  labels?: Partial<Record<Segment['kind'], string>>;
  /** Number of equal divisions across the visible time range. Defaults to four. */
  divisions?: number;
  /** Override the visible labels for individual bars. */
  segmentLabel?: (segment: Readonly<Segment>) => string;
  /** Create focusable buttons and receive a copy of the selected segment. */
  onSelect?: (segment: Segment) => void;
}
/**
 * Replace the dedicated mount with a timeline using safe text labels.
 * @returns A cleanup function that removes only this render.
 *
 * @example
 * const mount = document.createElement('div')
 * const cleanup = renderTimeline(mount,[],{start:0,end:60000})
 * cleanup()
 */
export function renderTimeline(
  root: HTMLElement,
  visits: readonly Stay[],
  options: TimelineOptions,
) {
  const rows = layoutVisits(visits, options);
  const doc = root.ownerDocument,
    wrap = doc.createElement('div');
  const fmt =
    options.format ?? ((at) => new Date(at).toISOString().slice(11, 16));
  const label = {
    closed: 'Visit',
    open: 'Inside',
    gap: 'Away',
    'missing-exit': 'Exit missing',
    ...options.labels,
  };
  const colors = {
    closed: '#087b70',
    open: '#2858bd',
    gap: '#64748b',
    'missing-exit': '#b64a1b',
  };
  const axis = doc.createElement('div');
  axis.style.cssText =
    'display:flex;justify-content:space-between;font:12px monospace';
  const divisions = integer(options.divisions ?? 4, 'divisions', 1, 48);
  for (let i = 0; i <= divisions; i++) {
    const el = doc.createElement('span');
    el.textContent = fmt(
      options.start + ((options.end - options.start) * i) / divisions,
    );
    axis.append(el);
  }
  wrap.append(axis);
  for (const row of rows) {
    const title = doc.createElement('strong');
    // Labels may come straight from a roster. Always insert them as plain text.
    title.textContent = row.person;
    title.style.cssText =
      'display:block;margin:16px 0 6px;overflow-wrap:anywhere';
    const track = doc.createElement('div');
    track.style.cssText =
      'position:relative;background:var(--visit-track,#eef1f6);border-radius:5px;overflow:hidden;height:' +
      row.lanes * 34 +
      'px';
    const key = doc.createElement('div');
    key.style.cssText = 'font-size:12px;line-height:1.7;margin-top:4px';
    for (const item of row.segments) {
      const caption = options.segmentLabel?.({ ...item }) ?? label[item.kind];
      const text = caption + ' ' + fmt(item.start) + '–' + fmt(item.end);
      const bar = doc.createElement(options.onSelect ? 'button' : 'span');
      bar.dataset.kind = item.kind;
      bar.title = text;
      bar.textContent = caption;
      bar.setAttribute('aria-label', row.person + ' ' + text);
      if (options.onSelect) {
        bar.setAttribute('type', 'button');
        bar.addEventListener('click', () => options.onSelect?.({ ...item }));
      }
      bar.style.cssText =
        'position:absolute;box-sizing:border-box;padding:0;border:0;border-radius:4px;color:white;overflow:hidden;white-space:nowrap;font:600 12px/28px system-ui;text-align:center;height:28px;top:' +
        (item.lane * 34 + 3) +
        'px;left:' +
        item.left +
        '%;width:' +
        item.width +
        '%;background:var(--visit-' +
        item.kind +
        ',' +
        colors[item.kind] +
        ')';
      if (item.kind === 'missing-exit')
        bar.style.backgroundImage =
          'repeating-linear-gradient(125deg,transparent 0 6px,#310d0033 6px 9px)';
      if (item.kind === 'gap') {
        bar.style.height = '4px';
        bar.textContent = '';
        bar.style.top = item.lane * 34 + 15 + 'px';
      }
      track.append(bar);
      const note = doc.createElement('span');
      note.textContent = text;
      note.style.marginRight = '12px';
      key.append(note);
    }
    wrap.append(title, track, key);
  }
  root.replaceChildren(wrap);
  return () => wrap.remove();
}
