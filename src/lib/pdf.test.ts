import {expect, test} from 'vitest';
import {fitText, isScanned, pick, range} from './pdf';

test('pick spreads evenly and keeps both ends', () => {
  expect(pick(range(1, 3), 5)).toEqual([1, 2, 3]);
  expect(pick(range(1, 101), 5)).toEqual([1, 26, 51, 76, 101]);
  expect(pick(range(1, 10), 1)).toEqual([1]);
});

test('pages with almost no text count as scanned', () => {
  expect(isScanned(['', ' \n ', '12'])).toBe(true);
  expect(isScanned(['word '.repeat(300), ''])).toBe(false);
});

test('long books are sampled across their whole length', () => {
  const pages = range(1, 400).map((n) => `[${n}]`.padEnd(1000, '.'));
  const text = fitText(pages, 50_000);
  expect(text.length).toBeLessThanOrEqual(50_000);
  expect(text.length).toBeGreaterThan(40_000);
  expect(text).toContain('[1]');
  expect(text).toContain('[400]');
  expect(fitText(['a', '', 'b'])).toBe('a\n\nb');
  expect(fitText(['x'.repeat(99)], 10)).toHaveLength(10);
});
