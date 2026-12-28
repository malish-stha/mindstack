import type {HabitProgress, IdeaCard} from '../../shared/types';

export const EMPTY_HABIT: HabitProgress = {
  dailyGoal: 5,
  readCardIdsToday: [],
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: '',
  totalCardsRead: 0,
  totalReadSec: 0,
  quizPassedIds: [],
};

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function daysSince(last: string, today: string): number {
  return last ? (Date.parse(today) - Date.parse(last)) / 86_400_000 : Infinity;
}

/** Progress as it stands today: yesterday's cards drop off and a missed day ends the streak. */
export function habitOn(habit: HabitProgress, today: string): HabitProgress {
  const gap = daysSince(habit.lastActiveDate, today);
  // -1 happens when flying west across midnight; it still counts as the same day.
  if (gap === 0 || gap === -1) return habit;
  return {...habit, readCardIdsToday: [], currentStreak: gap === 1 ? habit.currentStreak : 0};
}

export function recordRead(
  habit: HabitProgress,
  card: Pick<IdeaCard, 'id' | 'readTimeSec'>,
  today: string,
): HabitProgress {
  const now = habitOn(habit, today);
  if (now.readCardIdsToday.includes(card.id)) return habit;
  const firstToday = now.readCardIdsToday.length === 0;
  const currentStreak = now.currentStreak + (firstToday ? 1 : 0);
  return {
    ...now,
    readCardIdsToday: [...now.readCardIdsToday, card.id],
    currentStreak,
    longestStreak: Math.max(now.longestStreak, currentStreak),
    lastActiveDate: firstToday ? today : now.lastActiveDate,
    totalCardsRead: now.totalCardsRead + 1,
    totalReadSec: now.totalReadSec + card.readTimeSec,
  };
}

export const recordQuiz = (habit: HabitProgress, cardId: string): HabitProgress =>
  habit.quizPassedIds.includes(cardId) ? habit : {...habit, quizPassedIds: [...habit.quizPassedIds, cardId]};

/** Rebuild progress from stored JSON, falling back field by field if any of it is damaged. */
export function parseHabit(json: string | null): HabitProgress {
  let raw: Record<string, unknown>;
  try {
    raw = Object(JSON.parse(json ?? '{}'));
  } catch {
    return EMPTY_HABIT;
  }
  const count = (key: keyof HabitProgress) => {
    const value = raw[key];
    return typeof value === 'number' && value >= 0 ? value : (EMPTY_HABIT[key] as number);
  };
  const strings = (value: unknown) => (Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []);
  const last = raw.lastActiveDate;
  return {
    dailyGoal: count('dailyGoal') || EMPTY_HABIT.dailyGoal,
    readCardIdsToday: strings(raw.readCardIdsToday),
    currentStreak: count('currentStreak'),
    longestStreak: count('longestStreak'),
    lastActiveDate: typeof last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(last) ? last : '',
    totalCardsRead: count('totalCardsRead'),
    totalReadSec: count('totalReadSec'),
    quizPassedIds: strings(raw.quizPassedIds),
  };
}
