import type { PageRow } from '~/interfaces/page.interface';

import { clampGap, getDropPosition, getDropZone, getGapTarget, getVisibleRows } from './pageTree';

const siblings = [
  { id: 'a', position: 'a0' },
  { id: 'b', position: 'a1' },
  { id: 'c', position: 'a2' },
];

const row = (id: string, hasChildren = false) => ({ id, hasChildren }) as PageRow;

// a > (a1, a2), b
const children: Record<string, PageRow[]> = { root: [row('a', true), row('b')], a: [row('a1'), row('a2')] };
const getChildren = (parentId: string | null) => children[parentId ?? 'root'] ?? null;
const open = new Set(['a']);

describe('getDropZone', () => {
  it('is before in the top quarter, after in the bottom one, inside between', () => {
    expect([0, 0.2, 0.3, 0.7, 0.8, 1].map(getDropZone)).toEqual([
      'before',
      'before',
      'inside',
      'inside',
      'after',
      'after',
    ]);
  });
});

describe('getDropPosition', () => {
  it('goes between the neighbours', () => {
    const before = getDropPosition(siblings, 'x', { overId: 'b', zone: 'before' })!;
    const after = getDropPosition(siblings, 'x', { overId: 'b', zone: 'after' })!;

    expect(before > 'a0' && before < 'a1').toBe(true);
    expect(after > 'a1' && after < 'a2').toBe(true);
  });

  it('goes first, last, or into an empty page', () => {
    expect(getDropPosition(siblings, 'x', { overId: 'a', zone: 'before' })! < 'a0').toBe(true);
    expect(getDropPosition(siblings, 'x', { overId: 'parent', zone: 'inside' })! > 'a2').toBe(true);
    expect(getDropPosition([], 'x', { overId: 'parent', zone: 'inside' })).toBe('a0');
  });

  it('is null when the page would stay where it is', () => {
    expect(getDropPosition(siblings, 'b', { overId: 'a', zone: 'after' })).toBeNull();
    expect(getDropPosition(siblings, 'b', { overId: 'c', zone: 'before' })).toBeNull();
    expect(getDropPosition(siblings, 'c', { overId: 'parent', zone: 'inside' })).toBeNull();
  });

  it('copes with siblings that share a position', () => {
    const same = [
      { id: 'a', position: 'a0' },
      { id: 'b', position: 'a0' },
      { id: 'c', position: 'a1' },
    ];
    const position = getDropPosition(same, 'x', { overId: 'a', zone: 'after' })!;
    expect(position > 'a0' && position < 'a1').toBe(true);
  });
});

describe('keyboard gaps', () => {
  const rows = getVisibleRows(getChildren, open);

  it('lists what is expanded, without the lifted page and its children', () => {
    expect(rows.map(({ id, depth }) => `${id}:${depth}`)).toEqual(['a:0', 'a1:1', 'a2:1', 'b:0']);
    expect(getVisibleRows(getChildren, open, 'a').map(({ id }) => id)).toEqual(['b']);
    expect(getVisibleRows(getChildren, new Set()).map(({ id }) => id)).toEqual(['a', 'b']);
  });

  it('stays at a depth that exists', () => {
    expect(clampGap(rows, { index: -1, depth: 0 })).toEqual({ index: 0, depth: 0 });
    expect(clampGap(rows, { index: 1, depth: 0 })).toEqual({ index: 1, depth: 1 }); // between a and its first child
    expect(clampGap(rows, { index: 4, depth: 5 })).toEqual({ index: 4, depth: 1 }); // at most inside b
  });

  it('turns a gap into a drop', () => {
    expect(getGapTarget(rows, { index: 0, depth: 0 })).toEqual({ overId: 'a', zone: 'before' });
    expect(getGapTarget(rows, { index: 1, depth: 1 })).toEqual({ overId: 'a1', zone: 'before' });
    expect(getGapTarget(rows, { index: 3, depth: 1 })).toEqual({ overId: 'a2', zone: 'after' });
    expect(getGapTarget(rows, { index: 3, depth: 0 })).toEqual({ overId: 'a', zone: 'after' });
    expect(getGapTarget(rows, { index: 4, depth: 1 })).toEqual({ overId: 'b', zone: 'inside' });
    expect(getGapTarget([], { index: 0, depth: 0 })).toBeNull();
  });
});
