import {Share, X} from 'lucide-react';
import {useState} from 'react';
import {Sheet} from './Sheet';

// Only iPhone and iPad Safari have `standalone`: false in a tab, true when opened from the Home Screen.
const inSafariTab = 'standalone' in navigator && navigator.standalone === false;

/** Shown before you start, because Safari and the Home Screen app keep separate data. */
export function InstallGuide() {
  const [hidden, setHidden] = useState(!inSafariTab);
  const [open, setOpen] = useState(false);
  if (hidden) return null;
  return (
    <>
      <div className="flex items-center border-b border-line bg-surface pl-5">
        <button type="button" onClick={() => setOpen(true)} className="min-h-11 flex-1 text-left text-[15px] font-semibold text-primary">
          Add Mindstack to your iPhone
        </button>
        <button type="button" onClick={() => setHidden(true)} aria-label="Hide" className="grid size-11 place-items-center text-muted">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {open ? (
        <Sheet title="Add to your iPhone" onClose={() => setOpen(false)}>
          <ol className="mt-3 list-decimal space-y-3 pl-5 leading-[1.6]">
            <li>
              Tap Share <Share size={18} className="inline align-text-bottom" aria-hidden="true" /> in Safari. If you don’t see it, tap the
              three dots first.
            </li>
            <li>Choose Add to Home Screen, then tap Add.</li>
          </ol>
          <p className="mt-4 text-[15px] leading-normal text-muted">
            Do this before you save anything. The Home Screen app keeps its own data, so stashes made here in Safari won’t appear there
            unless you export a backup and import it.
          </p>
        </Sheet>
      ) : null}
    </>
  );
}
