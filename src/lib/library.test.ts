import {expect, test} from 'vitest';
import {parseDraft} from '../../shared/validate';
import {ALL_CARDS, DECKS} from '../data';
import {makeBackup, mergeHabit, mergeLibrary, parseBackup} from './backup';
import {EMPTY_HABIT} from './habit';
import {EMPTY_LIBRARY, addDeck, addToNewStash, deleteStash, findSaved, searchSaved, setSaved, toggleStash} from './library';

const [a, b] = ALL_CARDS;
const idsOf = (library: typeof EMPTY_LIBRARY) => library.saved.map((s) => s.card.id);

test('a card stays saved while it has a stash or a note', () => {
  let lib = toggleStash(EMPTY_LIBRARY, a, 'models');
  lib = setSaved(lib, a, {note: 'mine'});
  lib = toggleStash(lib, a, 'models');
  expect(findSaved(lib, a.id)).toMatchObject({stashIds: [], note: 'mine'});
  expect(setSaved(lib, a, {note: '  '}).saved).toEqual([]);
});

test('a new stash with a taken name reuses the old one', () => {
  const lib = addToNewStash(EMPTY_LIBRARY, a, 'mental models');
  expect(lib.stashes).toHaveLength(3);
  expect(findSaved(lib, a.id)!.stashIds).toEqual(['models']);
  expect(addToNewStash(lib, a, 'Work').stashes).toHaveLength(4);
});

test('deleting a stash keeps cards that are elsewhere or have notes', () => {
  let lib = toggleStash(EMPTY_LIBRARY, a, 'models');
  lib = toggleStash(lib, b, 'models');
  lib = toggleStash(lib, b, 'power');
  lib = setSaved(toggleStash(lib, ALL_CARDS[2], 'models'), ALL_CARDS[2], {note: 'keep'});
  lib = deleteStash(lib, 'models');
  expect(idsOf(lib).sort()).toEqual([b.id, ALL_CARDS[2].id].sort());
  expect(lib.stashes).toHaveLength(2);
});

test('search looks at notes and needs every word', () => {
  const lib = setSaved(toggleStash(EMPTY_LIBRARY, a, 'models'), a, {note: 'Remember the Bakery'});
  expect(searchSaved(lib.saved, 'bakery GIFT')).toHaveLength(1);
  expect(searchSaved(lib.saved, 'bakery zebra')).toHaveLength(0);
});

test('a backup survives the round trip', () => {
  const library = addDeck(setSaved(EMPTY_LIBRARY, a, {note: 'नमस्ते "quoted"', stashIds: ['models']}), {
    ...DECKS[0],
    id: 'mine',
    origin: 'pdf_book',
    pdfPageRange: '1-25',
  });
  const habit = {...EMPTY_HABIT, totalCardsRead: 9, quizPassedIds: [a.id]};
  expect(parseBackup(makeBackup({habit, library}))).toEqual({habit, library});
});

test('damaged or foreign files are refused', () => {
  const good = JSON.parse(makeBackup({habit: EMPTY_HABIT, library: toggleStash(EMPTY_LIBRARY, a, 'models')}));
  const broken = [
    'hello',
    '[]',
    '{}',
    JSON.stringify({...good, version: 2}),
    JSON.stringify({...good, library: {...good.library, decks: [{}]}}),
    JSON.stringify(good).replace('"influence-1"', '"../x"'),
  ];
  for (const file of broken) expect(() => parseBackup(file), file.slice(0, 40)).toThrow();
});

test('importing adds to what is here and loses nothing', () => {
  const mine = setSaved(toggleStash(EMPTY_LIBRARY, a, 'models'), a, {note: 'first'});
  const theirs = toggleStash(setSaved(toggleStash(EMPTY_LIBRARY, a, 'power'), a, {note: 'second'}), b, 'power');
  const merged = mergeLibrary(mine, theirs);
  expect(findSaved(merged, a.id)).toMatchObject({stashIds: ['models', 'power'], note: 'first\n\nsecond'});
  expect(idsOf(merged)).toContain(b.id);
  expect(merged.stashes).toHaveLength(3);
  expect(mergeLibrary(merged, theirs)).toEqual(merged);
  const habit = mergeHabit(
    {...EMPTY_HABIT, totalCardsRead: 2, longestStreak: 8, quizPassedIds: ['x']},
    {...EMPTY_HABIT, totalCardsRead: 50, currentStreak: 3, quizPassedIds: ['y']},
  );
  expect(habit).toMatchObject({totalCardsRead: 50, currentStreak: 3, longestStreak: 8, quizPassedIds: ['x', 'y']});
});

test('importing joins stashes that have the same name', () => {
  const mine = addToNewStash(EMPTY_LIBRARY, a, 'Work');
  const theirs = addToNewStash(addToNewStash(EMPTY_LIBRARY, a, 'work'), b, 'work');
  const merged = mergeLibrary(mine, theirs);
  const work = mine.stashes.at(-1)!;
  expect(merged.stashes).toEqual(mine.stashes);
  expect(findSaved(merged, a.id)!.stashIds).toEqual([work.id]);
  expect(findSaved(merged, b.id)!.stashIds).toEqual([work.id]);
  expect(mergeLibrary(merged, theirs)).toEqual(merged);
  // A stash that was deleted here, but is in the backup, comes back under its own id.
  expect(mergeLibrary({...EMPTY_LIBRARY, stashes: []}, theirs).stashes).toEqual(theirs.stashes);
});

test('importing an older backup keeps today and the streak', () => {
  const mine = {...EMPTY_HABIT, lastActiveDate: '2026-12-28', readCardIdsToday: ['a', 'b'], currentStreak: 3, longestStreak: 3, totalCardsRead: 20};
  const old = {...EMPTY_HABIT, lastActiveDate: '2026-12-20', readCardIdsToday: ['c'], currentStreak: 12, longestStreak: 12, totalCardsRead: 300};
  const kept = {lastActiveDate: '2026-12-28', readCardIdsToday: ['a', 'b'], currentStreak: 3, longestStreak: 12, totalCardsRead: 300};
  expect(mergeHabit(mine, old)).toMatchObject(kept);
  expect(mergeHabit(old, mine)).toMatchObject(kept);
  expect(mergeHabit(mine, {...old, lastActiveDate: '2026-12-28'})).toMatchObject({readCardIdsToday: ['a', 'b', 'c'], currentStreak: 12});
});

test('AI decks are checked before use', () => {
  const draft = {...DECKS[0], extra: 'dropped'};
  expect(parseDraft(draft)).not.toHaveProperty('extra');
  expect(parseDraft(draft).cards).toHaveLength(5);
  expect(() => parseDraft({...draft, category: 'Astrology'})).toThrow('category');
  expect(() => parseDraft({...draft, cards: []})).toThrow('cards');
  const long = {...a, summary: 'x'.repeat(701)};
  const {cards} = draft;
  expect(parseDraft({...draft, cards: [long, ...cards.slice(0, 3)]}).cards.map((c) => c.title)).toEqual(cards.slice(0, 3).map((c) => c.title));
  expect(() => parseDraft({...draft, cards: [long, ...cards.slice(0, 2)]})).toThrow('summary is too long');
  const quiz = {...a.recallQuiz, correctIndex: 7};
  expect(() => parseDraft({...draft, cards: [{...a, recallQuiz: quiz}]})).toThrow('correctIndex');
});
