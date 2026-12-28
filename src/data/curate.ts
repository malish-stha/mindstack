import type {Deck, IdeaCard} from '../../shared/types';

type CardDraft = Omit<IdeaCard, 'id' | 'deckId' | 'category' | 'readTimeSec'>;
type DeckDraft = Omit<Deck, 'origin' | 'cards'>;

const WORDS_PER_SEC = 220 / 60;

/** Fill in the fields every curated card shares. Ids come from order, so only add cards at the end. */
export function curate(deck: DeckDraft, cards: CardDraft[]): Deck {
  return {
    ...deck,
    origin: 'curated',
    cards: cards.map((card, i) => {
      const text = [card.title, card.summary, card.keyInsight, card.realWorldExample, card.counterOrApplication];
      return {
        ...card,
        id: `${deck.id}-${i + 1}`,
        deckId: deck.id,
        category: deck.category,
        readTimeSec: Math.round(text.join(' ').split(/\s+/).length / WORDS_PER_SEC / 5) * 5,
      };
    }),
  };
}
