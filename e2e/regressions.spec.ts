import {readFile} from 'node:fs/promises';
import {expect, test, type Page} from '@playwright/test';
import {DECKS} from '../src/data';

// One test for each bug found in the review of 28 December 2026.
const DRAFT = {...DECKS[4], title: 'The Art of Chess'};
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Two seconds of quiet tone, as Gemini would send it: 24 kHz, mono, 16 bit. */
function wav() {
  const samples = 48_000;
  const file = Buffer.alloc(44 + samples * 2);
  file.write('RIFF', 0);
  file.writeUInt32LE(36 + samples * 2, 4);
  file.write('WAVEfmt ', 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(1, 22);
  file.writeUInt32LE(24_000, 24);
  file.writeUInt32LE(48_000, 28);
  file.writeUInt16LE(2, 32);
  file.writeUInt16LE(16, 34);
  file.write('data', 36);
  file.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) file.writeInt16LE(Math.round(2000 * Math.sin(i / 10)), 44 + i * 2);
  return file;
}

/** Lets a test break the database and mend it again: `window.broken = true`. */
const breakable = (page: Page, broken = false) =>
  page.addInitScript((start) => {
    const open = indexedDB.open.bind(indexedDB);
    Object.assign(window, {broken: start && !sessionStorage.mended});
    indexedDB.open = (...args) => {
      if ((window as any).broken) throw new Error('blocked');
      return open(...args);
    };
  }, broken);
const setBroken = (page: Page, broken: boolean) => page.evaluate((value) => void Object.assign(window, {broken: value}), broken);

const card = (page: Page, name: string) => page.getByRole('article').filter({has: page.getByRole('heading', {name})});

test('1: a JPEG 2000 scan is not sent as a blank page', async ({page}) => {
  let sent = '';
  await page.route('**/api/decks/distill-scan', (route) => {
    sent = route.request().postDataJSON().images[0];
    return route.fulfill({json: DRAFT});
  });
  await page.goto('/#/distill');
  await page.getByLabel('PDF file').setInputFiles('e2e/fixtures/scan-jpeg2000.pdf');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await expect(page.getByRole('heading', {name: 'The Art of Chess'})).toBeVisible();
  const dark = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/jpeg;base64,${data}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), {width: image.width, height: image.height});
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    return pixels.filter((value, i) => i % 4 === 0 && value < 100).length / (pixels.length / 4);
  }, sent);
  expect(dark).toBeGreaterThan(0.2);
});

test('1: pages that come out blank are refused, not sent', async ({page}) => {
  await page.route('**/pdfjs/wasm/**', (route) => route.abort());
  let calls = 0;
  await page.route('**/api/**', (route) => {
    calls++;
    return route.fulfill({json: DRAFT});
  });
  await page.goto('/#/distill');
  await page.getByLabel('PDF file').setInputFiles('e2e/fixtures/scan-jpeg2000.pdf');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await expect(page.getByRole('alert')).toContainText('blank');
  expect(calls).toBe(0);
});

test('1: Chinese text is read as text', async ({page}) => {
  await page.goto('/#/distill');
  await page.getByLabel('PDF file').setInputFiles('e2e/fixtures/chinese-text.pdf');
  await expect(page.getByText('readable text')).toBeVisible();
});

test('2: Listen works on one card after another', async ({page}) => {
  await page.route('**/api/cards/audio', async (route) => {
    await wait(300); // long enough for the silent clip to finish first
    await route.fulfill({contentType: 'audio/wav', body: wav()});
  });
  await page.goto('/#/focus/power');
  for (const {title} of DECKS[1].cards.slice(0, 3)) {
    // Wait for the scroll to finish. Otherwise Playwright scrolls too, and the feed rightly stops the audio.
    await expect.poll(() => card(page, title).evaluate((element) => Math.abs(element.getBoundingClientRect().top - element.parentElement!.getBoundingClientRect().top))).toBeLessThan(1);
    await card(page, title).getByRole('button', {name: 'Listen'}).click();
    await expect(card(page, title).getByRole('button', {name: 'Stop'})).toBeVisible();
    await page.keyboard.press('ArrowDown');
  }
});

test('3: a note is saved once storage works again', async ({page}) => {
  await breakable(page);
  await page.goto('/#/focus/power');
  await page.getByRole('button', {name: 'Stash'}).first().click();
  await setBroken(page, true);
  await page.getByLabel('Your note').fill('Do not lose me');
  await expect(page.getByText('was not saved')).toBeVisible();
  await setBroken(page, false);
  await expect(page.getByText('was not saved')).toHaveCount(0);
  await page.goto('/#/stashes');
  await expect(page.getByText('Do not lose me')).toBeVisible();
});

test('4: a backup is never empty just because loading failed', async ({page}) => {
  await page.addInitScript(() => Object.assign(navigator, {canShare: undefined}));
  await page.goto('/#/focus/power');
  await page.getByRole('button', {name: 'Stash'}).first().click();
  await page.getByRole('button', {name: 'Mental Models'}).click();
  await expect(page.getByRole('button', {name: 'Mental Models'})).toHaveAttribute('aria-pressed', 'true');
  await breakable(page, true);
  await page.goto('/#/stashes');
  await page.reload();
  await page.getByRole('button', {name: 'Export backup'}).click();
  await expect(page.getByText('no backup was made')).toBeVisible();
  await setBroken(page, false);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: 'Export backup'}).click()]);
  expect(JSON.parse(await readFile(await download.path(), 'utf8')).library.saved).toHaveLength(1);
  await expect(page.getByRole('button', {name: /Say less than you know/})).toBeVisible();
});

test('7: a finished deck does not interrupt reading', async ({page}) => {
  await page.route('**/api/decks/generate', async (route) => {
    await wait(1200);
    await route.fulfill({json: DRAFT});
  });
  await page.goto('/#/discover');
  await page.getByLabel('Any book or topic').fill('Chess');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await page.goto('/#/focus/power');
  await page.getByRole('button', {name: 'Go deeper'}).first().click();
  await page.getByLabel('Your question').fill('half a ques');
  await expect(page.getByText('“The Art of Chess” is ready.')).toBeVisible();
  await expect(page.getByLabel('Your question')).toHaveValue('half a ques');
  await page.getByRole('button', {name: 'Close'}).click();
  await page.getByRole('link', {name: 'Open it'}).click();
  await expect(page.getByRole('heading', {name: 'The Art of Chess'})).toBeVisible();
  await expect(page.getByText('is ready.')).toHaveCount(0);
});

test('7: a deck that fails while you read says so', async ({page}) => {
  await page.route('**/api/decks/distill', async (route) => {
    await wait(800);
    await route.fulfill({status: 429, json: {error: 'The free Gemini limit is used up for now.'}});
  });
  await page.goto('/#/distill');
  await page.getByRole('button', {name: 'Pasted text'}).click();
  await page.getByPlaceholder('Paste an article').fill('A long enough passage. '.repeat(20));
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await page.goto('/#/focus');
  await expect(page.getByText('free Gemini limit')).toBeVisible();
  await page.getByRole('button', {name: 'Hide message'}).click();
  await expect(page.getByText('free Gemini limit')).toHaveCount(0);
});

test('8: an app left open overnight shows the new day', async ({page}) => {
  await page.clock.install({time: new Date('2026-12-28T21:00:00')});
  await page.goto('/');
  const order = () => page.locator('article h2').allTextContents();
  const comeBack = () => page.evaluate(() => void document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.locator('article')).toHaveCount(40);
  const monday = await order();
  await page.clock.runFor(4500);
  await expect(page.getByLabel('1 of 5 cards read today')).toBeVisible();
  await comeBack();
  expect(await order()).toEqual(monday); // the same day must not reshuffle
  await page.clock.setSystemTime(new Date('2026-12-29T07:00:00'));
  await comeBack();
  await expect(page.getByLabel('0 of 5 cards read today')).toBeVisible();
  await expect.poll(order).not.toEqual(monday);
});

test('9: Listen asks for the access code, or uses the phone’s voice', async ({page}) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.assign(window, {spoken});
    speechSynthesis.speak = (speech) => void spoken.push(speech.text);
  });
  await page.route('**/api/cards/audio', (route) =>
    route.request().headers()['x-access-code'] === 'the-right-code'
      ? route.fulfill({contentType: 'audio/wav', body: wav()})
      : route.fulfill({status: 401, json: {error: 'Enter your access code.'}}),
  );
  await page.goto('/#/focus/power');
  const listen = () => page.getByRole('button', {name: 'Listen'}).first().click();
  const stop = page.getByRole('button', {name: 'Stop'});
  await listen();
  await page.getByRole('button', {name: 'Use the phone’s voice'}).click();
  await expect(stop).toBeVisible();
  expect(await page.evaluate(() => (window as any).spoken.at(-1))).toContain('Say less than you know');
  await stop.click();
  await listen();
  await page.getByLabel('Access code').fill('wrong');
  await page.getByRole('button', {name: 'Save code and continue'}).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('Access code').fill('the-right-code');
  await page.getByRole('button', {name: 'Save code and continue'}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(stop).toBeVisible();
});

test('10: the phone’s voice is unlocked during the tap, and silence does not leave Stop on screen', async ({page}) => {
  await page.addInitScript(() => {
    const spoken: {text: string; during: boolean}[] = [];
    Object.assign(window, {spoken});
    // Like an iPhone that ignores late speech: nothing plays and no event fires.
    speechSynthesis.speak = (speech) => void spoken.push({text: speech.text, during: window.event?.type === 'click'});
  });
  await page.route('**/api/cards/audio', (route) => route.fulfill({status: 502, json: {error: 'no'}}));
  await page.goto('/#/focus/power');
  await page.getByRole('button', {name: 'Listen'}).first().click();
  await expect(page.getByRole('button', {name: 'Stop'})).toBeVisible();
  expect(await page.evaluate(() => (window as any).spoken[0])).toEqual({text: '', during: true});
  await expect(page.getByRole('button', {name: 'Stop'})).toHaveCount(0);
});

test('12: a card much taller than the screen still counts as read', async ({page}) => {
  const long = (length: number) => 'Rooks belong on open files. '.repeat(30).slice(0, length);
  const tall = {...DRAFT.cards[0], summary: long(690), realWorldExample: long(490), counterOrApplication: long(490)};
  await page.route('**/api/decks/generate', (route) => route.fulfill({json: {...DRAFT, cards: [tall, tall, tall]}}));
  await page.setViewportSize({width: 375, height: 560});
  await page.clock.install();
  await page.goto('/#/discover');
  await page.getByLabel('Any book or topic').fill('Chess');
  await page.getByRole('button', {name: 'Make a deck'}).click();
  await page.getByRole('link', {name: 'Read this deck'}).click();
  await expect(page.locator('article')).toHaveCount(3);
  await page.clock.runFor(4500);
  await expect(page.getByLabel('1 of 5 cards read today')).toBeVisible();
  await page.locator('article').nth(1).scrollIntoViewIfNeeded();
  await page.locator('article').nth(1).evaluate((element) => element.scrollIntoView());
  await page.waitForFunction(() => document.querySelector('[role=region]')!.scrollTop > 500);
  await expect(async () => {
    await page.clock.runFor(4500);
    await expect(page.getByLabel('2 of 5 cards read today')).toBeVisible({timeout: 200});
  }).toPass();
});

test('14: pasting more than fits says what will be used', async ({page}) => {
  await page.goto('/#/distill');
  await page.getByRole('button', {name: 'Pasted text'}).click();
  await page.getByPlaceholder('Paste an article').fill('x'.repeat(200_000));
  await expect(page.getByText('Only the first 200,000 characters')).toHaveCount(0);
  await page.getByPlaceholder('Paste an article').fill('x'.repeat(200_001));
  await expect(page.getByText('Only the first 200,000 characters')).toBeVisible();
});

test('16: two open tabs add up instead of overwriting each other', async ({page, context}) => {
  await page.goto('/#/focus/power');
  const other = await context.newPage();
  await other.goto('/#/focus/history');
  await expect(page.getByLabel('1 of 5 cards read today')).toBeVisible({timeout: 8000});
  await expect(other.getByLabel('2 of 5 cards read today')).toBeVisible({timeout: 8000});
  await page.evaluate(() => void document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByLabel('2 of 5 cards read today')).toBeVisible();
});

test('16: progress still counts when storage fills up', async ({page}) => {
  await page.clock.install();
  await page.goto('/#/focus/power');
  await expect(page.locator('article')).toHaveCount(5);
  for (const count of [1, 2, 3]) {
    await page.clock.runFor(4500);
    await expect(page.getByLabel(`${count} of 5 cards read today`)).toBeVisible();
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new Error('full');
      };
    });
    await page.keyboard.press('ArrowDown');
  }
});
