import {Bookmark, Brain, LoaderCircle, MessageCircle, Square, Volume2, type LucideIcon} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {IdeaCard} from '../../shared/types';
import {findDeck} from '../data';
import {openFeed, type Feed} from '../lib/feed';
import {dayKey} from '../lib/habit';
import {findSaved} from '../lib/library';
import {useLibrary} from '../lib/libraryStore';
import {speakOnDevice, retryNarration, stopNarration, toggleNarration, useNarration} from '../lib/narrate';
import type {Route} from '../lib/route';
import {getHabit, markRead, useHabit} from '../lib/store';
import {AiError} from './AiError';
import {CoverThumb, DeckCover} from './DeckCover';
import {DeeperSheet} from './DeeperSheet';
import {QuizSheet} from './QuizSheet';
import {Sheet} from './Sheet';
import {StashSheet} from './StashSheet';

const READ_AFTER_MS = 4000;
const SHEETS = {stash: StashSheet, recall: QuizSheet, deeper: DeeperSheet};

export function FocusFeed({route}: {route: Extract<Route, {screen: 'focus' | 'review'}>}) {
  const library = useLibrary()!;
  // Fixed on opening, so cards never move while you read.
  const [{kind, title, cards}] = useState(() => openFeed(route, library, dayKey(), getHabit().readCardIdsToday));
  const [start] = useState(route.start);
  const [active, setActive] = useState(0);
  const [sheet, setSheet] = useState<{name: keyof typeof SHEETS; card: IdeaCard} | null>(null);
  const feed = useRef<HTMLDivElement>(null);
  const OpenedSheet = sheet ? SHEETS[sheet.name] : null;

  useEffect(() => {
    const root = feed.current!;
    root.children[Math.max(0, Math.min(start, cards.length - 1))].scrollIntoView();
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting);
        if (seen) setActive([...root.children].indexOf(seen.target));
      },
      {root, rootMargin: '-50% 0px'}, // the card at the middle of the screen, however tall it is
    );
    for (const child of root.children) observer.observe(child);
    return () => observer.disconnect();
  }, [cards, start]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
      if (!step || document.querySelector('dialog[open]') || event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const next = Math.min(cards.length, Math.max(0, active + step)); // cards.length is the end panel
      feed.current!.children[next].scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
      setActive(next); // don't wait for the scroll to land, or a quick second press is lost
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, cards]);

  useEffect(() => stopNarration, [active]);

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
    <>
      <div
        ref={feed}
        tabIndex={0}
        role="region"
        aria-label={`${title}, ${cards.length === 1 ? '1 card' : `${cards.length} cards`}`}
        className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain -outline-offset-2 [scrollbar-width:none]"
      >
        {cards.map((card, i) => (
          <FeedCard key={card.id} card={card} position={`${i + 1}/${cards.length}`} open={(name) => setSheet({name, card})} />
        ))}
        <FeedEnd kind={kind} />
      </div>
      {sheet && OpenedSheet ? <OpenedSheet card={sheet.card} onClose={() => setSheet(null)} /> : null}
      <VoiceSheet />
    </>
  );
}

function FeedCard({card, position, open}: {card: IdeaCard; position: string; open: (name: keyof typeof SHEETS) => void}) {
  const deck = findDeck(useLibrary()!, card.deckId); // missing for a stashed card whose deck was deleted
  const source = (
    <>
      <span className="lg:hidden">
        <CoverThumb deckId={card.deckId} />
      </span>
      <span>
        {deck ? <span className="block font-semibold">{deck.title}</span> : null}
        <span className="text-muted">{card.sourceAttribution}</span>
      </span>
    </>
  );
  const sourceStyle = 'mt-3 flex min-h-11 items-center gap-3 text-[13px] leading-snug';
  return (
    <article
      aria-labelledby={card.id}
      className="mx-auto flex min-h-full max-w-7xl snap-start snap-always items-center px-5 py-3 lg:gap-20 lg:px-10"
    >
      {deck ? (
        <a href={`#/deck/${deck.id}`} tabIndex={-1} aria-hidden="true" className="press hidden w-72 shrink-0 lg:block">
          <DeckCover deck={deck} />
        </a>
      ) : null}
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
        {deck ? (
          <a href={`#/deck/${deck.id}`} className={`press ${sourceStyle}`}>
            {source}
          </a>
        ) : (
          <p className={sourceStyle}>{source}</p>
        )}
        <CardActions card={card} open={open} />
      </div>
    </article>
  );
}

function CardActions({card, open}: {card: IdeaCard; open: (name: keyof typeof SHEETS) => void}) {
  const saved = findSaved(useLibrary()!, card.id) !== undefined;
  const recalled = useHabit().quizPassedIds.includes(card.id);
  const narration = useNarration();
  const voice = narration?.card === card && narration.state !== 'locked' ? narration.state : null;
  return (
    <div className="mt-2 grid grid-cols-4 border-t border-line pt-1 lg:max-w-md">
      <Action icon={Bookmark} label={saved ? 'Stashed' : 'Stash'} on={saved} onClick={() => open('stash')} />
      <Action
        icon={!voice ? Volume2 : voice === 'playing' ? Square : LoaderCircle}
        label={!voice ? 'Listen' : voice === 'playing' ? 'Stop' : 'Loading'}
        on={voice !== null}
        onClick={() => toggleNarration(card)}
      />
      <Action icon={MessageCircle} label="Go deeper" onClick={() => open('deeper')} />
      <Action icon={Brain} label={recalled ? 'Recalled' : 'Recall'} on={recalled} onClick={() => open('recall')} />
    </div>
  );
}

/** Listen needs the access code. Stays open while a new code is tried. */
function VoiceSheet() {
  const narration = useNarration();
  if (!narration?.error) return null;
  return (
    <Sheet title="Listen" onClose={stopNarration}>
      <AiError error={narration.error} onRetry={retryNarration} />
      <button type="button" onClick={() => speakOnDevice(narration.card)} className="btn-text mt-2">
        Use the phone’s voice
      </button>
    </Sheet>
  );
}

function Action({icon: Icon, label, on = false, onClick}: {icon: LucideIcon; label: string; on?: boolean; onClick: () => void}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`press flex min-h-12 flex-col items-center justify-center gap-0.5 text-xs ${on ? 'font-semibold text-accent' : 'text-muted'}`}
    >
      <Icon size={21} fill={on && Icon === Bookmark ? 'currentColor' : 'none'} aria-hidden="true" />
      {label}
    </button>
  );
}

const ENDINGS: Record<Feed['kind'], {title: string; next: string; href: string; link: string}> = {
  daily: {title: 'You have reached the end', next: 'A new order is waiting tomorrow.', href: '#/discover', link: 'Browse decks'},
  deck: {title: 'That is the whole deck', next: 'Pick another deck, or stop here.', href: '#/discover', link: 'Browse decks'},
  stash: {title: 'That is everything here', next: 'Come back to it in a few days.', href: '#/stashes', link: 'Back to stashes'},
};

function FeedEnd({kind}: {kind: Feed['kind']}) {
  const readToday = useHabit().readCardIdsToday.length;
  const {title, next, href, link} = ENDINGS[kind];
  return (
    <section className="mx-auto flex min-h-full max-w-2xl snap-start snap-always flex-col justify-center px-5 py-4">
      <h2 className="text-4xl leading-tight font-semibold tracking-tight">{title}</h2>
      <p className="mt-3 leading-[1.65] text-muted">
        {readToday === 1 ? 'You read 1 card today.' : `You read ${readToday} cards today.`} {next}
      </p>
      <a href={href} className="btn mt-6 self-start">
        {link}
      </a>
    </section>
  );
}
