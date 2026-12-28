import {expect, test} from '@playwright/test';

const SCREENS = ['#/focus', '#/discover', '#/deck/power', '#/stashes', '#/distill'];

test('every card fits the screen without scrolling', async ({page}) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const tooTall = await page.getByRole('region').evaluate((feed) =>
    [...feed.children]
      .map((el) => ({title: el.querySelector('h2')!.textContent, over: el.getBoundingClientRect().height - feed.clientHeight}))
      .filter(({over}) => over > 1),
  );
  expect(tooTall).toEqual([]);
});

test('a card counts after 4 seconds, is remembered, and moves to the end', async ({page}) => {
  await page.clock.install();
  await page.goto('/');
  const first = await page.locator('article h2').first().textContent();
  await page.clock.runFor(3000);
  await expect(page.getByLabel('0 of 5 cards read today')).toBeVisible();
  await page.clock.runFor(1500);
  await expect(page.getByLabel('1 of 5 cards read today')).toBeVisible();
  await expect(page.getByLabel('Streak: 1')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('1 of 5 cards read today')).toBeVisible();
  await expect(page.locator('article h2').last()).toHaveText(first!);
});

test('arrow keys move one card at a time', async ({page}) => {
  await page.goto('/#/focus/power');
  const heading = (name: string) => page.getByRole('heading', {name});
  await expect(heading('Say less than you know')).toBeInViewport();
  await page.keyboard.press('ArrowDown');
  await expect(heading('Power is who can walk away')).toBeInViewport({ratio: 1});
  await expect(heading('Say less than you know')).not.toBeInViewport();
  await page.keyboard.press('ArrowUp');
  await expect(heading('Say less than you know')).toBeInViewport({ratio: 1});
  // A second press before the first scroll lands must still count.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(heading('Watch the feet, not the mouth')).toBeInViewport({ratio: 1});
});

test('filter, open a deck, start at a chosen card, and go back', async ({page}) => {
  await page.goto('/#/discover');
  await expect(page.locator('main li')).toHaveCount(8);
  await page.getByRole('button', {name: 'Philosophy'}).click();
  await expect(page.locator('main li')).toHaveCount(1);
  await page.getByRole('link', {name: 'Meditations & Stoic Control'}).click();
  await page.getByRole('link', {name: /Zoom out until it fits/}).click();
  await expect(page.getByRole('heading', {name: 'Zoom out until it fits'})).toBeInViewport({ratio: 1});
  await page.goBack();
  await expect(page.getByRole('link', {name: 'Read this deck'})).toBeVisible();
});

test('an unknown deck falls back instead of breaking', async ({page}) => {
  await page.goto('/#/deck/nope');
  await expect(page.getByRole('heading', {name: 'Discover'})).toBeVisible();
  await page.goto('/#/focus/nope/99');
  await expect(page.locator('article')).toHaveCount(40);
});

test('theme choice survives a reload', async ({page}) => {
  await page.goto('/');
  await page.getByRole('button', {name: 'Switch to Night Reader'}).click();
  await page.reload();
  await expect(page.locator('html')).toHaveClass('dark');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(14, 14, 13)');
});

for (const screen of SCREENS) {
  test(`${screen} has 44 px targets, no sideways scroll and no errors`, async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.goto(`/${screen}`);
    await expect(page.locator('main h1, main h2').first()).toBeVisible();
    const problems = await page.evaluate(() => {
      const small = [...document.querySelectorAll('a, button')]
        .map((el) => ({name: el.textContent || el.getAttribute('aria-label'), box: el.getBoundingClientRect()}))
        .filter(({box}) => box.width > 0 && (box.width < 44 || box.height < 44))
        .map(({name, box}) => `${name}: ${box.width}x${box.height}`);
      const main = document.querySelector('main')!;
      return main.scrollWidth > main.clientWidth ? [...small, 'main scrolls sideways'] : small;
    });
    expect(problems).toEqual([]);
    expect(errors).toEqual([]);
  });
}
