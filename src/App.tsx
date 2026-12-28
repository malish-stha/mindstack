import {BookOpen, Flame, LibraryBig, Moon, Sun} from 'lucide-react';
import {DeckPage} from './components/DeckPage';
import {Discover} from './components/Discover';
import {FocusFeed} from './components/FocusFeed';
import {DECK_BY_ID} from './data';
import {parseRoute, useHash} from './lib/route';
import {toggleTheme, useDark, useHabit} from './lib/store';

const TABS = [
  {href: '#/focus', label: 'Focus', icon: BookOpen, screens: ['focus']},
  {href: '#/discover', label: 'Discover', icon: LibraryBig, screens: ['discover', 'deck']},
];

export default function App() {
  const hash = useHash();
  const route = parseRoute(hash);
  const deck = route.screen === 'deck' ? DECK_BY_ID.get(route.deckId) : undefined;
  return (
    <div className="flex h-dvh flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
      <TopBar screen={route.screen} />
      {/* A new key per address gives every screen a fresh scroll position. */}
      <main key={hash} className="min-h-0 flex-1 overflow-y-auto">
        {route.screen === 'focus' ? (
          <FocusFeed deckId={route.deckId} start={route.start} />
        ) : deck ? (
          <DeckPage deck={deck} />
        ) : (
          <Discover />
        )}
      </main>
      <nav aria-label="Main" className="flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        {TABS.map(({href, label, icon: Icon, screens}) => (
          <a
            key={href}
            href={href}
            aria-current={screens.includes(route.screen) ? 'page' : undefined}
            className="press flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs text-muted -outline-offset-2 aria-[current]:font-semibold aria-[current]:text-primary"
          >
            <Icon size={22} aria-hidden="true" />
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}

function TopBar({screen}: {screen: string}) {
  const dark = useDark();
  const {readCardIdsToday, dailyGoal, currentStreak} = useHabit();
  const read = readCardIdsToday.length;
  return (
    <header className="border-b border-line pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-5 lg:h-16 lg:px-10">
        <a href="#/focus" className="flex min-h-11 items-center font-serif text-xl font-semibold tracking-tight lg:flex-1">
          Mindstack
        </a>
        <nav aria-label="Main" className="hidden gap-8 lg:flex">
          {TABS.map(({href, label, screens}) => (
            <a
              key={href}
              href={href}
              aria-current={screens.includes(screen) ? 'page' : undefined}
              className="flex min-h-11 items-center text-[15px] text-muted aria-[current]:font-semibold aria-[current]:text-primary"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4 font-mono text-sm tabular-nums lg:flex-1 lg:justify-end">
          <span role="img" aria-label={`${read} of ${dailyGoal} cards read today`}>
            {read}/{dailyGoal}
          </span>
          <span role="img" aria-label={`Streak: ${currentStreak}`} className="flex items-center gap-1 text-accent">
            <Flame size={18} aria-hidden="true" />
            {currentStreak}
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light theme' : 'Switch to Night Reader'}
            className="press -mr-3 grid size-11 place-items-center text-foreground"
          >
            {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
