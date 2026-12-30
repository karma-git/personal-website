import {expect, test} from '@playwright/test';
import {themeTracks} from '../sites/tech/src/room/media';

test('room style, sound and portrait controls work across both homepages', async ({page}) => {
  test.setTimeout(120_000);
  await page.goto('/');
  const room = page.frameLocator('iframe[title="Andrew’s interactive room"]');
  const picker = room.locator('.styles > button');
  const sound = room.locator('#sound');
  const audio = room.locator('#music-audio');
  const expectPlayback = () => expect.poll(
    () => audio.evaluate((a: HTMLAudioElement) => !a.paused && a.currentTime > 0),
    {timeout: 20_000},
  ).toBe(true);
  await expect(picker).toHaveText('Original', {timeout: 30_000});
  await expect(audio).toHaveJSProperty('paused', true);
  await picker.click();
  await room.getByRole('menuitemradio', {name: 'Japan'}).click();
  await expect(picker).toHaveAttribute('aria-expanded', 'false');
  await expect(audio).toHaveAttribute('src', themeTracks.japan);
  await expect(audio).toHaveJSProperty('loop', true);
  await expectPlayback();
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await picker.press('Enter');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(picker).toHaveText('Miami');
  await expect(audio).toHaveJSProperty('paused', true);

  await page.setViewportSize({width: 375, height: 812});
  await room.locator('#room-language').click();
  await expect(page).toHaveURL(/\/ru\/$/);
  await expect(picker).toHaveText('Майами', {timeout: 30_000});
  await expect(audio).toHaveJSProperty('paused', true);
  // The saved theme is bound before the first frame. press() does not wait for visibility.
  const canvas = room.locator('canvas');
  await expect(canvas).toBeVisible({timeout: 30_000});
  await canvas.press('a');
  await room.getByRole('button', {name: 'Со спины'}).click();
  await page.keyboard.press('Escape');
  await expect(picker).toBeVisible();
  await sound.click();
  await expect(audio).toHaveAttribute('src', themeTracks.miami);
  await expectPlayback();
});
