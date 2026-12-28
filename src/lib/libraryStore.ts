import {useSyncExternalStore} from 'react';
import type {Library} from '../../shared/types';
import {EMPTY_LIBRARY} from './library';
import {notify, subscribe} from './store';

const STORE = 'library';
const KEY = 'v1';

let library: Library | undefined; // undefined until it has loaded
let problem = false;

/**
 * Run `change` on the stored library inside one transaction, so two open tabs can't overwrite each other.
 * The database is opened each time because iOS drops idle connections when an app is in the background.
 */
function transact(change?: (library: Library) => Library): Promise<Library> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open('mindstack', 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const tx = db.transaction(STORE, change ? 'readwrite' : 'readonly');
      let result = EMPTY_LIBRARY;
      const reading = tx.objectStore(STORE).get(KEY);
      reading.onsuccess = () => {
        result = reading.result ?? EMPTY_LIBRARY;
        if (!change) return;
        result = change(result);
        tx.objectStore(STORE).put(result, KEY);
      };
      const finish = (done: () => void) => {
        db.close();
        done();
      };
      tx.oncomplete = () => finish(() => resolve(result));
      tx.onabort = () => finish(() => reject(tx.error));
    };
  });
}

/** Returns false, and shows a warning in the app, if the change could not be stored. */
export async function changeLibrary(change: (library: Library) => Library): Promise<boolean> {
  try {
    library = await transact(change);
    problem = false;
    void navigator.storage?.persist?.(); // ask the browser not to clear it when space is low
  } catch (error) {
    console.error('Saving failed', error);
    problem = true;
  }
  notify();
  return !problem;
}

/** Read the library from storage again. Returns nothing if that fails, so an empty stand-in is never taken for the real one. */
export async function loadLibrary(): Promise<Library | undefined> {
  let loaded: Library | undefined;
  try {
    loaded = await transact();
  } catch (error) {
    console.error('Loading failed', error);
  }
  problem = !loaded;
  library = loaded ?? library ?? EMPTY_LIBRARY;
  notify();
  return loaded;
}

export const useLibrary = () => useSyncExternalStore(subscribe, () => library);
export const useStorageProblem = () => useSyncExternalStore(subscribe, () => problem);
