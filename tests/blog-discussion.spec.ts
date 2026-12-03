import {expect, test} from '@playwright/test';

test('blog translations share a discussion with reactions enabled', async ({page}) => {
  await page.route('https://giscus.app/**', route => route.fulfill({body: ''}));

  for (const [prefix, locale] of [['', 'en'], ['/ru', 'ru']]) {
    await page.goto(`${prefix}/blog/2023/01/13/irsa/`);
    const widget = page.locator('giscus-widget');
    await expect(widget).toHaveAttribute('term', '/blog/2023/01/13/irsa');
    await expect(widget).toHaveAttribute('lang', locale);
    await expect(widget).toHaveAttribute('reactionsenabled', '1');
    await expect(widget.locator('iframe')).toBeAttached();
  }

  await page.goto('/blog/');
  await expect(page.locator('giscus-widget')).toHaveCount(0);
});
