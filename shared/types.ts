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

/** The words on a card. This is what a deck file or the AI supplies; the rest is filled in by `buildDeck`. */
export interface CardContent {
  subtopic: string;
  title: string;
  summary: string;
  keyInsight: string;
  realWorldExample: string;
  counterOrApplication: string;
  sourceAttribution: string;
  recallQuiz: RecallQuiz;
}

export interface IdeaCard extends CardContent {
  id: string;
  deckId: string;
  category: Category;
  readTimeSec: number;
}

export const ORIGINS = ['curated', 'pdf_book', 'ai_generated', 'distilled'] as const;

export interface DeckInfo {
  title: string;
  subtitle: string;
  authorOrDomain: string;
  category: Category;
}

/** A deck as the AI returns it, before it has ids. */
export interface DeckDraft extends DeckInfo {
  cards: CardContent[];
}

export interface Deck extends DeckInfo {
  id: string;
  origin: (typeof ORIGINS)[number];
  /** Pages the deck came from, such as "1-25", for an uploaded PDF. */
  pdfPageRange?: string;
  cards: IdeaCard[];
}

export interface Stash {
  id: string;
  name: string;
}

/** Holds the whole card, so it stays readable even if its deck is deleted. */
export interface SavedCard {
  card: IdeaCard;
  stashIds: string[];
  note: string;
  savedAt: number;
}

export interface Library {
  stashes: Stash[];
  saved: SavedCard[];
  decks: Deck[];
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
  quizPassedIds: string[];
}
