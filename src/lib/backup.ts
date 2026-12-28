import type {HabitProgress, Library} from '../../shared/types';
import {object, parseLibrary} from '../../shared/validate';
import {parseHabit} from './habit';
import {findStash} from './library';

export interface Backup {
  habit: HabitProgress;
  library: Library;
}

export const makeBackup = ({habit, library}: Backup): string =>
  JSON.stringify({app: 'mindstack', version: 1, exportedAt: new Date().toISOString(), habit, library});

/** Read a backup file. Throws if any part is damaged, so a bad file never gets half imported. */
export function parseBackup(json: string): Backup {
  const raw = object(JSON.parse(json), 'backup');
  if (raw.app !== 'mindstack') throw new Error('not a Mindstack backup');
  if (raw.version !== 1) throw new Error('made by a newer version of Mindstack');
  return {habit: parseHabit(JSON.stringify(raw.habit)), library: parseLibrary(raw.library)};
}

/** Add a backup to what is on this device. Nothing already here is removed. Stashes with the same name become one. */
export function mergeLibrary(mine: Library, theirs: Library): Library {
  const addNew = <T extends {id: string}>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
  // Which stash here each of theirs goes into: the same one, one with the same name, or itself if it is new.
  const ids = new Map(theirs.stashes.map(({id, name}) => [id, mine.stashes.some((s) => s.id === id) ? id : (findStash(mine, name)?.id ?? id)]));
  const incoming = new Map(theirs.saved.map((s) => [s.card.id, {...s, stashIds: [...new Set(s.stashIds.map((id) => ids.get(id) ?? id))]}]));
  const saved = mine.saved.map((s) => {
    const other = incoming.get(s.card.id);
    if (!other) return s;
    incoming.delete(s.card.id);
    const note = s.note.includes(other.note) ? s.note : other.note.includes(s.note) ? other.note : `${s.note}\n\n${other.note}`;
    return {...s, stashIds: [...new Set([...s.stashIds, ...other.stashIds])], note};
  });
  return {
    stashes: addNew(mine.stashes, theirs.stashes.filter((s) => ids.get(s.id) === s.id)),
    saved: [...saved, ...incoming.values()].sort((a, b) => b.savedAt - a.savedAt),
    decks: addNew(mine.decks, theirs.decks),
  };
}

/**
 * Today's cards and the streak come from whichever side was read more recently. Totals can't be added up without
 * counting days twice, so the higher one is kept.
 */
export function mergeHabit(mine: HabitProgress, theirs: HabitProgress): HabitProgress {
  const latest = theirs.lastActiveDate > mine.lastActiveDate ? theirs : mine;
  const sameDay = theirs.lastActiveDate === mine.lastActiveDate;
  const max = (key: 'currentStreak' | 'longestStreak' | 'totalCardsRead' | 'totalReadSec') => Math.max(mine[key], theirs[key]);
  const union = (key: 'readCardIdsToday' | 'quizPassedIds') => [...new Set([...mine[key], ...theirs[key]])];
  return {
    dailyGoal: mine.dailyGoal,
    lastActiveDate: latest.lastActiveDate,
    readCardIdsToday: sameDay ? union('readCardIdsToday') : latest.readCardIdsToday,
    currentStreak: sameDay ? max('currentStreak') : latest.currentStreak,
    longestStreak: max('longestStreak'),
    totalCardsRead: max('totalCardsRead'),
    totalReadSec: max('totalReadSec'),
    quizPassedIds: union('quizPassedIds'),
  };
}
