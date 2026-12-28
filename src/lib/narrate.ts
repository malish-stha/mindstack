import {useSyncExternalStore} from 'react';
import {MAX_SPEECH_CHARS} from '../../shared/limits';
import type {IdeaCard} from '../../shared/types';
import {fetchSpeech} from './api';
import {notify, subscribe} from './store';

/** 0.05 s of silence, played inside the tap: iOS only allows later playback on a player the user has started. */
const SILENCE =
  'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
const KEEP = 10; // recordings kept in memory, about 2 MB each

interface Narration {
  cardId: string;
  playing: boolean; // false while the voice is loading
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

export async function toggleNarration(card: IdeaCard) {
  const wasThis = now?.cardId === card.id;
  stopNarration();
  if (wasThis) return;

  const current: Narration = {cardId: card.id, playing: false};
  set(current);
  const text = [card.title, card.summary, card.keyInsight, card.realWorldExample, card.counterOrApplication].join('\n\n');
  player ??= new Audio();
  player.src = recordings.get(card.id) ?? SILENCE;
  player.play().catch(() => {});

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
    set({...current, playing: true});
  } catch {
    if (now === current) speakOnDevice(current, text);
  }
}

/** The phone's own voice: free, works offline, and covers for a missing server or a used-up quota. */
function speakOnDevice(current: Narration, text: string) {
  if (!('speechSynthesis' in window)) return set(null);
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = 'en-US';
  const playing = {...current, playing: true};
  speech.onend = speech.onerror = () => {
    if (now === playing) set(null);
  };
  speechSynthesis.speak(speech);
  set(playing);
}
