import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const screenshotDir = process.env.VPM_SCREENSHOTS;
const viewports = [
  { id: 'desktop', width: 1440, height: 900 },
  { id: 'mobile', width: 390, height: 844 },
];
const routes = [
  ['/', 'home'], ['/anime-drama/', 'anime-drama'], ['/faceless/', 'faceless'],
  ['/seedance/', 'seedance'], ['/stick-figure/', 'stick-figure'],
  ['/pov-first-person/', 'pov'], ['/talking-pets/', 'talking-pets'],
  ['/mystery-horror/', 'mystery-horror'], ['/product-ad/', 'product-ad'],
  ['/viral-remix/', 'viral-remix'], ['/scene-edit/', 'scene-edit'],
  ['/mcp/', 'mcp'], ['/skill/', 'skill'], ['/guides/', 'guides'],
] as const;
const studioRoutes = new Set(['/', '/anime-drama/', '/faceless/', '/seedance/', '/stick-figure/', '/pov-first-person/', '/talking-pets/', '/mystery-horror/', '/product-ad/', '/viral-remix/', '/scene-edit/']);
const shotScreenshots = new Set(['home-desktop', 'home-mobile', 'viral-remix-desktop', 'scene-edit-desktop', 'pov-desktop', 'mcp-desktop']);

for (const { id, width, height } of viewports) {
  for (const [route, name] of routes) {
    test(`${id} ${route} renders cleanly`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
      page.on('pageerror', error => pageErrors.push(error.message));
      await page.addInitScript(() => {
        const state = { shift: 0 };
        Object.assign(window, { vpmLayout: state });
        new PerformanceObserver(list => {
          for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) {
            if (!entry.hadRecentInput) state.shift += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      expect((await page.goto(route))?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const metrics = await page.evaluate(async () => {
        const images = Array.from(document.images);
        await Promise.all(images.map(image => image.decode().catch(() => undefined)));
        return { overflow: document.documentElement.scrollWidth - window.innerWidth, brokenImages: images.filter(image => !image.complete || image.naturalWidth === 0).map(image => image.src) };
      });
      expect(metrics.overflow).toBeLessThanOrEqual(0);
      expect(metrics.brokenImages).toEqual([]);
      if (studioRoutes.has(route)) {
        const modelPills = page.locator('.model-pills button');
        await expect(modelPills).toHaveText(['Seedance', 'Kling', 'Veo 3', 'Sora 2', 'Wan / Gen-4']);
        const wrappedModels = await modelPills.evaluateAll(pills => pills.flatMap(pill => {
          const label = document.createRange();
          label.selectNodeContents(pill);
          const lines = Array.from(label.getClientRects()).filter(rect => rect.width > 0);
          const bounds = pill.getBoundingClientRect();
          return lines.length === 1 && lines[0].left >= bounds.left && lines[0].right <= bounds.right
            ? [] : [pill.textContent?.trim()];
        }));
        expect(wrappedModels, 'Model labels fit entirely on one line').toEqual([]);
      }
      if (route === '/scene-edit/') {
        await expect(page.getByRole('button', { name: 'Edit & Swap' })).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('.edit-frames img')).toHaveCount(2);
        await expect(page.getByRole('button', { name: 'Copy edit' })).toBeVisible();
      }
      if (studioRoutes.has(route) && route !== '/scene-edit/') {
        await expect(page.locator('.shots .shot')).toHaveCount(3);
        await expect(page.locator('.anchor-chips li')).toHaveCount(route === '/viral-remix/' ? 3 : 4);
        await expect(page.locator('.shots details[open]')).toHaveCount(0);
        await expect(page.locator('.shots [data-field="video"]').first()).toBeHidden();
        const art = await page.locator('.shot-art').evaluateAll(images => images.map(image => image.getAttribute('src')));
        expect(new Set(art).size).toBe(3);
        const captions = await page.locator('.shot-caption').allTextContents();
        expect(captions.every(caption => caption.trim().split(/\s+/u).length <= 12)).toBe(true);
        if (id === 'desktop') {
          const frameRows = await page.locator('.shot-top').evaluateAll(frames => frames.map(frame => frame.getBoundingClientRect().top));
          expect(new Set(frameRows).size).toBe(1);
          const hero = await page.locator('.hero').boundingBox();
          expect(hero!.height).toBeGreaterThanOrEqual(120);
          expect(hero!.height).toBeLessThanOrEqual(140);
        }
      }
      expect(await page.evaluate(() => Reflect.get(window, 'vpmLayout').shift)).toBe(0);
      if (route === '/anime-drama/') await expect(page.getByRole('button', { name: 'Anime Drama' })).toHaveAttribute('aria-pressed', 'true');
      if (route === '/faceless/') {
        await expect(page.getByRole('button', { name: 'Faceless', exact: true })).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('.timecode').first()).toHaveText('00:00–00:03 · SHOT 01');
      }
      if (route === '/seedance/') await expect(page.getByRole('button', { name: 'Seedance', exact: true })).toHaveAttribute('aria-pressed', 'true');
      if (route === '/stick-figure/') await expect(page.locator('[data-hero-art]')).toHaveAttribute('src', '/scenes/stick-figure-1.svg');
      if (route === '/pov-first-person/') await expect(page.locator('[data-track-id="pov-first-person"]')).toHaveAttribute('aria-pressed', 'true');
      if (route === '/talking-pets/') await expect(page.locator('[data-track-id="talking-pets"]')).toHaveAttribute('aria-pressed', 'true');
      const key = `${name}-${id}`;
      if (screenshotDir && shotScreenshots.has(key)) {
        mkdirSync(screenshotDir, { recursive: true });
        await page.screenshot({ path: join(screenshotDir, `r2-${key === "mcp-desktop" ? "mcp-v2-desktop" : key}.png`), animations: 'disabled' });
      }
      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }
}

test('studio controls, copy actions, and exports use the same storyboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Faceless', exact: true }).click();
  await expect(page.locator('[data-hero-art]')).toHaveAttribute('src', '/scenes/faceless-1.svg');
  await page.getByRole('button', { name: 'Veo 3', exact: true }).click();
  await page.getByRole('button', { name: 'Ice test', exact: true }).click();
  await expect(page.locator('#idea')).toHaveValue(/melting ice/);
  await expect(page.locator('.shot-art').first()).toHaveAttribute('src', '/scenes/faceless-3.svg');
  await expect(page.locator('.anchor-chips li').first()).toHaveText('Ice cubes');
  await expect(page.locator('.shots [data-field="video"]').first()).toContainText('[Audio / SFX / Dialogue]');
  await page.locator('#idea').fill('一枚铜钥匙落在蓝色书旁。');
  await page.locator('.shot-settings summary').click();
  await page.getByLabel('Prompt language').selectOption('both');
  await page.getByLabel('Duration').selectOption('5');
  await page.getByRole('button', { name: 'Compile storyboard' }).click();
  await expect(page.locator('.shots .shot')).toHaveCount(5);
  await expect(page.locator('.shots [data-field="video"]').first()).toContainText('[音频 / 音效 / 对白]');
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await page.getByRole('button', { name: 'Copy anchor' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Visual anchor copied.' })).toBeVisible();
  expect(await clipboard()).toContain('一枚铜钥匙');
  const firstShot = page.locator('.shots .shot').first();
  await page.getByRole('button', { name: 'Copy prompt for shot 01' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Shot 01 prompt copied.' })).toBeVisible();
  expect(await clipboard()).toBe(await firstShot.locator('[data-field="video"]').textContent());
  await firstShot.locator('summary').click();
  for (const field of ['video', 'firstFrame', 'guard']) await expect(firstShot.locator(`[data-field="${field}"]`)).toBeVisible();
  await page.locator('.export summary').click();
  await page.getByRole('button', { name: 'Copy MCP call' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'MCP call copied.' })).toBeVisible();
  const call = JSON.parse(await clipboard());
  expect(call.params).toMatchObject({ name: 'compile_faceless_video_plan', arguments: { model: 'veo', language: 'both', shots: 5 } });
  const rpc = await page.request.post('/api/mcp', { data: call });
  expect(JSON.parse((await rpc.json()).result.content[0].text).direction.idea).toContain('铜钥匙');
  for (const [button, filename] of [['Markdown', 'STORYBOARD.md'], ['JSON', 'STORYBOARD.json']]) {
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: button, exact: true }).click()]);
    expect(download.suggestedFilename()).toBe(filename);
    const payload = readFileSync((await download.path())!, 'utf8');
    expect(payload).toContain('一枚铜钥匙');
  }
});

test('mobile drawer can close by Escape and navigates to a route', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Menu' });
  await expect(page.locator('.topbar')).toHaveJSProperty('offsetHeight', 56);
  await button.click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Skill' }).click();
  await expect(page).toHaveURL(/\/skill\/$/);
});

test('mobile studio fits at 320px and preserves a custom idea across track changes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/');
  const idea = page.getByLabel('Your video idea');
  await idea.fill('A stick figure folds a map and walks off the page.');
  await page.getByRole('button', { name: 'Stick Figure', exact: true }).click();
  await page.getByRole('button', { name: 'Kling', exact: true }).click();
  await page.getByRole('button', { name: 'Compile storyboard' }).click();
  await expect(idea).toHaveValue('A stick figure folds a map and walks off the page.');
  await expect(page.locator('.shots [data-field="video"]').first()).toContainText('[Action & Physics]');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const lastChip = page.locator('.anchor-chips li').last();
  await lastChip.scrollIntoViewIfNeeded();
  await expect(lastChip).toBeInViewport();
});

test('MCP playground calls the real local Pages Function and handles input errors', async ({ page }) => {
  await page.goto('/mcp/');
  await page.getByRole('button', { name: 'Run tool' }).click();
  await expect(page.locator('#tool-status')).toHaveText('Tool call completed.');
  await expect(page.locator('#response')).toContainText('compile_anime_drama_storyboard');
  await page.getByLabel('Tool', { exact: true }).selectOption('compile_kids_animation_storyboard');
  await expect(page.getByLabel('Tool arguments (JSON)')).toHaveValue(/clay rabbit/);
  await page.getByRole('button', { name: 'Run tool' }).click();
  await expect(page.locator('#response')).toContainText('unsafe imitable behavior');
  await page.getByLabel('Tool arguments (JSON)').fill('[]');
  await page.getByRole('button', { name: 'Run tool' }).click();
  await expect(page.locator('#response')).toContainText('must be a JSON object');
});


for (const { id, width, height } of viewports) {
  test(`${id} switches all workflows, copies an edit, and applies guide direction`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Create', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.track-tab')).toHaveCount(10);
    await page.getByRole('button', { name: 'Viral Remix', exact: true }).click();
    await page.getByRole('button', { name: 'Product Twist Reveal' }).click();
    await page.getByLabel('Your New Topic').fill('A tiny lantern opens. A hand presses the switch. Warm light shines through a paper shade.');
    await page.getByRole('button', { name: 'Veo 3', exact: true }).click();
    await page.getByRole('button', { name: 'Compile remix' }).click();
    await expect(page.getByRole('heading', { name: 'Remixed storyboard' })).toBeVisible();
    await expect(page.locator('.anchor-chips')).toContainText('3s hook · 7s build · 5s payoff');
    await expect(page.locator('.shots .shot')).toHaveCount(3);
    await expect(page.locator('[data-field="video"]').first()).toContainText('[Audio / SFX / Dialogue]');
    await expect(page.locator('[data-field="video"]').first()).not.toContainText('Measured orbit tracks');
    await page.getByRole('button', { name: 'Edit & Swap', exact: true }).click();
    await page.getByLabel('Edit mode').selectOption('background-relight');
    await expect(page.locator('[data-edit-frame="after"]')).toHaveAttribute('src', '/scenes/edit-background-relight-after.svg');
    await page.getByLabel('What should change?').fill('Place the original presenter in a studio with warm dusk light.');
    await page.getByRole('button', { name: 'Compile edit' }).click();
    await page.getByRole('button', { name: 'Copy edit' }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('## Preservation lock');

    const guide = page.getByRole('button', { name: 'Not sure? 3-step guide' });
    await expect(guide).toHaveAttribute('aria-expanded', 'false');
    await guide.click();
    await page.getByLabel('1. Goal / Workflow').selectOption('create');
    await page.getByLabel('2. Content Vibe').selectOption('eerie');
    await page.getByLabel('3. Target Model').selectOption('kling');
    await page.getByRole('button', { name: 'Apply direction' }).click();
    await expect(guide).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('button', { name: 'Create', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Mystery & Horror', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Kling', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-field="video"]').first()).toContainText('[Action & Physics]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test('each grouped MCP playground tool runs against the local Pages Function', async ({ page }) => {
  await page.goto('/mcp/');
  const select = page.getByLabel('Tool', { exact: true });
  const tools = await select.locator('option').allTextContents();
  expect(tools).toHaveLength(15);
  await expect(select.locator('optgroup')).toHaveCount(4);
  for (const tool of tools) {
    await select.selectOption(tool);
    const [response] = await Promise.all([
      page.waitForResponse(response => response.url().endsWith('/api/mcp')),
      page.getByRole('button', { name: 'Run tool' }).click(),
    ]);
    expect(response.status(), tool).toBe(200);
    await expect(page.locator('#tool-status'), tool).toHaveText('Tool call completed.');
    expect(JSON.parse((await response.json()).result.content[0].text), tool).toBeTruthy();
  }
});
