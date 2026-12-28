import {useSyncExternalStore} from 'react';
import type {Deck} from '../../shared/types';
import {addDeck} from './library';
import {changeLibrary} from './libraryStore';
import {notify, subscribe} from './store';

/** A deck being made. Kept outside the screens, so it carries on, and can report back, after you leave. */
export interface Job {
  step: string; // what it is doing; empty once it has finished or failed
  error?: unknown;
  deck?: Deck; // finished while you were on another screen
  retry: () => void;
}

type Work = (setStep: (step: string) => void) => Promise<Deck>;

let jobs: Record<string, Job> = {}; // at most one per screen, by its address

export const useJobs = () => useSyncExternalStore(subscribe, () => jobs);

export function clearJob(screen: string) {
  const {[screen]: _, ...rest} = jobs;
  jobs = rest;
  notify();
}

/** Make a deck and save it. Opens it only if you are still on `screen`; otherwise JobNotices tells you. */
export async function runJob(screen: string, work: Work) {
  if (jobs[screen]?.step) return;
  const update = (job: Partial<Job>) => {
    jobs = {...jobs, [screen]: {step: '', retry: () => void runJob(screen, work), ...job}};
    notify();
  };
  update({step: 'Starting…'});
  try {
    const deck = await work((step) => update({step}));
    const saved = await changeLibrary((lib) => addDeck(lib, deck));
    if (saved && location.hash !== screen) return update({deck});
    clearJob(screen); // if saving failed, the app is already showing the storage warning
    if (saved) location.hash = `#/deck/${deck.id}`;
  } catch (error) {
    console.error('Making a deck failed', error);
    update({error});
  }
}
