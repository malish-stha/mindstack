import type {Deck, IdeaCard, Library} from '../../shared/types';
import {focus} from './focus';
import {history} from './history';
import {influence} from './influence';
import {negotiation} from './negotiation';
import {power} from './power';
import {stoicism} from './stoicism';
import {thinking} from './thinking';
import {wealth} from './wealth';

export const DECKS: Deck[] = [influence, power, thinking, negotiation, stoicism, focus, wealth, history];
export const ALL_CARDS: IdeaCard[] = DECKS.flatMap((deck) => deck.cards);

/** Built-in decks come first, so an imported deck can never take a built-in one's place. */
export const findDeck = (library: Library, id: string): Deck | undefined =>
  DECKS.find((deck) => deck.id === id) ?? library.decks.find((deck) => deck.id === id);
