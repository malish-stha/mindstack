import {createHash, timingSafeEqual} from 'node:crypto';
import express, {type NextFunction, type Request, type Response} from 'express';
import {MAX_SPEECH_CHARS} from '../shared/limits.js';
import {list, object, parseDraft, text, type Raw} from '../shared/validate.js';
import {geminiModel, type Model} from './gemini.js';

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const hash = (value: string) => createHash('sha256').update(value).digest();

/**
 * Every /api route needs the access code. Without one set, the API only runs in local development.
 * shortcut: wrong guesses are not rate limited, so the code must be long; add a limiter if others ever get access.
 */
function lock(req: Request, _res: Response, next: NextFunction) {
  const code = process.env.ACCESS_CODE ?? '';
  if (!code && process.env.NODE_ENV !== 'production' && !process.env.VERCEL) return next();
  if (code.length < 16) throw new HttpError(503, 'AI is not set up. Set ACCESS_CODE to at least 16 characters on the server.');
  if (!timingSafeEqual(hash(req.get('x-access-code') ?? ''), hash(code))) throw new HttpError(401, 'Enter your access code.');
  next();
}

function defaultModel(): Model {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new HttpError(503, 'AI is not set up. Set GEMINI_API_KEY on the server.');
  return geminiModel(key);
}

function check<T>(read: () => T): T {
  try {
    return read();
  } catch (error) {
    throw new HttpError(400, (error as Error).message);
  }
}

export function createApp(getModel: () => Model = defaultModel) {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api', lock, express.json({limit: '4mb'}));

  const post = (path: string, handle: (body: Raw, res: Response) => Promise<unknown>) =>
    app.post(path, (req, res, next) => {
      Promise.resolve()
        .then(() => handle(check(() => object(req.body, 'request')), res))
        .catch(next);
    });

  const deck = async (prompt: string, jpegs?: string[]) => parseDraft(await getModel().writeDeck(prompt, jpegs));

  post('/api/decks/generate', async (body, res) => {
    const topic = check(() => text(body, 'topic', 200));
    res.json(await deck(`Write a deck of exactly 5 cards about this book or topic:\n<source>${topic}</source>`));
  });

  post('/api/decks/distill', async (body, res) => {
    const {title, source} = check(() => ({title: text(body, 'title', 200), source: text(body, 'text', 200_000)}));
    const count = body.wholeBook === true ? '6 to 8' : '5';
    res.json(
      await deck(
        `Write a deck of ${count} cards on the most useful ideas in this text. Cover only what the text says.\n` +
          `<source title=${JSON.stringify(title)}>\n${source}\n</source>`,
      ),
    );
  });

  post('/api/decks/distill-scan', async (body, res) => {
    const {title, images} = check(() => ({
      title: text(body, 'title', 200),
      images: list(body, 'images', 1, 6, (image) => text({image}, 'image', 4_000_000)),
    }));
    res.json(
      await deck(
        'Read these scanned pages and write a deck of 5 cards on their most useful ideas. Cover only what the pages say.\n' +
          `<source>File name: ${title}</source>`,
        images,
      ),
    );
  });

  post('/api/cards/deeper', async (body, res) => {
    const {card, question, history} = check(() => ({
      card: text(body, 'card', 3000),
      question: text(body, 'question', 1000),
      history: list(body, 'history', 0, 20, (item) => {
        const turn = object(item, 'turn');
        return {question: text(turn, 'question', 1000), answer: text(turn, 'answer', 8000)};
      }),
    }));
    const earlier = history.map((turn) => `Reader: ${turn.question}\nYou: ${turn.answer}`).join('\n\n');
    const answer = await getModel().answer(
      `The reader has just read this card:\n<source>\n${card}\n</source>\n\n${earlier}\n\nReader: ${question}\n\n` +
        'Answer in at most 150 words of plain text, with no headings or Markdown. Say so if you are not sure.',
    );
    res.json({answer});
  });

  post('/api/cards/audio', async (body, res) => {
    const words = check(() => text(body, 'text', MAX_SPEECH_CHARS));
    res.type('audio/wav').send(await getModel().speak(words));
  });

  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'No such address.')));

  app.use((error: Error & {status?: number; type?: string}, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(error);
    if (error instanceof HttpError) return res.status(error.status).json({error: error.message});
    // These two types come from express.json. Gemini's own errors can carry the same status codes.
    if (error.type === 'entity.parse.failed') return res.status(400).json({error: 'The request was not valid JSON.'});
    if (error.type === 'entity.too.large') return res.status(413).json({error: 'That is too much to send at once. Choose fewer pages.'});
    if (error.status === 429) return res.status(429).json({error: 'The free Gemini limit is used up for now. Try again later.'});
    console.error('AI request failed:', error.name, error.status ?? '', error.message);
    if ([400, 401, 403].includes(error.status ?? 0)) {
      return res.status(502).json({error: 'Gemini refused the request. Check GEMINI_API_KEY on the server.'});
    }
    if (error.name === 'APIConnectionTimeoutError') {
      return res.status(504).json({error: 'Gemini took too long to answer. Try again, or send less at once.'});
    }
    if (error.status) return res.status(502).json({error: `Gemini is having a problem (error ${error.status}). Try again in a few minutes.`});
    return res.status(502).json({error: `Gemini did not give a usable answer (${error.message}). Try again.`});
  });

  return app;
}
