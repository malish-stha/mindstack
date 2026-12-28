import {expect, test, type Page} from '@playwright/test';
import {DECKS} from '../src/data';

// Gemini itself is never called here: every /api answer is a stand-in.
const DRAFT = {...DECKS[4], title: 'The Art of Chess', authorOrDomain: 'Strategy'};

async function mock(page: Page, path: string, reply: (body: any, headers: Record<string, string>) => {status?: number; json: object}) {
  const bodies: any[] = [];
  await page.route(`**/api/${path}`, (route) => {
    const body = route.request().postDataJSON();
    bodies.push(body);
    return route.fulfill(reply(body, route.request().headers()));
  });
  return bodies;
}

/** Prints a page to PDF. Needs its own tab, because page.pdf changes how the page is shown. */
async function makePdf(page: Page, html: string) {
  const tab = await page.context().newPage();
  await tab.setContent(html);
  const buffer = await tab.pdf();
  await tab.close();
  return {name: 'My Book.pdf', mimeType: 'application/pdf', buffer};
}

test('make a deck from a topic, after entering the access code, then delete it', async ({page}) => {
  await mock(page, 'decks/generate', (body, headers) =>
    headers['x-access-code'] === 'right+/=code' && body.topic === 'Chess'
      ? {json: DRAFT}
      : {status: 401, json: {error: 'Enter your access code.'}},
  );
  await page.goto('/#/discover');
  await page.getByLabel('Any book or topic').fill('Chess');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await page.getByLabel('Access code').fill('right+/=code');
  await page.getByRole('button', {name: 'Save code and continue'}).click();
  await expect(page.getByRole('heading', {name: 'The Art of Chess'})).toBeVisible();
  await page.reload();
  await page.getByRole('link', {name: 'Read this deck'}).click();
  await expect(page.locator('article')).toHaveCount(5);
  await page.goto('/#/focus');
  await expect(page.locator('article')).toHaveCount(45);
  await page.goto('/#/discover');
  await expect(page.getByRole('heading', {name: 'Made by you'})).toBeVisible();
  await page.getByRole('link', {name: 'The Art of Chess'}).click();
  page.on('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', {name: 'Delete this deck'}).click();
  await expect(page.getByRole('heading', {name: 'Made by you'})).toHaveCount(0);
});

test('a damaged answer is reported and nothing is saved', async ({page}) => {
  await mock(page, 'decks/generate', () => ({json: {title: 'Broken'}}));
  await page.goto('/#/discover');
  await page.getByLabel('Any book or topic').fill('Chess');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await expect(page.getByRole('alert')).toContainText('damaged');
  await expect(page.locator('main li')).toHaveCount(8);
});

test('the real API stays shut when it has not been set up', async ({request}) => {
  expect((await request.post('/api/decks/generate', {data: {topic: 'x'}})).status()).toBe(503);
});

test('go deeper keeps the conversation going', async ({page}) => {
  const bodies = await mock(page, 'cards/deeper', (body) => ({json: {answer: `Answer to: ${body.question}`}}));
  await page.goto('/#/focus/power');
  await page.getByRole('button', {name: 'Go deeper'}).first().click();
  await page.getByRole('button', {name: 'What do critics say?'}).click();
  await expect(page.getByText('Answer to: What do critics say?')).toBeVisible();
  await page.getByLabel('Your question').fill('Why?');
  await page.getByRole('button', {name: 'Ask'}).click();
  await expect(page.getByText('Answer to: Why?')).toBeVisible();
  expect(bodies[1].history).toHaveLength(1);
  expect(bodies[1].card).toContain('Say less than you know');
});

test('listen falls back to the device voice, and swiping stops it', async ({page}) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.assign(window, {spoken});
    speechSynthesis.speak = (speech) => void spoken.push(speech.text);
  });
  await mock(page, 'cards/audio', () => ({status: 429, json: {error: 'limit'}}));
  await page.goto('/#/focus/power');
  await page.getByRole('button', {name: 'Listen'}).first().click();
  await expect(page.getByRole('button', {name: 'Stop'})).toBeVisible();
  expect(await page.evaluate(() => (window as any).spoken.at(-1))).toContain('Say less than you know');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('button', {name: 'Stop'})).toHaveCount(0);
});

test('distill pasted text', async ({page}) => {
  const bodies = await mock(page, 'decks/distill', () => ({json: DRAFT}));
  await page.goto('/#/distill');
  await page.getByRole('button', {name: 'Pasted text'}).click();
  await page.getByPlaceholder('Paste an article').fill('Too short');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await expect(page.getByRole('alert')).toContainText('Paste a little more');
  await page.getByPlaceholder('Paste an article').fill('A long enough passage. '.repeat(20));
  await page.getByLabel('Subject').selectOption('Economics');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await expect(page.getByRole('heading', {name: 'The Art of Chess'})).toBeVisible();
  expect(bodies[0].title).toBe('My notes');
});

test('distill chosen pages of a text PDF', async ({page}) => {
  const bodies = await mock(page, 'decks/distill', () => ({json: DRAFT}));
  const html = [1, 2, 3].map((n) => `<p style="break-after:page">Chapter ${n}. ${'Rooks belong on open files. '.repeat(20)}</p>`);
  const file = await makePdf(page, `<title>Rook Endings</title>${html.join('')}`);
  await page.goto('/#/distill');
  await page.getByLabel('PDF file').setInputFiles(file);
  await expect(page.getByText('readable text')).toBeVisible();
  await page.getByRole('button', {name: 'Some pages'}).click();
  await page.getByLabel('To page').fill('99');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await expect(page.getByRole('alert')).toContainText('Choose pages between 1 and');
  await page.getByLabel('From page').fill('2');
  await page.getByLabel('To page').fill('2');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await expect(page.getByText('from pages 2-2')).toBeVisible();
  expect(bodies[0].title).toBe('Rook Endings');
  expect(bodies[0].text).toContain('Chapter 2.');
  expect(bodies[0].text).not.toContain('Chapter 1.');
});

test('a scanned PDF is sent as small page pictures, six at most', async ({page}) => {
  const bodies = await mock(page, 'decks/distill-scan', () => ({json: DRAFT}));
  // Noise is the hardest case for JPEG, so this also proves the size limit holds.
  await page.goto('/#/distill');
  const noise = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), {width: 1000, height: 1300});
    const context = canvas.getContext('2d')!;
    const image = context.createImageData(1000, 1300);
    for (let i = 0; i < image.data.length; i++) image.data[i] = i % 4 === 3 ? 255 : Math.random() * 255;
    context.putImageData(image, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.7);
  });
  const file = await makePdf(page, `<img src="${noise}" style="display:block;height:95vh;break-after:page">`.repeat(8));
  await page.getByLabel('PDF file').setInputFiles(file);
  await expect(page.getByText('scanned pictures')).toBeVisible();
  await page.getByLabel('To page').fill('7');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await expect(page.getByRole('alert')).toContainText('6 pages or fewer');
  await page.getByLabel('To page').fill('6');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await expect(page.getByRole('heading', {name: 'The Art of Chess'})).toBeVisible({timeout: 15_000});
  expect(bodies[0].images).toHaveLength(6);
  expect(JSON.stringify(bodies[0]).length).toBeLessThan(3_100_000);
  expect(Buffer.from(bodies[0].images[0], 'base64').subarray(0, 2).toString('hex')).toBe('ffd8');
});

test('a file that is not a PDF is refused', async ({page}) => {
  await page.goto('/#/distill');
  await page.getByLabel('PDF file').setInputFiles({name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('hello')});
  await expect(page.getByRole('alert')).toContainText('can’t be opened');
});
