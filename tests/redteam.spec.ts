import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const screenshots = process.env.VPM_SCREENSHOTS;
const story = 'A blue car parks. A child exits. The child picks up a bag. A dog appears. It wags its tail.';

async function openExport(page: Page) {
  if (!await page.locator('.export[open]').count()) await page.locator('.export summary').click();
}
async function copy(page: Page, action: string) {
  await openExport(page);
  await page.locator('[data-export="' + action + '"]').click();
  return page.evaluate(() => navigator.clipboard.readText());
}
async function json(page: Page) {
  await openExport(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export=json]').click()]);
  return JSON.parse(readFileSync(await download.path(), 'utf8'));
}
async function loadBoard(page: Page, md: string) {
  await page.locator('[data-import-open]').click();
  await page.locator('#import-markdown').fill(md);
  await page.locator('#import-form button[type=submit]').click();
  await expect(page.locator('.import-dialog')).toBeHidden();
}

for (const prefix of ['', '/zh']) {
  test('draft, import and remix parity ' + (prefix || 'en'), async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(prefix + '/');
    await page.locator('#idea').fill(story);
    await expect(page.locator('.platform-launch')).toBeHidden();
    await expect(page.locator('.output-actions')).toBeHidden();
    await expect(page.locator('.filmstrip')).toBeHidden();
    await expect(page.locator('[data-board-note]')).toBeVisible();
    await page.locator('[data-model-id=kling]').click();
    await expect(page.locator('.output-meta')).toContainText(prefix ? '构图参考' : 'Composition reference');
    await expect(page.locator('.shot-caption').last()).toContainText('A dog appears');
    const original = await json(page);
    expect(original.shots.map((s: { action: string }) => s.action.match(/“(.+)”/u)?.[1]).join(' ')).toBe(story);
    const md = await copy(page, 'all');
    await page.locator('[data-model-id=veo]').click();
    await page.locator('#idea').fill('');
    await page.locator('.studio-compile').click();
    await loadBoard(page, md);
    await expect(page.locator('#direction-form')).toHaveJSProperty('inert', true);
    expect(await copy(page, 'director')).toContain('model kling');
    expect(await copy(page, 'director')).toContain(story);
    expect(await json(page)).toEqual(original);
    await page.locator('[data-return-draft]').click();
    await expect(page.locator('#idea')).toHaveValue('');
    await page.locator('.shot-settings summary').click();
    await page.locator('#ratio').selectOption('1:1');
    await page.locator('#language').selectOption('zh');
    await page.locator('[data-workflow-id=viral-remix]').click();
    await page.locator('#remix-outline').fill('0–2s: Tilt. 2–6s: Zoom. 6–15s: Lock.');
    await page.locator('#remix-topic').fill('猫跳上窗台。蓝花开放。猫跳回地毯。');
    await page.locator('.studio-compile').click();
    await expect(page.locator('.timecode').nth(1)).toContainText('00:02–00:06');
    const remix = await json(page);
    expect(remix.board.direction).toMatchObject({ ratio: '1:1', language: 'zh' });
    expect(remix.board.shots.map((s: { end: number }) => s.end)).toEqual([2, 6, 15]);
    expect(await copy(page, 'director')).toMatch(/1:1.*Simplified Chinese[\s\S]+00:02–00:06/u);
    const artifact = await copy(page, 'all');
    await loadBoard(page, artifact);
    expect(await copy(page, 'all')).toBe(artifact);
    expect((await json(page)).board).toEqual(remix.board);
    expect(await copy(page, 'director')).toContain('## Shot 01 · 00:00–00:02');
    await copy(page, 'all');
    await page.locator('.export summary').click();
    await page.locator('#studio').evaluate(el => el.scrollIntoView());
    if (screenshots) await page.screenshot({ path: join(screenshots, prefix ? 'zh-remix.png' : 'en-remix.png') });
  });

  test('expanded mobile shot ' + (prefix || 'en'), async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(prefix + '/kids-animation/');
    await expect(page.locator('#energy option[value=viral]')).toBeDisabled();
    await page.locator('[data-model-id=wan]').click();
    await expect(page.locator('[data-platform-label]')).toHaveText(prefix ? '复制首镜并打开 Wan' : 'Copy Shot 1 & open Wan');
    const card = page.locator('.shot').first();
    expect((await card.boundingBox())!.width).toBeLessThan(195);
    await card.locator('summary').click();
    const metrics = await card.evaluate(el => {
      const text = el.querySelector('pre')!;
      el.scrollIntoView();
      return { width: el.clientWidth, body: text.clientWidth, font: parseFloat(getComputedStyle(text).fontSize), overflow: document.documentElement.scrollWidth - innerWidth };
    });
    console.log(prefix, metrics);
    expect(metrics.body).toBeGreaterThanOrEqual(300);
    expect(metrics.font).toBeGreaterThanOrEqual(14);
    expect(metrics.overflow).toBe(0);
    if (screenshots) await page.screenshot({ path: join(screenshots, prefix ? 'zh-expanded.png' : 'en-expanded.png') });
  });
}
test('Chinese guide and live playground defaults', async ({ page }) => {
  await page.goto('/zh/anime-drama/');
  await page.locator('.guide-trigger').click();
  await page.getByRole('button', { name: '应用导演方向' }).click();
  await expect(page.locator('[data-track-id=anime-drama]')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/zh/mcp/');
  for (const [tool, result] of [['compile_subject_scene_edit', '修改要求'], ['lint_video_prompt', '"valid": true']]) {
    await page.locator('#tool').selectOption(tool);
    await page.locator('#playground button[type=submit]').click();
    await expect(page.locator('#response')).toContainText(result);
  }
});
