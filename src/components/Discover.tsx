import {useState, type FormEvent} from 'react';
import {CATEGORIES, type Deck} from '../../shared/types';
import {DECKS} from '../data';
import {generateDeck} from '../lib/api';
import {addDeck} from '../lib/library';
import {changeLibrary, useLibrary} from '../lib/libraryStore';
import {useHabit} from '../lib/store';
import {AiError} from './AiError';
import {DeckCover} from './DeckCover';

const FILTERS = ['All', ...CATEGORIES] as const;

export function Discover() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const inFilter = (deck: Deck) => filter === 'All' || deck.category === filter;
  const yours = useLibrary()!.decks.filter(inFilter);
  return (
    <div className="mx-auto max-w-7xl px-5 pt-4 pb-10 lg:px-10 lg:pt-8">
      <h1 className="text-4xl font-semibold tracking-tight lg:text-5xl">Discover</h1>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <TopicForm />
        <HabitStrip />
      </div>
      <div role="group" aria-label="Filter by subject" className="tabs mt-4">
        {FILTERS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className="tab"
          >
            {name}
          </button>
        ))}
      </div>
      {yours.length ? (
        <>
          <Shelf title="Made by you" decks={yours} />
          <Shelf title="Built in" decks={DECKS.filter(inFilter)} />
        </>
      ) : (
        <Shelf decks={DECKS.filter(inFilter)} />
      )}
    </div>
  );
}

function Shelf({title, decks}: {title?: string; decks: Deck[]}) {
  return (
    <section aria-label={title ?? 'Decks'} className="mt-6">
      {title ? <h2 className="mb-3 text-2xl font-semibold">{title}</h2> : null}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-10">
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
    </section>
  );
}

function TopicForm() {
  const [topic, setTopic] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const make = async () => {
    const clean = topic.trim();
    if (!clean || busy) return;
    setBusy(true);
    setError(null);
    try {
      const deck = await generateDeck(clean);
      if (await changeLibrary((lib) => addDeck(lib, deck))) location.hash = `#/deck/${deck.id}`;
    } catch (failure) {
      setError(failure);
    }
    setBusy(false);
  };

  return (
    <section aria-label="Make a deck" className="rounded-md border border-line bg-surface p-4">
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          void make();
        }}
      >
        <label>
          <span className="font-semibold">Any book or topic</span>
          <input
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            maxLength={200}
            placeholder="Atomic Habits, black holes, chess"
            className="field mt-1.5"
          />
        </label>
        <button type="submit" disabled={busy} className="btn mt-3 w-full">
          {busy ? 'Writing 5 cards…' : 'Make a deck'}
        </button>
      </form>
      {error ? <AiError error={error} onRetry={make} /> : null}
    </section>
  );
}

function HabitStrip() {
  const {readCardIdsToday, dailyGoal, currentStreak, longestStreak, totalCardsRead, totalReadSec, quizPassedIds} = useHabit();
  const read = readCardIdsToday.length;
  const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
  return (
    <section aria-label="Your progress" className="rounded-md border border-line bg-surface p-4">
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
          : `Streak ${days(currentStreak)}, best ${days(longestStreak)}. About ${Math.ceil(totalReadSec / 60)} min spent reading, not scrolling. Ideas recalled: ${quizPassedIds.length}.`}
      </p>
    </section>
  );
}
