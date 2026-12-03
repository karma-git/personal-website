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
  await expect.poll(() => room.locator('canvas').evaluate(canvas => typeof canvas.onpointermove)).toBe('function');
  await room.getByText('Room map', {exact: true}).click();
  await room.locator('#map-razer').click();

  const reader = room.frameLocator('#blog-reader');
  await reader.getByRole('link', {name: /IRSA/}).click();
  const inlineCode = reader.locator('article p code').filter({hasText: /^aws_access_key_id$/});
  await expect(inlineCode).toHaveCSS('color', 'rgb(227, 238, 249)');
  await expect(inlineCode).toHaveCSS('background-color', 'rgb(25, 42, 58)');
  await expect(reader.locator('article pre code').first()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});
