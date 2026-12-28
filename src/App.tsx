import {BookOpen, Bookmark, FileText, Flame, LibraryBig, Moon, Sun, WifiOff} from 'lucide-react';
import {useSyncExternalStore} from 'react';
import {DeckPage} from './components/DeckPage';
import {Discover} from './components/Discover';
import {Distill} from './components/Distill';
import {FocusFeed} from './components/FocusFeed';
import {InstallGuide} from './components/InstallGuide';
import {JobNotices} from './components/JobNotices';
import {Stashes} from './components/Stashes';
import {findDeck} from './data';
import {useLibrary, useStorageProblem} from './lib/libraryStore';
import {parseRoute, useHash, type Route} from './lib/route';
import {toggleTheme, useDark, useDay, useHabit} from './lib/store';

const TABS = [
  {href: '#/focus', label: 'Focus', icon: BookOpen, screens: ['focus']},
  {href: '#/discover', label: 'Discover', icon: LibraryBig, screens: ['discover', 'deck']},
  {href: '#/stashes', label: 'Stashes', icon: Bookmark, screens: ['stashes', 'review']},
  {href: '#/distill', label: 'Distill', icon: FileText, screens: ['distill']},
];

export default function App() {
  const hash = useHash();
  const route = parseRoute(hash);
  const library = useLibrary();
  const problem = useStorageProblem();
  const day = useDay();
  const daily = route.screen === 'focus' && !route.deckId;
  return (
    <div className="flex h-dvh flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
      <TopBar screen={route.screen} />
      <InstallGuide />
      {problem ? (
        <p role="alert" className="border-b border-line bg-surface px-5 py-2.5 text-[15px] leading-normal">
          Couldn’t reach this device’s storage, so your last change was not saved. Close Mindstack and open it again.
        </p>
      ) : null}
      <JobNotices hash={hash} />
      {/* A new key per address gives every screen a fresh scroll position. The daily feed also starts again each day. */}
      <main key={daily ? `${hash} ${day}` : hash} className="min-h-0 flex-1 overflow-y-auto">
        {library ? <Screen route={route} /> : null}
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

function Screen({route}: {route: Route}) {
  const library = useLibrary()!;
  if (route.screen === 'focus' || route.screen === 'review') return <FocusFeed route={route} />;
  if (route.screen === 'stashes') return <Stashes />;
  if (route.screen === 'distill') return <Distill />;
  const deck = route.screen === 'deck' ? findDeck(library, route.deckId) : undefined;
  return deck ? <DeckPage deck={deck} /> : <Discover />;
}

function subscribeOnline(listener: () => void) {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
}

function TopBar({screen}: {screen: string}) {
  const dark = useDark();
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine);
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
              className="flex min-h-11 min-w-11 items-center justify-center text-[15px] text-muted aria-[current]:font-semibold aria-[current]:text-primary"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4 font-mono text-sm tabular-nums lg:flex-1 lg:justify-end">
          {online ? null : (
            <span role="img" aria-label="Offline">
              <WifiOff size={18} aria-hidden="true" />
            </span>
          )}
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
