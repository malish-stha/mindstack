import {useState} from 'react';
import {CATEGORIES} from '../../shared/types';
import {DECKS} from '../data';
import {useHabit} from '../lib/store';
import {DeckCover} from './DeckCover';

const FILTERS = ['All', ...CATEGORIES] as const;

export function Discover() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const decks = filter === 'All' ? DECKS : DECKS.filter((deck) => deck.category === filter);
  return (
    <div className="mx-auto max-w-7xl px-5 pt-4 pb-10 lg:px-10 lg:pt-8">
      <h1 className="text-4xl font-semibold tracking-tight lg:text-5xl">Discover</h1>
      <HabitStrip />
      <div role="group" aria-label="Filter by subject" className="-mx-5 mt-4 flex gap-6 overflow-x-auto px-5 [scrollbar-width:none]">
        {FILTERS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className="min-h-11 min-w-11 shrink-0 border-b-2 border-transparent text-[15px] text-muted -outline-offset-2 aria-pressed:border-primary aria-pressed:font-semibold aria-pressed:text-foreground"
          >
            {name}
          </button>
        ))}
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-10">
        {decks.map((deck) => (
          <li key={deck.id}>
            <a href={`#/deck/${deck.id}`} aria-label={deck.title} className="press block">
              <DeckCover deck={deck} />
              <p className="mt-2.5 text-[15px] leading-snug">{deck.subtitle}</p>
              <p className="mt-1 text-[13px] text-muted">{deck.cards.length} cards</p>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HabitStrip() {
  const {readCardIdsToday, dailyGoal, currentStreak, longestStreak, totalCardsRead, totalReadSec} = useHabit();
  const read = readCardIdsToday.length;
  const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
  return (
    <section aria-label="Your progress" className="mt-4 rounded-md border border-line bg-surface p-4 lg:max-w-xl">
      <div className="flex items-baseline justify-between">
        <p className="font-semibold">{read >= dailyGoal ? 'Goal reached for today' : 'Today'}</p>
        <p className="font-mono text-sm tabular-nums">
          {read} of {dailyGoal} cards
        </p>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className="h-full w-full origin-left rounded-full bg-accent transition-transform duration-200"
          style={{transform: `scaleX(${Math.min(1, read / dailyGoal)})`}}
        />
      </div>
      <p className="mt-3 text-[13px] text-muted">
        {totalCardsRead === 0
          ? 'Read a card to start your streak.'
          : `Streak ${days(currentStreak)}, best ${days(longestStreak)}. About ${Math.ceil(totalReadSec / 60)} min spent reading, not scrolling.`}
      </p>
    </section>
  );
}
