import {Check, Plus} from 'lucide-react';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import type {IdeaCard} from '../../shared/types';
import {addToNewStash, findSaved, setSaved, toggleStash} from '../lib/library';
import {changeLibrary, useLibrary} from '../lib/libraryStore';
import {Sheet} from './Sheet';

export function StashSheet({card, onClose}: {card: IdeaCard; onClose: () => void}) {
  const library = useLibrary()!;
  const stashIds = findSaved(library, card.id)?.stashIds ?? [];
  const [name, setName] = useState('');

  const create = async (event: FormEvent) => {
    event.preventDefault();
    const clean = name.trim();
    if (clean && (await changeLibrary((lib) => addToNewStash(lib, card, clean)))) setName('');
  };

  return (
    <Sheet title="Stash this card" onClose={onClose}>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {library.stashes.map((stash) => {
          const on = stashIds.includes(stash.id);
          return (
            <li key={stash.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => changeLibrary((lib) => toggleStash(lib, card, stash.id))}
                className="flex min-h-12 w-full items-center justify-between gap-3 text-left"
              >
                {stash.name}
                <span className={`grid size-6 shrink-0 place-items-center rounded-sm border ${on ? 'border-primary bg-primary text-on-primary' : 'border-muted'}`}>
                  {on ? <Check size={16} aria-hidden="true" /> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <form onSubmit={create} className="mt-3 flex gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          aria-label="New stash name"
          placeholder="New stash"
          className="field"
        />
        <button type="submit" aria-label="Create stash" className="btn-quiet px-3">
          <Plus size={20} aria-hidden="true" />
        </button>
      </form>
      <NoteField card={card} initial={findSaved(library, card.id)?.note ?? ''} />
    </Sheet>
  );
}

/** Saves shortly after you stop typing, and straight away when the sheet closes or the app goes to the background. A failed save is tried again. */
function NoteField({card, initial}: {card: IdeaCard; initial: string}) {
  const [note, setNote] = useState(initial);
  const unsaved = useRef<string | null>(null);

  useEffect(() => {
    const save = async () => {
      const text = unsaved.current;
      if (text === null) return;
      unsaved.current = null;
      const saved = await changeLibrary((lib) => setSaved(lib, card, {note: text}));
      if (!saved) unsaved.current ??= text; // unless something newer was typed meanwhile
    };
    const timer = setInterval(save, 600);
    document.addEventListener('visibilitychange', save);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', save);
      void save();
    };
  }, [card]);

  return (
    <label className="mt-5 block">
      <span className="font-semibold">Your note</span>
      <textarea
        value={note}
        onChange={(event) => {
          setNote(event.target.value);
          unsaved.current = event.target.value;
        }}
        rows={3}
        placeholder="Where have you seen this?"
        className="field mt-1.5 block resize-y"
      />
    </label>
  );
}
