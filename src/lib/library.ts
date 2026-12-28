import type {Deck, IdeaCard, Library, SavedCard} from '../../shared/types';

export const EMPTY_LIBRARY: Library = {
  stashes: [
    {id: 'defense', name: 'Dark Psychology Defense'},
    {id: 'models', name: 'Mental Models'},
    {id: 'power', name: 'Power & Strategy'},
  ],
  saved: [],
  decks: [],
};

// Not crypto.randomUUID: that is missing when a phone opens the dev server over plain http.
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const findSaved = (library: Library, cardId: string) => library.saved.find((s) => s.card.id === cardId);

export const findStash = (library: Library, name: string) => library.stashes.find((s) => s.name.toLowerCase() === name.toLowerCase());

/** Save a card's stashes and note. A card with neither is no longer saved. */
export function setSaved(library: Library, card: IdeaCard, change: Partial<Pick<SavedCard, 'stashIds' | 'note'>>): Library {
  const old = findSaved(library, card.id);
  const next = {card, stashIds: [], note: '', savedAt: Date.now(), ...old, ...change};
  const keep = next.stashIds.length > 0 || next.note.trim() !== '';
  if (!keep) return {...library, saved: library.saved.filter((s) => s !== old)};
  return {...library, saved: old ? library.saved.map((s) => (s === old ? next : s)) : [next, ...library.saved]};
}

export function toggleStash(library: Library, card: IdeaCard, stashId: string): Library {
  const ids = findSaved(library, card.id)?.stashIds ?? [];
  return setSaved(library, card, {stashIds: ids.includes(stashId) ? ids.filter((id) => id !== stashId) : [...ids, stashId]});
}

/** Make a stash and put the card in it. If the name is taken, use the existing stash. */
export function addToNewStash(library: Library, card: IdeaCard, name: string): Library {
  const taken = findStash(library, name);
  const stash = taken ?? {id: newId(), name};
  const ids = findSaved(library, card.id)?.stashIds ?? [];
  return setSaved(taken ? library : {...library, stashes: [...library.stashes, stash]}, card, {
    stashIds: ids.includes(stash.id) ? ids : [...ids, stash.id],
  });
}

/** Cards that were only in this stash go with it, unless they have a note. */
export function deleteStash(library: Library, stashId: string): Library {
  const stashes = library.stashes.filter((s) => s.id !== stashId);
  return library.saved
    .filter((s) => s.stashIds.includes(stashId))
    .reduce((lib, s) => toggleStash(lib, s.card, stashId), {...library, stashes});
}

export const addDeck = (library: Library, deck: Deck): Library => ({...library, decks: [deck, ...library.decks]});

export const deleteDeck = (library: Library, deckId: string): Library => ({
  ...library,
  decks: library.decks.filter((d) => d.id !== deckId),
});

export function searchSaved(saved: SavedCard[], query: string): SavedCard[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return saved.filter(({card, note}) => {
    const text = [card.title, card.summary, card.keyInsight, card.subtopic, card.category, card.sourceAttribution, note]
      .join(' ')
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
