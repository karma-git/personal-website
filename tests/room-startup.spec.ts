import {expect, test} from '@playwright/test';

const model = /\/models\/room-assets(?:\.[a-f0-9]+)?\.glb(?:\.gz)?$/;

for (const ru of [false, true]) {
  const language = ru ? 'RU' : 'EN';
  const prefix = ru ? '/ru' : '';
  const reading = ru ? 'Режим чтения' : 'Reading view';

  test(`${language} homepage remains accessible while the model is delayed`, async ({page}) => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    let requests = 0;
    await page.route(model, async route => {
      requests++;
      await gate;
      await route.continue();
    });
    await page.goto(prefix + '/', {waitUntil: 'domcontentloaded'});
    const room = page.frameLocator('iframe[title="Andrew’s interactive room"]');
    const bar = room.getByRole('progressbar', {name: ru ? 'Загружаем комнату' : 'Loading room'});
    await expect(bar).toBeVisible();
    await expect(bar).not.toHaveAttribute('aria-valuenow');
    await expect(bar.locator('i')).toHaveCSS('animation-name', 'none');
    await expect(room.locator('#load-percent')).toBeEmpty();
    const link = room.getByRole('link', {name: reading});
    await link.focus();
    await expect(link).toBeFocused();
    await expect(link).toHaveAttribute('href', '../?reading=1');
    await expect(room.locator('canvas')).toBeHidden();
    await expect.poll(() => requests).toBe(1);
    release();
    await expect(room.locator('#startup')).toBeHidden({timeout: 30_000});
    await expect(room.locator('.styles > button')).toBeVisible();
    await room.locator('canvas').press('d');
    await expect(room.locator('#status')).toContainText('Lower desk');
    expect(requests).toBe(1);
  });

  test(`${language} HTTP failure offers a keyboard retry and Reading view`, async ({page}) => {
    let requests = 0;
    await page.route(model, route => ++requests === 1
      ? route.fulfill({status: 503})
      : route.continue());
    await page.goto(prefix + '/room/');
    await expect(page.getByRole('alert')).toContainText(ru ? 'Не удалось' : 'Couldn’t open');
    await expect(page.getByRole('progressbar')).toHaveCount(0);
    const retry = page.getByRole('button', {name: ru ? 'Повторить' : 'Try again'});
    await expect(retry).toBeVisible();
    if (ru) {
      await page.getByRole('link', {name: reading}).press('Enter');
      await expect(page).toHaveURL(/\/ru\/\?reading=1$/);
      await expect(page.locator('.folio')).toBeVisible();
    } else {
      await retry.press('Enter');
      await expect(page.locator('.styles > button')).toBeVisible({timeout: 30_000});
      await expect(page).toHaveURL(/\/room\/$/);
      expect(requests).toBe(2);
    }
  });
}

for (const known of [true, false]) {
  test(`tracks a streamed response with ${known ? 'known' : 'unknown'} length`, async ({page}) => {
    // Split the real response at an exact byte boundary, independent of packet timing.
    await page.addInitScript(known => {
      const original = window.fetch;
      window.fetch = async (...args) => {
        const response = await original(...args);
        if (!response.url.includes('/models/')) return response;
        const bytes = new Uint8Array(await response.arrayBuffer());
        const split = Math.ceil(bytes.length / 4);
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(bytes.slice(0, split));
            window.addEventListener('resume-model', () => {
              controller.enqueue(bytes.slice(split));
              controller.close();
            }, {once: true});
          },
        });
        document.documentElement.dataset.split = 'true';
        return new Response(stream, known ? {headers: response.headers} : {});
      };
    }, known);
    await page.goto('/room/');
    const bar = page.getByRole('progressbar');
    await expect(page.locator('html')).toHaveAttribute('data-split', 'true');
    if (known) {
      await expect(bar).toHaveAttribute('aria-valuenow', '25');
      await expect(page.locator('#load-percent')).toHaveText('25%');
    } else {
      await expect(bar).toBeVisible();
      await expect(bar).not.toHaveAttribute('aria-valuenow');
      await expect(page.locator('#load-percent')).toBeEmpty();
    }
    await page.evaluate(() => window.dispatchEvent(new Event('resume-model')));
    await expect(page.locator('#load-stage')).toHaveText('Preparing room');
    await expect(page.locator('#load-track')).not.toHaveAttribute('aria-valuenow');
    await expect(page.locator('#startup')).toBeHidden({timeout: 30_000});
  });
}

test('a malformed GLB or unavailable WebGL leaves recovery controls', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(window, 'DecompressionStream', {value: undefined}));
  await page.route(model, route => route.fulfill({body: 'invalid model'}));
  await page.goto('/room/');
  await expect(page.getByRole('alert')).toContainText('Couldn’t open');
  await expect(page.getByRole('button', {name: 'Try again'})).toBeVisible();
  await page.unroute(model);
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type: string, ...args: unknown[]) {
      return type.includes('webgl') ? null : Reflect.apply(original, this, [type, ...args]);
    };
  });
  await page.goto('/ru/room/');
  await expect(page.getByRole('alert')).toContainText('Не удалось');
  await expect(page.getByRole('button', {name: 'Повторить'})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Режим чтения'})).toBeVisible();
});

test('fast and repeat navigations use one model and expose only a rendered room', async ({page}) => {
  // Routing would disable Chromium's HTTP cache.
  for (let visit = 0; visit < 2; visit++) {
    await page.goto('/room/');
    await page.waitForFunction(() => performance.getEntriesByName('room:visible').length);
    const {marks, models} = await page.evaluate(() => ({
      marks: performance.getEntriesByType('mark').map(e => e.name),
      models: (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
        .filter(e => e.name.includes('/models/')).map(e => ({name: e.name, transfer: e.transferSize})),
    }));
    expect(models).toHaveLength(1);
    expect(models[0].name).toMatch(/room-assets\.[a-f0-9]+\.glb\.gz$/);
    // The test server revalidates with Last-Modified (304), or the browser serves a fresh hit.
    if (visit) expect(models[0].transfer).toBeLessThanOrEqual(300);
    expect(marks.filter(m => m.startsWith('room:') && !m.endsWith('downloaded'))).toEqual([
      'room:request', 'room:module', 'room:renderer-start', 'room:environment',
      'room:parse', 'room:parsed', 'room:bound', 'room:rendered', 'room:controls', 'room:visible',
    ]);
    expect(marks).toContain('room:downloaded');
    await expect(page.locator('#startup')).toBeHidden();
    await expect(page.locator('canvas')).toBeVisible();
    await page.locator('#room-map summary').click();
    await page.locator('#map-nisya').click();
    await expect(page.locator('#cat-controls')).toBeVisible();
    await page.goto('about:blank');
  }
});
