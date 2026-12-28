import {useSyncExternalStore} from 'react';
import type {HabitProgress, IdeaCard} from '../../shared/types';
import {dayKey, habitOn, parseHabit, recordQuiz, recordRead} from './habit';

const HABIT_KEY = 'mindstack:habit:v1';
const THEME_KEY = 'mindstack:theme:v1'; // also read by the inline script in index.html

const listeners = new Set<() => void>();
export const notify = () => listeners.forEach((listener) => listener());

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage blocked: the app still works, progress just isn't kept
  }
}

/** Returns false if storage is full or blocked. Reading must go on, and the in-memory copy still updates. */
function write(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

let habit = parseHabit(read(HABIT_KEY));
let stored = true; // false once a save fails: from then on memory is newer than storage
let shown = habitOn(habit, dayKey());

export const getHabit = () => shown;
export const useHabit = (): HabitProgress => useSyncExternalStore(subscribe, getHabit);

export const markRead = (card: IdeaCard) => changeHabit((now) => recordRead(now, card, dayKey()));
export const markQuizPassed = (cardId: string) => changeHabit((now) => recordQuiz(now, cardId));

/** Another open tab may have saved progress since we last looked. */
function refreshHabit() {
  const json = stored ? read(HABIT_KEY) : null;
  if (json) habit = parseHabit(json);
}

export function changeHabit(change: (habit: HabitProgress) => HabitProgress) {
  refreshHabit();
  habit = change(habit);
  shown = habitOn(habit, dayKey());
  stored = write(HABIT_KEY, JSON.stringify(habit));
  notify();
}

// iOS keeps a Home Screen app alive for days, so check for a new day whenever it comes back.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  day = dayKey();
  refreshHabit();
  shown = habitOn(habit, day);
  notify();
});

let day = dayKey();
/** The day the app was last opened or brought back. It doesn't change at midnight while you read. */
export const useDay = () => useSyncExternalStore(subscribe, () => day);

const isDark = () => document.documentElement.classList.contains('dark');
export const useDark = () => useSyncExternalStore(subscribe, isDark);

export function toggleTheme() {
  const dark = !isDark();
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0E0E0D' : '#F7F5F0');
  write(THEME_KEY, dark ? 'dark' : 'light');
  notify();
}
