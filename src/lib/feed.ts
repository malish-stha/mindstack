import type {IdeaCard} from '../../shared/types';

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
