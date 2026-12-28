import {buildDeck} from '../../shared/deck';
import type {Deck} from '../../shared/types';
import {parseDraft} from '../../shared/validate';
import {newId} from './library';

const CODE_KEY = 'mindstack:access:v1';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly needsCode = false,
  ) {
    super(message);
  }
}

export function setAccessCode(code: string) {
  try {
    localStorage.setItem(CODE_KEY, code.trim());
  } catch {
    throw new ApiError('This browser is blocking storage, so the code can’t be kept.');
  }
}

function accessCode(): string {
  try {
    // A header can only hold plain ASCII; anything else would make fetch fail before sending.
    return (localStorage.getItem(CODE_KEY) ?? '').replace(/[^\x20-\x7e]/g, '');
  } catch {
    return '';
  }
}

async function post(path: string, body: object): Promise<Response> {
  if (!navigator.onLine) throw new ApiError('You’re offline. This needs a connection; everything else still works.');
  let response: Response;
  try {
    response = await fetch(`/api/${path}`, {
      method: 'POST',
      headers: {'content-type': 'application/json', 'x-access-code': accessCode()},
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Couldn’t reach the server. Check your connection and try again.');
  }
  if (response.ok) return response;
  const detail = await response.json().catch(() => null);
  throw new ApiError(detail?.error ?? 'The server took too long or had a problem. Try again.', response.status === 401);
}

/** Ask for a deck, check the answer, and give it ids so it can be saved. */
async function requestDeck(path: string, body: object, extra: Pick<Deck, 'origin'> & Partial<Deck>): Promise<Deck> {
  const response = await post(path, body);
  let draft;
  try {
    draft = parseDraft(await response.json());
  } catch {
    throw new ApiError('The answer came back damaged. Try again.');
  }
  const {cards, ...info} = draft;
  return buildDeck({...info, ...extra, id: newId()}, cards);
}

export const generateDeck = (topic: string) => requestDeck('decks/generate', {topic}, {origin: 'ai_generated'});

export const distillText = (
  body: {title: string; text: string; wholeBook?: boolean},
  extra: Pick<Deck, 'origin'> & Partial<Deck>,
) => requestDeck('decks/distill', body, extra);

export const distillScan = (body: {title: string; images: string[]}, extra: Pick<Deck, 'origin'> & Partial<Deck>) =>
  requestDeck('decks/distill-scan', body, extra);

export interface Turn {
  question: string;
  answer: string;
}

export async function askDeeper(card: string, history: Turn[], question: string): Promise<string> {
  const response = await post('cards/deeper', {card, history: history.slice(-20), question});
  return ((await response.json()) as {answer: string}).answer;
}

export const fetchSpeech = async (text: string): Promise<Blob> => (await post('cards/audio', {text})).blob();
