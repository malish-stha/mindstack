import type {AddressInfo} from 'node:net';
import {afterEach, expect, test, vi} from 'vitest';
import {DECKS} from '../src/data';
import {createApp} from './app';
import type {Model} from './gemini';

const CODE = 'a-long-enough-access-code';
const model = {
  writeDeck: vi.fn<Model['writeDeck']>(async () => DECKS[0]),
  answer: vi.fn<Model['answer']>(async () => 'Because.'),
  speak: vi.fn<Model['speak']>(async () => Buffer.from('RIFF')),
};
let close = () => {};

async function call(path: string, body: unknown, headers: Record<string, string> = {}, getModel?: () => Model) {
  const server = createApp(getModel ?? (() => model)).listen(0);
  close = () => server.close();
  await new Promise((resolve) => server.once('listening', resolve));
  return fetch(`http://localhost:${(server.address() as AddressInfo).port}${path}`, {
    method: 'POST',
    headers: {'content-type': 'application/json', ...headers},
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

afterEach(() => {
  close();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

test('production refuses to run without a proper access code', async () => {
  for (const env of [{NODE_ENV: 'production'}, {VERCEL: '1'}, {ACCESS_CODE: 'short'}]) {
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    expect((await call('/api/decks/generate', {topic: 'x'})).status, JSON.stringify(env)).toBe(503);
    close();
    vi.unstubAllEnvs();
  }
  expect(model.writeDeck).not.toHaveBeenCalled();
});

test('every route needs the right code', async () => {
  vi.stubEnv('ACCESS_CODE', CODE);
  for (const path of ['decks/generate', 'decks/distill', 'decks/distill-scan', 'cards/deeper', 'cards/audio', 'nope']) {
    expect((await call(`/api/${path}`, {})).status, path).toBe(401);
    close();
    expect((await call(`/api/${path}`, {}, {'x-access-code': `${CODE}!`})).status, path).toBe(401);
    close();
  }
  expect((await call('/api/decks/generate', {topic: 'Habits'}, {'x-access-code': CODE})).status).toBe(200);
});

test('a deck is checked and stripped of unknown fields', async () => {
  const res = await call('/api/decks/generate', {topic: 'Habits'});
  const deck = (await res.json()) as object;
  expect(deck).toMatchObject({title: DECKS[0].title});
  expect(deck).not.toHaveProperty('id');
  expect(model.writeDeck.mock.calls[0][0]).toContain('Habits');
});

test('a bad answer from the model is an error, not a broken deck', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  model.writeDeck.mockResolvedValueOnce({title: 'Half a deck'});
  expect((await call('/api/decks/generate', {topic: 'x'})).status).toBe(502);
});

test('bad requests are refused before the model is called', async () => {
  const cases: [string, unknown, number][] = [
    ['/api/decks/generate', {}, 400],
    ['/api/decks/generate', {topic: 'x'.repeat(201)}, 400],
    ['/api/decks/generate', '[1]', 400],
    ['/api/decks/generate', '{oops', 400],
    ['/api/decks/distill', {title: 't', text: 'x'.repeat(200_001)}, 400],
    ['/api/decks/distill-scan', {title: 't', images: Array(7).fill('x')}, 400],
    ['/api/decks/distill-scan', {title: 't', images: ['x'.repeat(4_300_000)]}, 413],
    ['/api/cards/audio', {text: 'x'.repeat(1301)}, 400],
    ['/api/nope', {}, 404],
  ];
  for (const [path, body, status] of cases) {
    expect((await call(path, body)).status, path).toBe(status);
    close();
  }
  expect(model.writeDeck).not.toHaveBeenCalled();
  expect(model.speak).not.toHaveBeenCalled();
});

test('follow-up questions carry the card and the conversation', async () => {
  const res = await call('/api/cards/deeper', {card: 'CARD', question: 'Why?', history: [{question: 'Q1', answer: 'A1'}]});
  expect(await res.json()).toEqual({answer: 'Because.'});
  for (const part of ['CARD', 'Q1', 'A1', 'Why?']) expect(model.answer.mock.calls[0][0]).toContain(part);
});

test('audio comes back as a WAV file', async () => {
  const res = await call('/api/cards/audio', {text: 'Hello'});
  expect(res.headers.get('content-type')).toContain('audio/wav');
  expect(await res.text()).toBe('RIFF');
});

test('a refused Gemini request points at the key, not at the reader', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  // The SDK's errors have a `body`, just like the ones from express.json.
  model.answer.mockRejectedValueOnce(Object.assign(new Error('API key not valid'), {status: 400, body: {}}));
  const res = await call('/api/cards/deeper', {card: 'c', question: 'q', history: []});
  expect(res.status).toBe(502);
  expect(await res.json()).toEqual({error: expect.stringContaining('GEMINI_API_KEY')});
  expect(log).toHaveBeenCalled();
  close();
  model.answer.mockRejectedValueOnce(Object.assign(new Error('too large'), {status: 413, body: {}}));
  expect((await call('/api/cards/deeper', {card: 'c', question: 'q', history: []})).status).toBe(502);
  close();
  expect(await (await call('/api/cards/deeper', '{oops')).json()).toEqual({error: 'The request was not valid JSON.'});
});

test('each kind of Gemini failure says what happened', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const cases: [Error, number, string][] = [
    [Object.assign(new Error('Request timed out'), {name: 'APIConnectionTimeoutError'}), 504, 'took too long'],
    [Object.assign(new Error('overloaded'), {status: 503}), 502, 'error 503'],
    [Object.assign(new Error('no such model'), {status: 404}), 502, 'error 404'],
  ];
  for (const [error, status, words] of cases) {
    model.writeDeck.mockRejectedValueOnce(error);
    const res = await call('/api/decks/generate', {topic: 'x'});
    expect(res.status, words).toBe(status);
    expect(await res.json()).toEqual({error: expect.stringContaining(words)});
    close();
  }
  model.writeDeck.mockResolvedValueOnce({...DECKS[0], title: ''});
  expect(await (await call('/api/decks/generate', {topic: 'x'})).json()).toEqual({error: expect.stringContaining('title is missing')});
});

test('a used-up quota and a missing key are explained', async () => {
  model.answer.mockRejectedValueOnce(Object.assign(new Error('quota'), {status: 429}));
  const res = await call('/api/cards/deeper', {card: 'c', question: 'q', history: []});
  expect(res.status).toBe(429);
  expect(await res.json()).toEqual({error: expect.stringContaining('free Gemini limit')});
  close();
  vi.stubEnv('GEMINI_API_KEY', '');
  const app = createApp().listen(0);
  close = () => app.close();
  const missing = await fetch(`http://localhost:${(app.address() as AddressInfo).port}/api/decks/generate`, {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{"topic":"x"}',
  });
  expect(missing.status).toBe(503);
});
