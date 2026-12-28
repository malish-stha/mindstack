import {useSyncExternalStore} from 'react';
import {MAX_SPEECH_CHARS} from '../../shared/limits';
import type {IdeaCard} from '../../shared/types';
import {ApiError, fetchSpeech} from './api';
import {notify, subscribe} from './store';

/** 0.05 s of silence, played inside the tap: iOS only allows later playback on a player the user has started. */
const SILENCE =
  'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
const KEEP = 10; // recordings kept in memory, about 2 MB each

interface Narration {
  card: IdeaCard;
  state: 'loading' | 'playing' | 'locked';
  error?: unknown; // why it is locked; kept while a new access code is tried
}

let now: Narration | null = null;
let player: HTMLAudioElement | undefined;
const recordings = new Map<string, string>();

function set(next: Narration | null) {
  now = next;
  notify();
}

export const useNarration = () => useSyncExternalStore(subscribe, () => now);

export function stopNarration() {
  if (!now) return;
  player?.pause();
  window.speechSynthesis?.cancel();
  set(null);
}

export function toggleNarration(card: IdeaCard) {
  const wasThis = now?.card === card;
  stopNarration();
  if (!wasThis) void narrate(card);
}

/** Try again after entering the access code. */
export function retryNarration() {
  if (now) void narrate(now.card, now.error);
}

const script = (card: IdeaCard) =>
  [card.title, card.summary, card.keyInsight, card.realWorldExample, card.counterOrApplication].join('\n\n');

/** Must be called straight from a tap, or iOS will not allow any sound. */
async function narrate(card: IdeaCard, error?: unknown) {
  const current: Narration = {card, state: 'loading', error};
  set(current);
  const text = script(card);
  player ??= new Audio();
  player.onended = null; // still set from the last card; the end of the silence must not stop this one
  player.src = recordings.get(card.id) ?? SILENCE;
  player.play().catch(() => {});
  // The phone's voice needs the tap too, in case it has to take over later.
  window.speechSynthesis?.speak(new SpeechSynthesisUtterance(''));

  try {
    if (!recordings.has(card.id)) {
      if (text.length > MAX_SPEECH_CHARS) throw new Error('Too long for one recording');
      const url = URL.createObjectURL(await fetchSpeech(text));
      recordings.set(card.id, url);
      for (const [id, old] of recordings) {
        if (recordings.size <= KEEP) break;
        recordings.delete(id);
        URL.revokeObjectURL(old);
      }
      if (now !== current) return; // swiped away while it was loading
      player.src = url;
      await player.play();
    }
    if (now !== current) return;
    player.onended = stopNarration;
    set({card, state: 'playing'});
  } catch (failure) {
    if (now !== current) return;
    if (failure instanceof ApiError && failure.needsCode) set({card, state: 'locked', error: failure});
    else speakOnDevice(card);
  }
}

/** The phone's own voice: free, works offline, and covers for a missing server or a used-up quota. */
export function speakOnDevice(card: IdeaCard) {
  if (!('speechSynthesis' in window)) return set(null);
  const speech = new SpeechSynthesisUtterance(script(card));
  speech.lang = 'en-US';
  const playing: Narration = {card, state: 'playing'};
  speech.onend = speech.onerror = () => {
    if (now === playing) set(null);
  };
  speechSynthesis.speak(speech);
  set(playing);
  // iOS can ignore speech without any error. Don't show Stop over silence.
  setTimeout(() => {
    if (now === playing && !speechSynthesis.speaking) stopNarration();
  }, 3000);
}
