import type {HabitProgress, Library} from '../../shared/types';
import {object, parseLibrary} from '../../shared/validate';
import {parseHabit} from './habit';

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

/** Add a backup to what is on this device. Nothing already here is removed. */
export function mergeLibrary(mine: Library, theirs: Library): Library {
  const addNew = <T extends {id: string}>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
  const incoming = new Map(theirs.saved.map((s) => [s.card.id, s]));
  const saved = mine.saved.map((s) => {
    const other = incoming.get(s.card.id);
    if (!other) return s;
    incoming.delete(s.card.id);
    const note = s.note.includes(other.note) ? s.note : other.note.includes(s.note) ? other.note : `${s.note}\n\n${other.note}`;
    return {...s, stashIds: [...new Set([...s.stashIds, ...other.stashIds])], note};
  });
  return {
    stashes: addNew(mine.stashes, theirs.stashes),
    saved: [...saved, ...incoming.values()].sort((a, b) => b.savedAt - a.savedAt),
    decks: addNew(mine.decks, theirs.decks),
  };
}

/** Keep whichever history has more reading in it. Two histories can't be added up without counting days twice. */
export function mergeHabit(mine: HabitProgress, theirs: HabitProgress): HabitProgress {
  const base = theirs.totalCardsRead > mine.totalCardsRead ? theirs : mine;
  return {
    ...base,
    dailyGoal: mine.dailyGoal,
    longestStreak: Math.max(mine.longestStreak, theirs.longestStreak),
    quizPassedIds: [...new Set([...mine.quizPassedIds, ...theirs.quizPassedIds])],
  };
}
