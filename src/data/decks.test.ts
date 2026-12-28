import {expect, test} from 'vitest';
import {CATEGORIES} from '../../shared/types';
import {dailyFeed} from '../lib/feed';
import {ALL_CARDS, DECKS} from '.';

test('there are 8 decks of 5 cards, one per category, with unique ids', () => {
  expect(DECKS.map((d) => d.cards.length)).toEqual(Array(8).fill(5));
  expect(new Set(DECKS.map((d) => d.category))).toEqual(new Set(CATEGORIES));
  expect(new Set(ALL_CARDS.map((c) => c.id)).size).toBe(40);
});

test.each(ALL_CARDS.map((c) => [c.id, c] as const))('%s is complete', (_, card) => {
  for (const [key, value] of Object.entries(card)) if (typeof value === 'string') expect(value.trim(), key).not.toBe('');
  const {options, correctIndex, question, explanation} = card.recallQuiz;
  expect(new Set(options).size).toBe(3);
  expect(options[correctIndex]).toBeDefined();
  expect(question && explanation).toBeTruthy();
  const sentences = card.summary.match(/[.?!]["']?(\s|$)/g)!.length;
  expect(sentences).toBeGreaterThanOrEqual(2);
  expect(sentences).toBeLessThanOrEqual(4);
  expect(card.readTimeSec).toBeGreaterThanOrEqual(20);
  expect(card.readTimeSec).toBeLessThanOrEqual(60);
});

test('quiz answers are not always in the same place', () => {
  const counts = [0, 1, 2].map((i) => ALL_CARDS.filter((c) => c.recallQuiz.correctIndex === i).length);
  expect(Math.min(...counts)).toBeGreaterThanOrEqual(8);
});

test('the daily feed keeps every card, holds still within a day and puts read cards last', () => {
  const ids = (day: string, read: string[] = []) => dailyFeed(ALL_CARDS, day, read).map((c) => c.id);
  const today = ids('2026-12-28');
  expect(new Set(today).size).toBe(40);
  expect(ids('2026-12-28')).toEqual(today);
  expect(ids('2026-12-29')).not.toEqual(today);
  expect(ids('2026-12-28', [today[0]]).at(-1)).toBe(today[0]);
  expect(new Set(today.slice(0, 5).map((id) => id.split('-')[0])).size).toBeGreaterThan(1);
});
