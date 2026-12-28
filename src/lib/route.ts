import {useSyncExternalStore} from 'react';

export type Route =
  | {screen: 'focus'; deckId?: string; start: number}
  | {screen: 'review'; stashId: string; start: number}
  | {screen: 'deck'; deckId: string}
  | {screen: 'discover' | 'stashes' | 'distill'};

/**
 * `#/focus`, `#/focus/power/3` (third card), `#/review/models`, `#/deck/power`,
 * `#/discover`, `#/stashes`, `#/distill`. Anything else opens Focus.
 */
export function parseRoute(hash: string): Route {
  const [screen, id, card] = hash.replace(/^#\/?/, '').split('/');
  const start = Math.max(0, (parseInt(card, 10) || 1) - 1);
  if (screen === 'discover' || screen === 'stashes' || screen === 'distill') return {screen};
  if (screen === 'deck' && id) return {screen, deckId: id};
  if (screen === 'review' && id) return {screen, stashId: id, start};
  return {screen: 'focus', deckId: id || undefined, start};
}

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

export const useHash = () => useSyncExternalStore(subscribe, () => location.hash);
