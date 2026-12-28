import {expect, test} from 'vitest';
import {EMPTY_HABIT, dayKey, habitOn, parseHabit, recordRead} from './habit';

const card = (id: string) => ({id, readTimeSec: 40});

test('dayKey uses the local day, not UTC', () => {
  expect(dayKey(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
  expect(dayKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
});

test('a card counts once per day', () => {
  const once = recordRead(EMPTY_HABIT, card('a'), '2026-12-28');
  expect(recordRead(once, card('a'), '2026-12-28')).toBe(once);
  const two = recordRead(once, card('b'), '2026-12-28');
  expect(two).toMatchObject({currentStreak: 1, totalCardsRead: 2, totalReadSec: 80});
});

test('streak grows on consecutive days, across a year end', () => {
  const day1 = recordRead(EMPTY_HABIT, card('a'), '2026-12-31');
  const day2 = recordRead(day1, card('a'), '2027-01-01');
  expect(day2).toMatchObject({currentStreak: 2, longestStreak: 2, readCardIdsToday: ['a']});
});

test('a missed day ends the streak but keeps the record', () => {
  let h = recordRead(EMPTY_HABIT, card('a'), '2026-12-01');
  h = recordRead(h, card('a'), '2026-12-02');
  expect(habitOn(h, '2026-12-03').currentStreak).toBe(2);
  expect(habitOn(h, '2026-12-04').currentStreak).toBe(0);
  expect(recordRead(h, card('a'), '2026-12-04')).toMatchObject({currentStreak: 1, longestStreak: 2});
});

test('flying west across midnight keeps the streak and the day', () => {
  let h = recordRead(EMPTY_HABIT, card('a'), '2026-12-27');
  h = recordRead(h, card('a'), '2026-12-28');
  h = recordRead(h, card('b'), '2026-12-27');
  expect(h).toMatchObject({currentStreak: 2, lastActiveDate: '2026-12-28', readCardIdsToday: ['a', 'b']});
});

test('damaged storage falls back safely', () => {
  for (const bad of [null, '', '{', 'null', '[]', '7']) expect(parseHabit(bad)).toEqual(EMPTY_HABIT);
  expect(parseHabit('{"currentStreak":4,"readCardIdsToday":"x","lastActiveDate":9,"dailyGoal":0}')).toEqual({
    ...EMPTY_HABIT,
    currentStreak: 4,
  });
  const good = recordRead(EMPTY_HABIT, card('a'), '2026-12-28');
  expect(parseHabit(JSON.stringify(good))).toEqual(good);
});
