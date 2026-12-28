export const CATEGORIES = [
  'Dark Psychology',
  'Psychology & Brain',
  'Strategy & Power',
  'Philosophy',
  'Economics',
  'Communication',
  'Science & Systems',
  'History',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface RecallQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface IdeaCard {
  id: string;
  deckId: string;
  category: Category;
  subtopic: string;
  title: string;
  summary: string;
  keyInsight: string;
  realWorldExample: string;
  counterOrApplication: string;
  sourceAttribution: string;
  readTimeSec: number;
  recallQuiz: RecallQuiz;
}

export interface Deck {
  id: string;
  title: string;
  subtitle: string;
  authorOrDomain: string;
  category: Category;
  origin: 'curated' | 'pdf_book' | 'ai_generated' | 'distilled';
  cards: IdeaCard[];
}

export interface HabitProgress {
  dailyGoal: number;
  readCardIdsToday: string[];
  currentStreak: number;
  longestStreak: number;
  /** Local calendar day, YYYY-MM-DD. Empty until the first card is read. */
  lastActiveDate: string;
  totalCardsRead: number;
  totalReadSec: number;
}
