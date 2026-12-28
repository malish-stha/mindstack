import {CATEGORIES, ORIGINS} from './types.js';
import type {CardContent, Deck, DeckDraft, DeckInfo, IdeaCard, Library, RecallQuiz, SavedCard} from './types.js';

// Checks for data we did not write ourselves: AI answers and backup files.
// Each function returns a clean copy with only the known fields, or throws.

export type Raw = Record<string, unknown>;

export function object(value: unknown, name: string): Raw {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`${name} is not an object`);
  return value as Raw;
}

export function text(raw: Raw, key: string, max: number): string {
  const value = raw[key];
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${key} is missing`);
  if (value.length > max) throw new Error(`${key} is too long`);
  return value.trim();
}

export function list<T>(raw: Raw, key: string, min: number, max: number, parse: (item: unknown) => T): T[] {
  const value = raw[key];
  if (!Array.isArray(value) || value.length < min || value.length > max) throw new Error(`${key} has the wrong length`);
  return value.map(parse);
}

function oneOf<T extends string>(raw: Raw, key: string, allowed: readonly T[]): T {
  if (!allowed.includes(raw[key] as T)) throw new Error(`${key} is not a known value`);
  return raw[key] as T;
}

/** Ids end up in web addresses, so only plain characters are allowed. */
function id(raw: Raw, key: string): string {
  const value = text(raw, key, 80);
  if (!/^[\w-]+$/.test(value)) throw new Error(`${key} has unexpected characters`);
  return value;
}

function parseQuiz(value: unknown): RecallQuiz {
  const raw = object(value, 'recallQuiz');
  const options = list(raw, 'options', 2, 5, (option) => text({option}, 'option', 200));
  const correctIndex = raw.correctIndex as number;
  if (!Number.isInteger(correctIndex) || !options[correctIndex]) throw new Error('correctIndex is out of range');
  return {question: text(raw, 'question', 300), options, correctIndex, explanation: text(raw, 'explanation', 500)};
}

function parseContent(value: unknown): CardContent {
  const raw = object(value, 'card');
  return {
    subtopic: text(raw, 'subtopic', 80),
    title: text(raw, 'title', 120),
    summary: text(raw, 'summary', 700),
    keyInsight: text(raw, 'keyInsight', 240),
    realWorldExample: text(raw, 'realWorldExample', 500),
    counterOrApplication: text(raw, 'counterOrApplication', 500),
    sourceAttribution: text(raw, 'sourceAttribution', 200),
    recallQuiz: parseQuiz(raw.recallQuiz),
  };
}

function parseInfo(raw: Raw): DeckInfo {
  return {
    title: text(raw, 'title', 120),
    subtitle: text(raw, 'subtitle', 200),
    authorOrDomain: text(raw, 'authorOrDomain', 160),
    category: oneOf(raw, 'category', CATEGORIES),
  };
}

const MIN_CARDS = 3;

/** An AI answer. Damaged cards are left out, as long as enough good ones remain to make a deck. */
export function parseDraft(value: unknown): DeckDraft {
  const raw = object(value, 'deck');
  const errors: unknown[] = [];
  const cards = list(raw, 'cards', 1, 10, (item) => {
    try {
      return parseContent(item);
    } catch (error) {
      errors.push(error);
      return null;
    }
  }).filter((card) => card !== null);
  if (errors.length && cards.length < MIN_CARDS) throw errors[0];
  return {...parseInfo(raw), cards};
}

function parseCard(value: unknown): IdeaCard {
  const raw = object(value, 'card');
  const readTimeSec = raw.readTimeSec;
  if (typeof readTimeSec !== 'number' || !(readTimeSec > 0 && readTimeSec < 3600)) throw new Error('readTimeSec is wrong');
  return {
    ...parseContent(raw),
    id: id(raw, 'id'),
    deckId: id(raw, 'deckId'),
    category: oneOf(raw, 'category', CATEGORIES),
    readTimeSec,
  };
}

function parseDeck(value: unknown): Deck {
  const raw = object(value, 'deck');
  return {
    ...parseInfo(raw),
    id: id(raw, 'id'),
    origin: oneOf(raw, 'origin', ORIGINS),
    ...(raw.pdfPageRange === undefined ? {} : {pdfPageRange: text(raw, 'pdfPageRange', 20)}),
    cards: list(raw, 'cards', 1, 10, parseCard),
  };
}

function parseSaved(value: unknown): SavedCard {
  const raw = object(value, 'saved card');
  if (typeof raw.note !== 'string' || typeof raw.savedAt !== 'number') throw new Error('saved card is damaged');
  return {
    card: parseCard(raw.card),
    stashIds: list(raw, 'stashIds', 0, 1000, (stashId) => id({stashId}, 'stashId')),
    note: raw.note,
    savedAt: raw.savedAt,
  };
}

export function parseLibrary(value: unknown): Library {
  const raw = object(value, 'library');
  return {
    stashes: list(raw, 'stashes', 0, 1000, (item) => {
      const stash = object(item, 'stash');
      return {id: id(stash, 'id'), name: text(stash, 'name', 60)};
    }),
    saved: list(raw, 'saved', 0, 100_000, parseSaved),
    decks: list(raw, 'decks', 0, 10_000, parseDeck),
  };
}
