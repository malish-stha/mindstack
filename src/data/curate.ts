import {buildDeck} from '../../shared/deck';
import type {CardContent, Deck, DeckInfo} from '../../shared/types';

export const curate = (info: DeckInfo & {id: string}, cards: CardContent[]): Deck =>
  buildDeck({...info, origin: 'curated'}, cards);
