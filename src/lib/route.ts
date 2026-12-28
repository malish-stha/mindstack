import {useSyncExternalStore} from 'react';

export type Route =
  | {screen: 'focus'; deckId?: string; start: number}
  | {screen: 'discover'}
  | {screen: 'deck'; deckId: string};

/** `#/focus`, `#/focus/power/3` (third card), `#/discover`, `#/deck/power`. Anything else opens Focus. */
export function parseRoute(hash: string): Route {
  const [screen, deckId, card] = hash.replace(/^#\/?/, '').split('/');
  if (screen === 'discover') return {screen};
  if (screen === 'deck' && deckId) return {screen, deckId};
  return {screen: 'focus', deckId: deckId || undefined, start: Math.max(0, (parseInt(card, 10) || 1) - 1)};
}

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

export const useHash = () => useSyncExternalStore(subscribe, () => location.hash);
