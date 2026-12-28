import {useEffect, useRef, useState} from 'react';
import type {IdeaCard} from '../../shared/types';
import {ALL_CARDS, DECK_BY_ID} from '../data';
import {dailyFeed} from '../lib/feed';
import {dayKey} from '../lib/habit';
import {getHabit, markRead, useHabit} from '../lib/store';
import {CoverThumb, DeckCover} from './DeckCover';

const READ_AFTER_MS = 4000;

export function FocusFeed({deckId, start}: {deckId?: string; start: number}) {
  const deck = deckId ? DECK_BY_ID.get(deckId) : undefined;
  // Fixed on opening, so cards never move while you read.
  const [cards] = useState(() => deck?.cards ?? dailyFeed(ALL_CARDS, dayKey(), getHabit().readCardIdsToday));
  const [active, setActive] = useState(0);
  const feed = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = feed.current!;
    root.children[Math.min(start, cards.length - 1)].scrollIntoView();
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting);
        if (seen) setActive([...root.children].indexOf(seen.target));
      },
      {root, threshold: 0.6},
    );
    for (const child of root.children) observer.observe(child);
    return () => observer.disconnect();
  }, [cards, start]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
      if (!step || event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const next = Math.min(cards.length, Math.max(0, active + step)); // cards.length is the end panel
      feed.current!.children[next].scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
      setActive(next); // don't wait for the scroll to land, or a quick second press is lost
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, cards]);

  useEffect(() => {
    const card = cards[active];
    if (!card) return;
    let timer = 0;
    const restart = () => {
      clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => markRead(card), READ_AFTER_MS);
    };
    restart();
    document.addEventListener('visibilitychange', restart);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', restart);
    };
  }, [active, cards]);

  return (
    <div
      ref={feed}
      tabIndex={0}
      role="region"
      aria-label={deck ? `${deck.title}, ${cards.length} cards` : `Today's feed, ${cards.length} cards`}
      className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain -outline-offset-2 [scrollbar-width:none]"
    >
      {cards.map((card, i) => (
        <FeedCard key={card.id} card={card} position={`${i + 1}/${cards.length}`} />
      ))}
      <FeedEnd deckId={deck?.id} />
    </div>
  );
}

function FeedCard({card, position}: {card: IdeaCard; position: string}) {
  const deck = DECK_BY_ID.get(card.deckId)!;
  return (
    <article
      aria-labelledby={card.id}
      className="mx-auto flex min-h-full max-w-7xl snap-start snap-always items-center px-5 py-4 lg:gap-20 lg:px-10"
    >
      <a href={`#/deck/${deck.id}`} tabIndex={-1} aria-hidden="true" className="press hidden w-72 shrink-0 lg:block">
        <DeckCover deck={deck} />
      </a>
      <div className="mx-auto w-full max-w-2xl lg:mx-0">
        <p className="flex justify-between gap-4 text-[13px] text-muted">
          <span>
            {card.category} · {card.subtopic} · {card.readTimeSec} sec
          </span>
          <span className="font-mono tabular-nums">{position}</span>
        </p>
        <h2 id={card.id} className="mt-2 text-4xl leading-[1.08] font-semibold tracking-tight lg:text-5xl">
          {card.title}
        </h2>
        <p className="mt-3 text-[17px] leading-[1.6]">{card.summary}</p>
        <p className="mt-4 border-y border-line py-3 font-serif text-xl leading-snug text-balance text-primary lg:text-2xl">
          {card.keyInsight}
        </p>
        <h3 className="mt-3.5 text-[15px] font-semibold">In real life</h3>
        <p className="mt-0.5 text-[15px] leading-[1.55] text-muted">{card.realWorldExample}</p>
        <h3 className="mt-3 text-[15px] font-semibold">
          {card.category === 'Dark Psychology' ? 'How to defend yourself' : 'How to use it'}
        </h3>
        <p className="mt-0.5 text-[15px] leading-[1.55] text-muted">{card.counterOrApplication}</p>
        <a href={`#/deck/${deck.id}`} className="press mt-3 flex min-h-11 items-center gap-3 text-[13px] leading-snug">
          <span className="lg:hidden">
            <CoverThumb deckId={deck.id} />
          </span>
          <span>
            <span className="block font-semibold">{deck.title}</span>
            <span className="text-muted">{card.sourceAttribution}</span>
          </span>
        </a>
      </div>
    </article>
  );
}

function FeedEnd({deckId}: {deckId?: string}) {
  const readToday = useHabit().readCardIdsToday.length;
  return (
    <section className="mx-auto flex min-h-full max-w-2xl snap-start snap-always flex-col justify-center px-5 py-4">
      <h2 className="text-4xl leading-tight font-semibold tracking-tight">
        {deckId ? 'That is the whole deck' : 'You have reached the end'}
      </h2>
      <p className="mt-3 leading-[1.65] text-muted">
        {readToday === 1 ? 'You read 1 card today.' : `You read ${readToday} cards today.`}{' '}
        {deckId ? 'Pick another deck, or stop here.' : 'A new order is waiting tomorrow.'}
      </p>
      <a
        href="#/discover"
        className="press mt-6 inline-flex min-h-12 items-center self-start rounded-md bg-primary px-6 font-semibold text-on-primary"
      >
        Browse decks
      </a>
    </section>
  );
}
