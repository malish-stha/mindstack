import {useRef, useState} from 'react';
import type {SavedCard} from '../../shared/types';
import {makeBackup, mergeHabit, mergeLibrary, parseBackup, type Backup} from '../lib/backup';
import {deleteStash, searchSaved} from '../lib/library';
import {changeLibrary, loadLibrary, useLibrary} from '../lib/libraryStore';
import {dayKey} from '../lib/habit';
import {changeHabit, getHabit} from '../lib/store';
import {CoverThumb} from './DeckCover';
import {StashSheet} from './StashSheet';

export function Stashes() {
  const library = useLibrary()!;
  const [stashId, setStashId] = useState('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<SavedCard | null>(null);
  const stash = library.stashes.find((s) => s.id === stashId);
  const inStash = stash ? library.saved.filter((s) => s.stashIds.includes(stash.id)) : library.saved;
  const shown = searchSaved(inStash, query);

  const remove = () => {
    if (!stash) return;
    const lost = inStash.filter((s) => s.stashIds.length === 1 && !s.note.trim()).length;
    const warning = lost ? ` ${lost} saved only here will be removed too.` : '';
    if (confirm(`Delete the stash "${stash.name}"?${warning}`)) {
      setStashId('all');
      void changeLibrary((lib) => deleteStash(lib, stash.id));
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 pt-4 pb-10 lg:pt-8">
      <h1 className="text-4xl font-semibold tracking-tight lg:text-5xl">Stashes</h1>
      <div role="group" aria-label="Choose a stash" className="tabs mt-3">
        {[{id: 'all', name: 'Everything'}, ...library.stashes].map(({id, name}) => (
          <button key={id} type="button" aria-pressed={id === (stash?.id ?? 'all')} onClick={() => setStashId(id)} className="tab">
            {name}
          </button>
        ))}
      </div>
      {library.saved.length ? (
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search saved cards and notes"
          placeholder="Search cards and notes"
          className="field mt-5"
        />
      ) : null}
      {inStash.length ? (
        <a href={`#/review/${stash?.id ?? 'all'}`} className="btn mt-4 w-full">
          Review {inStash.length === 1 ? '1 card' : `${inStash.length} cards`}
        </a>
      ) : null}
      {shown.length ? (
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {shown.map((saved) => (
            <li key={saved.card.id}>
              <button type="button" onClick={() => setOpen(saved)} className="press flex w-full gap-4 py-4 text-left">
                <CoverThumb deckId={saved.card.deckId} />
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-lg leading-snug font-semibold">{saved.card.title}</span>
                  <span className="mt-1 block text-[15px] leading-normal text-muted">{saved.card.keyInsight}</span>
                  {saved.note ? <span className="mt-2 block text-[15px] leading-normal break-words whitespace-pre-wrap">{saved.note}</span> : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 leading-[1.65] text-muted">
          {query ? 'Nothing matches that search.' : 'Nothing here yet. Tap Stash on any card in Focus to keep it.'}
        </p>
      )}
      {stash ? (
        <button type="button" onClick={remove} className="btn-text mt-4">
          Delete this stash
        </button>
      ) : null}
      <BackupControls />
      {open ? <StashSheet card={open.card} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

function BackupControls() {
  const picker = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  const exportFile = async () => {
    const library = await loadLibrary();
    setMessage(library ? '' : 'Your saved cards couldn’t be read, so no backup was made. Try again, or close Mindstack and open it again.');
    if (!library) return;
    const json = makeBackup({habit: getHabit(), library});
    const file = new File([json], `mindstack-${dayKey()}.json`, {type: 'application/json'});
    // The share sheet is how an installed iPhone app saves to Files. Elsewhere, download it.
    if (navigator.canShare?.({files: [file]})) {
      try {
        await navigator.share({files: [file]});
        return;
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
      }
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  };

  const importFile = async (file: File) => {
    let backup: Backup;
    try {
      backup = parseBackup(await file.text());
    } catch (error) {
      console.error('Import failed', error);
      setMessage('That file is not a working Mindstack backup. Nothing was changed.');
      return;
    }
    if (!(await changeLibrary((lib) => mergeLibrary(lib, backup.library)))) return;
    changeHabit((habit) => mergeHabit(habit, backup.habit));
    setMessage(`Added the backup: ${backup.library.saved.length} saved cards and ${backup.library.decks.length} decks.`);
  };

  return (
    <section className="mt-10 border-t border-line pt-5">
      <h2 className="text-xl font-semibold">Backup</h2>
      <p className="mt-1 text-[15px] leading-normal text-muted">
        Everything lives on this device only. Export a file now and then, and keep it in iCloud or Files.
      </p>
      <div className="mt-3 flex gap-3">
        <button type="button" onClick={exportFile} className="btn-quiet flex-1">
          Export backup
        </button>
        <button type="button" onClick={() => picker.current!.click()} className="btn-quiet flex-1">
          Import backup
        </button>
      </div>
      <input
        ref={picker}
        type="file"
        accept=".json,application/json"
        aria-label="Backup file"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ''; // so picking the same file again still counts
          if (file) void importFile(file);
        }}
      />
      <p aria-live="polite" className="mt-3 text-[15px]">
        {message}
      </p>
    </section>
  );
}
