import {X} from 'lucide-react';
import {ApiError} from '../lib/api';
import {clearJob, useJobs} from '../lib/jobs';

/** News about decks that finished or failed after you left the screen that started them. */
export function JobNotices({hash}: {hash: string}) {
  return Object.entries(useJobs()).map(([screen, {deck, error}]) => {
    if (screen === hash || !(deck || error)) return null;
    const reason = error instanceof ApiError ? error.message : 'Something went wrong.';
    return (
      <div key={screen} role={deck ? 'status' : 'alert'} className="flex items-center gap-3 border-b border-line bg-surface px-5 text-[15px] leading-normal">
        <p className="min-w-0 flex-1 py-2.5 break-words">{deck ? `“${deck.title}” is ready.` : `Your deck wasn’t made. ${reason}`}</p>
        <a
          href={deck ? `#/deck/${deck.id}` : screen}
          onClick={() => deck && clearJob(screen)}
          className="flex min-h-11 shrink-0 items-center font-semibold text-primary"
        >
          {deck ? 'Open it' : 'Go back'}
        </a>
        <button type="button" onClick={() => clearJob(screen)} aria-label="Hide message" className="press -mr-3 grid size-11 shrink-0 place-items-center">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
    );
  });
}
