import { describe, expect, test } from 'vitest';
import { keepNativeMenu, placeMenu } from '../src/lib/contextMenu';

/** A stand-in element: `ancestors` lists the tags from the clicked element up to the page. */
const at = (...ancestors: string[]) => ({
  closest: (selector: string) => {
    const wanted = selector.split(',').map((part) => part.trim());
    return ancestors.find((tag) => wanted.includes(tag)) ?? null;
  },
}) as unknown as EventTarget;

describe('right-click menu', () => {
  test('text fields, links and images keep the browser menu', () => {
    expect(keepNativeMenu({ shiftKey: false, target: at('textarea', 'main') })).toBe(true);
    expect(keepNativeMenu({ shiftKey: false, target: at('span', 'a[href]', 'nav') })).toBe(true);
    expect(keepNativeMenu({ shiftKey: false, target: at('img') })).toBe(true);
    expect(keepNativeMenu({ shiftKey: false, target: at('canvas') })).toBe(true);
    expect(keepNativeMenu({ shiftKey: false, target: null })).toBe(false);
  });

  test('plain page areas get the site menu, unless Shift is held', () => {
    const target = at('p', 'section', 'main');
    expect(keepNativeMenu({ shiftKey: false, target })).toBe(false);
    expect(keepNativeMenu({ shiftKey: true, target })).toBe(true);
  });

  test('stays inside the window near the edges', () => {
    const view = { innerWidth: 400, innerHeight: 300 };
    expect(placeMenu({ x: 50, y: 40 }, { width: 200, height: 150 }, view)).toEqual({ left: 50, top: 40 });
    expect(placeMenu({ x: 390, y: 290 }, { width: 200, height: 150 }, view)).toEqual({ left: 192, top: 142 });
    expect(placeMenu({ x: -5, y: -5 }, { width: 200, height: 150 }, view)).toEqual({ left: 8, top: 8 });
  });
});
