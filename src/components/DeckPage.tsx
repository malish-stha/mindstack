import {Check, ChevronLeft} from 'lucide-react';
import type {Deck} from '../../shared/types';
import {deleteDeck} from '../lib/library';
import {changeLibrary} from '../lib/libraryStore';
import {useHabit} from '../lib/store';
import {DeckCover} from './DeckCover';

export function DeckPage({deck}: {deck: Deck}) {
  const read = useHabit().readCardIdsToday;
  const minutes = Math.max(1, Math.round(deck.cards.reduce((sum, card) => sum + card.readTimeSec, 0) / 60));
  const remove = async () => {
    if (!confirm(`Delete "${deck.title}"? Cards you stashed from it stay in your stashes.`)) return;
    if (await changeLibrary((lib) => deleteDeck(lib, deck.id))) location.hash = '#/discover';
  };
  return (
    <div className="mx-auto max-w-5xl px-5 pt-1 pb-10 lg:px-10 lg:pt-6">
      <a href="#/discover" className="press -ml-1.5 inline-flex min-h-11 items-center gap-1 text-[15px] text-muted">
        <ChevronLeft size={20} aria-hidden="true" /> Discover
      </a>
      <div className="mt-2 lg:flex lg:gap-14">
        <header className="flex gap-5 lg:w-72 lg:shrink-0 lg:flex-col">
          <DeckCover deck={deck} className="w-32 shrink-0 self-start lg:w-full" />
          <div>
            <h1 className="text-[1.75rem] leading-[1.12] font-semibold tracking-tight">{deck.title}</h1>
            <p className="mt-2 text-[15px] leading-snug text-muted">{deck.authorOrDomain}</p>
            <p className="mt-1 text-[13px] text-muted">
              {deck.cards.length} cards, {minutes} min
              {deck.pdfPageRange ? `, from pages ${deck.pdfPageRange}` : ''}
            </p>
          </div>
        </header>
        <div className="mt-6 lg:mt-0 lg:flex-1">
          <p className="font-serif text-xl leading-snug text-balance">{deck.subtitle}</p>
          <a
            href={`#/focus/${deck.id}`}
            className="btn mt-5 w-full lg:w-auto"
          >
            Read this deck
          </a>
          <ol className="mt-6 divide-y divide-line border-y border-line">
            {deck.cards.map((card, i) => (
              <li key={card.id}>
                <a href={`#/focus/${deck.id}/${i + 1}`} className="press flex gap-4 py-4">
                  <span className="pt-0.5 font-mono text-sm text-muted tabular-nums">{i + 1}</span>
                  <span className="flex-1">
                    <span className="block font-serif text-lg leading-snug font-semibold">{card.title}</span>
                    <span className="mt-1 block text-[15px] leading-normal text-muted">{card.keyInsight}</span>
                  </span>
                  {read.includes(card.id) ? <Check size={20} role="img" aria-label="Read today" className="shrink-0 text-accent" /> : null}
                </a>
              </li>
            ))}
          </ol>
          {deck.origin === 'curated' ? null : (
            <button type="button" onClick={remove} className="btn-text mt-4">
              Delete this deck
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
