import type {Deck, IdeaCard} from '../../shared/types';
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
export const DECK_BY_ID = new Map(DECKS.map((deck) => [deck.id, deck]));
