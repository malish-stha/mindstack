import {readFile} from 'node:fs/promises';
import {expect, test, type Page} from '@playwright/test';

const stashFirstCard = async (page: Page) => {
  await page.goto('/#/focus/power');
  await page.getByRole('button', {name: 'Stash'}).first().click();
  await page.getByRole('button', {name: 'Mental Models'}).click();
  await expect(page.getByRole('button', {name: 'Mental Models'})).toHaveAttribute('aria-pressed', 'true');
};

test('stash a card, add a note, find it, review it, and delete the stash', async ({page}) => {
  await stashFirstCard(page);
  await page.getByLabel('New stash name').fill('Work');
  await page.getByRole('button', {name: 'Create stash'}).click();
  await expect(page.getByRole('button', {name: 'Work'})).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Your note').fill('Salary talk in March');
  await page.getByRole('button', {name: 'Close'}).click();
  await expect(page.getByRole('button', {name: 'Stashed'})).toHaveCount(1);

  await page.goto('/#/stashes');
  await expect(page.getByText('Salary talk in March')).toBeVisible();
  await page.reload();
  await page.getByLabel('Search saved cards and notes').fill('march salary');
  await expect(page.getByText('Salary talk in March')).toBeVisible();
  await page.getByRole('button', {name: 'Work'}).click();
  await page.getByRole('link', {name: 'Review 1 card'}).click();
  await expect(page.getByRole('heading', {name: 'Say less than you know'})).toBeInViewport();

  await page.goto('/#/stashes');
  page.on('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', {name: 'Work'}).click();
  await page.getByRole('button', {name: 'Delete this stash'}).click();
  await expect(page.getByRole('button', {name: 'Work'})).toHaveCount(0);
  await expect(page.getByText('Say less than you know')).toBeVisible();
});

test('a note is kept when the sheet closes straight after typing', async ({page}) => {
  await page.goto('/#/focus/power');
  await page.getByRole('button', {name: 'Stash'}).first().click();
  await page.getByLabel('Your note').fill('quick');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Stashed'})).toHaveCount(1);
});

test('recall check: wrong, try again, right, remembered', async ({page}) => {
  await page.goto('/#/focus/power');
  await page.getByRole('button', {name: 'Recall'}).first().click();
  await page.getByRole('button', {name: 'It looks aggressive'}).click();
  await page.getByRole('button', {name: 'Try again'}).click();
  await page.getByRole('button', {name: 'It moves the pressure to respond onto them'}).click();
  await expect(page.getByText('That’s it.')).toBeVisible();
  await page.getByRole('button', {name: 'Back to the card'}).click();
  await page.reload();
  await expect(page.getByRole('button', {name: 'Recalled'})).toHaveCount(1);
});

test('export a backup and import it on a fresh device', async ({page, browser}) => {
  await page.addInitScript(() => Object.assign(navigator, {canShare: undefined}));
  await stashFirstCard(page);
  await page.goto('/#/stashes');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: 'Export backup'}).click()]);
  expect(download.suggestedFilename()).toMatch(/^mindstack-\d{4}-\d\d-\d\d\.json$/);
  const file = await download.path();
  expect(JSON.parse(await readFile(file, 'utf8')).library.saved).toHaveLength(1);

  const fresh = await (await browser.newContext()).newPage();
  await fresh.goto('/#/stashes');
  await fresh.getByLabel('Backup file').setInputFiles({name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}')});
  await expect(fresh.getByText('Nothing was changed')).toBeVisible();
  await fresh.getByLabel('Backup file').setInputFiles(file);
  await expect(fresh.getByText('Added the backup: 1 saved cards')).toBeVisible();
  await expect(fresh.getByText('Say less than you know')).toBeVisible();
  await fresh.context().close();
});

test('blocked storage warns instead of pretending to save', async ({page}) => {
  await page.addInitScript(() => {
    indexedDB.open = () => {
      throw new Error('blocked');
    };
  });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('not saved');
  await expect(page.locator('article')).toHaveCount(40);
});

test.describe('installed', () => {
  test.use({serviceWorkers: 'allow'});
  test('works offline after the first visit', async ({page, context}) => {
    await page.goto('/');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r));
    });
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('article')).toHaveCount(40);
    await expect(page.getByLabel('Offline')).toBeVisible();
    expect(await page.evaluate(() => document.fonts.load('20px "Fraunces Variable"').then((f) => f.length))).toBeGreaterThan(0);
    await page.goto('/#/discover');
    await page.getByLabel('Any book or topic').fill('Chess');
    await page.getByRole('button', {name: 'Make a deck'}).click();
    await expect(page.getByRole('alert')).toContainText('offline');
  });
});

test('the install guide shows only in an iPhone Safari tab', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('button', {name: 'Add Mindstack to your iPhone'})).toHaveCount(0);
  await page.addInitScript(() => Object.assign(navigator, {standalone: false}));
  await page.reload();
  await page.getByRole('button', {name: 'Add Mindstack to your iPhone'}).click();
  await expect(page.getByRole('dialog')).toContainText('Add to Home Screen');
});
