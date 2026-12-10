import {expect, test} from '@playwright/test';

test('the blog language switch opens the same article in Russian', async ({page}) => {
  await page.goto('/blog/2023/01/13/irsa/');
  await page.locator('.navbar .dropdown').filter({hasText: 'English'}).hover();
  await page.getByRole('link', {name: 'Русский', exact: true}).click();
  await expect(page).toHaveURL(/\/ru\/blog\/2023\/01\/13\/irsa\/?$/);
  await expect(page.locator('article h1').first()).toContainText('доступ к aws api');
});

test('both CVs are available and retired posts carry noindex', async ({page}) => {
  for (const [prefix, heading] of [['', 'Work experience'], ['/ru', 'Опыт работы']]) {
    await page.goto(`${prefix}/cv/`);
    await expect(page.getByRole('heading', {name: heading, exact: true})).toBeVisible();

    await page.goto(`${prefix}/blog/cka-commitment/`);
    await expect(page.locator('[data-retired-article]')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  }
});

test('inline code in the Razer reader uses the terminal palette', async ({page}) => {
  await page.route(/^https:\/\//, route => route.abort());
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto('/ru/');
  const room = page.frameLocator('iframe[title="Andrew’s interactive room"]');
  const canvas = room.locator('canvas');
  await expect.poll(() => canvas.evaluate(element => typeof element.onpointermove), {timeout: 20_000}).toBe('function');
  await room.getByText('Room map', {exact: true}).click();
  await room.locator('#map-razer').click();

  const reader = room.frameLocator('#blog-reader');
  await reader.getByRole('link', {name: /IRSA/}).click();
  const inlineCode = reader.locator('article p code').filter({hasText: /^aws_access_key_id$/});
  await expect(inlineCode).toHaveCSS('color', 'rgb(227, 238, 249)');
  await expect(inlineCode).toHaveCSS('background-color', 'rgb(25, 42, 58)');
  await expect(reader.locator('article pre code').first()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('the room counts actions and only the first actual clip play', async ({page}) => {
  const events: string[] = [];
  await page.route('**/api/events?*', async route => {
    const params = new URL(route.request().url()).searchParams;
    expect(route.request().method()).toBe('POST');
    events.push([params.get('event'), params.get('locale'), params.get('clip')].filter(Boolean).join(':'));
    await route.fulfill({status: 204});
  });
  await page.route('https://media.andrewhorbach.com/**', route => route.abort());
  await page.goto('/ru/');
  const room = page.frameLocator('iframe[title="Andrew’s interactive room"]');
  const canvas = room.locator('canvas');
  await expect.poll(() => canvas.evaluate(element => typeof element.onpointermove), {timeout: 20_000}).toBe('function');

  await room.getByText('Room map', {exact: true}).click();
  await room.locator('#map-macbook').click();
  await expect.poll(() => events.slice()).toEqual(['cv_open:ru']);
  await page.keyboard.press('Escape');
  await expect(room.locator('#cv-terminal')).toBeHidden();

  await room.getByText('Room map', {exact: true}).click();
  await room.locator('#map-skate').click();
  await expect(room.getByRole('heading', {name: 'Ролики'})).toBeVisible();
  const clip = room.locator('#player video');
  const longboarding = room.getByRole('button', {name: /Longboarding in Mesa Geitonia/});
  await expect(longboarding).toHaveAttribute('aria-pressed', 'true');
  await expect(clip).toHaveAttribute('src', /limassol-longboarding-0000-0030\.mp4$/);
  await expect(room.locator('#device-link')).toHaveAttribute('href', /t=23$/);
  await expect.poll(() => events.slice()).toEqual(['cv_open:ru']);
  await clip.evaluate(video => {
    video.dispatchEvent(new Event('playing'));
    video.dispatchEvent(new Event('playing'));
  });
  await expect.poll(() => events.slice()).toEqual(['cv_open:ru', 'clip_play:ru:skate']);

  await room.locator('#exit-device').click();
  await expect(room.locator('#device-controls')).toBeHidden();
  await room.getByText('Room map', {exact: true}).click();
  await room.locator('#map-phone').click();
  await expect(room.locator('#phone-home a')).toHaveCount(8);
  await room.getByRole('button', {name: 'Ролики'}).click();
  await expect(room.getByRole('heading', {name: 'Ролики'})).toBeVisible();
  await expect(clip).toHaveAttribute('src', /tetnuldi-t2-0220-0300\.mp4$/);
  await expect(clip).toHaveAttribute('preload', 'none');
  await expect(room.locator('#device-link')).toHaveAttribute('href', /t=140$/);
  await clip.evaluate(video => {
    video.dispatchEvent(new Event('playing'));
    video.dispatchEvent(new Event('playing'));
  });
  await expect.poll(() => events.slice()).toEqual(['cv_open:ru', 'clip_play:ru:skate', 'clip_play:ru:snow']);
  await longboarding.click();
  await expect(clip).toHaveAttribute('src', /limassol-longboarding-0000-0030\.mp4$/);
  await expect(longboarding).toHaveAttribute('aria-pressed', 'true');
  await room.locator('#exit-device').click();
  await expect(clip).toHaveCount(0);
  await expect(room.locator('#device-controls')).toBeHidden();

  await room.getByText('Room map', {exact: true}).click();
  await room.locator('#map-snow').click();
  await expect(room.getByRole('heading', {name: 'Ролики'})).toBeVisible();
  await expect(room.getByRole('button', {name: /Tetnuldi T2/})).toHaveAttribute('aria-pressed', 'true');
  await expect(clip).toHaveAttribute('src', /tetnuldi-t2-0220-0300\.mp4$/);
  await room.locator('#exit-device').click();
  await expect(room.locator('#device-controls')).toBeHidden();
  await room.getByRole('link', {name: /Reading view/}).click();
  await expect(page).toHaveURL(/\/ru\/\?reading=1$/);
  await expect.poll(() => events.slice()).toEqual(['cv_open:ru', 'clip_play:ru:skate', 'clip_play:ru:snow', 'reading_view_open:ru']);
});

test('every retired article has an archived source post', async () => {
  const {readFileSync, readdirSync} = await import('node:fs');
  const {join} = await import('node:path');
  const retired: string[] = JSON.parse(readFileSync('sites/tech/retired-articles.json', 'utf8'));
  expect(new Set(retired).size).toBe(retired.length);
  for (const path of retired) expect(path).toMatch(/^\/[\w\-./]+$/);
  expect(readdirSync(join('sites/tech/retired-posts/blog')).length).toBeGreaterThan(0);
});
