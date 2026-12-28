import type {IdeaCard, Library} from '../../shared/types';
import {ALL_CARDS, findDeck} from '../data';
import type {Route} from './route';

export interface Feed {
  kind: 'daily' | 'deck' | 'stash';
  title: string;
  cards: IdeaCard[];
}

/** The cards for an address: one deck, one stash, or everything in today's order. */
export function openFeed(route: Extract<Route, {screen: 'focus' | 'review'}>, library: Library, today: string, readIds: string[]): Feed {
  if (route.screen === 'review') {
    const stash = library.stashes.find((s) => s.id === route.stashId);
    const saved = stash ? library.saved.filter((s) => s.stashIds.includes(stash.id)) : library.saved;
    return {kind: 'stash', title: stash?.name ?? 'Everything you saved', cards: saved.map((s) => s.card)};
  }
  const deck = route.deckId ? findDeck(library, route.deckId) : undefined;
  if (deck) return {kind: 'deck', title: deck.title, cards: deck.cards};
  const cards = [...ALL_CARDS, ...library.decks.flatMap((d) => d.cards)];
  return {kind: 'daily', title: 'Today’s feed', cards: dailyFeed(cards, today, readIds)};
}

/** Shuffle that gives the same order all day and a new one tomorrow. Cards already read go last. */
export function dailyFeed(cards: IdeaCard[], today: string, readIds: string[]): IdeaCard[] {
  const shuffled = cards
    .map((card) => ({card, rank: hash(today + card.id)}))
    .sort((a, b) => a.rank - b.rank)
    .map(({card}) => card);
  const read = new Set(readIds);
  return [...shuffled.filter((c) => !read.has(c.id)), ...shuffled.filter((c) => read.has(c.id))];
}

/** 32-bit FNV-1a with a final mix, so similar ids don't sort next to each other. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  return (h ^ (h >>> 13)) >>> 0;
}
