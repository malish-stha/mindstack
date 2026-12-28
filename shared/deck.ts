import type {CardContent, Deck} from './types.js';

const WORDS_PER_SEC = 220 / 60;

/** Give a deck's cards their ids, category and reading time. Ids come from order, so only add cards at the end. */
export function buildDeck(info: Omit<Deck, 'cards'>, cards: CardContent[]): Deck {
  return {
    ...info,
    cards: cards.map((card, i) => {
      const text = [card.title, card.summary, card.keyInsight, card.realWorldExample, card.counterOrApplication];
      return {
        ...card,
        id: `${info.id}-${i + 1}`,
        deckId: info.id,
        category: info.category,
        readTimeSec: Math.max(5, Math.round(text.join(' ').split(/\s+/).length / WORDS_PER_SEC / 5) * 5),
      };
    }),
  };
}
