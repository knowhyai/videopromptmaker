import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileStoryboard, defaults, storyboardMarkdown } from '../src/lib/compiler';
import { platformLinks, resolvePlatformLink } from '../src/lib/platform-links';

const screenshotDir = process.env.VPM_R3_SCREENSHOTS;
const targets = [
  ['/', 'en-home'], ['/zh/', 'zh-home'], ['/zh/anime-drama/', 'zh-anime'],
  ['/zh/seedance/', 'zh-seedance'], ['/zh/mcp/', 'zh-mcp'],
] as const;
const viewports = [
  { label: 'desktop', width: 1440, height: 900 },
  { label: 'mobile', width: 390, height: 844 },
];
const board = compileStoryboard({
  ...defaults('anime-drama', 'seedance'), idea: '夜班邮差发现一封寄自明天的信。她打开信封，看到自己写下的预警。她在列车关门前回头。',
  language: 'zh',
});
board.shots[0].action = '邮差认出明天的邮戳，攥紧蓝色夹克下的信封。';
board.shots[0].video = '[主体锚点] 夜班邮差，蓝色夹克。\n[动作与运镜] 轨道推进，停在明天的邮戳上。';
board.shots[0].title = '明天的邮戳';
board.shots[1].title = '信里的预警';
board.shots[2].title = '最后一班列车';
const markdown = storyboardMarkdown(board);

for (const { label, width, height } of viewports) {
  for (const [url, name] of targets) {
    test(`R3 ${label} ${url} has a compact, static and usable layout`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const errors: string[] = [];
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      page.on('pageerror', error => errors.push(error.message));
      expect((await page.goto(url))?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const zh = url.startsWith('/zh/');
      await expect(page.locator('html')).toHaveAttribute('lang', zh ? 'zh-Hans' : 'en');
      const dimensions = await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, image => image.decode().catch(() => undefined)));
        return { overflows: document.documentElement.scrollWidth > innerWidth, broken: Array.from(document.images).filter(image => !image.naturalWidth).map(image => image.src) };
      });
      expect(dimensions).toEqual({ overflows: false, broken: [] });
      expect(await page.locator('.header-inner a').count()).toBeLessThanOrEqual(7);
      if (name === 'zh-mcp') {
        await expect(page.locator('#tool option')).toHaveCount(15);
        await page.getByRole('button', { name: '运行工具' }).click();
        await expect(page.getByText('工具调用完成。')).toBeVisible();
        await expect(page.locator('#response')).toContainText('anime-drama');
      } else {
        const pills = page.locator('.model-pills button');
        await expect(pills).toHaveText([zh ? '即梦 Seedance' : 'Seedance', zh ? '可灵 Kling' : 'Kling', 'Veo 3', 'Sora 2', 'Wan / Gen-4']);
        expect(await pills.evaluateAll(elements => elements.every(pill => {
          const range = document.createRange();
          range.selectNodeContents(pill);
          const text = [...range.getClientRects()].filter(rect => rect.width > 0);
          const bounds = pill.getBoundingClientRect();
          return text.length === 1 && text[0].left >= bounds.left && text[0].right <= bounds.right;
        }))).toBe(true);
        await expect(page.locator('.shots .shot')).toHaveCount(3);
        await expect(page.locator('dialog')).toBeHidden();
        if (zh) await expect(page.locator('#language')).toHaveValue('zh');
        if (label === 'desktop') {
          const hero = await page.locator('.hero').boundingBox();
          expect(hero?.height).toBe(132);
          const y = await page.locator('.shot-top').evaluateAll(frames => frames.map(frame => frame.getBoundingClientRect().top));
          expect(new Set(y).size).toBe(1);
        }
      }
      if (screenshotDir && (name === 'zh-home' || (name === 'zh-seedance' && label === 'desktop'))) {
        mkdirSync(screenshotDir, { recursive: true });
        await page.screenshot({ path: join(screenshotDir, `r3-${name}-${label}.png`), animations: 'disabled' });
      }
      expect(errors).toEqual([]);
    });
  }

  test(`R3 ${label} equivalent language links preserve query and anchor`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/anime-drama/?source=qa#studio');
    await page.locator('[data-language-switch]').click();
    await expect(page).toHaveURL('/zh/anime-drama/?source=qa#studio');
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL('/anime-drama/?source=qa#studio');
  });
}

test('R3 desktop pastes a storyboard, copies shots, re-exports JSON and opens the configured model', async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/zh/anime-drama/');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  await page.locator('.export summary').click();
  await page.getByRole('button', { name: /复制导演指令/ }).click();
  await expect.poll(clipboard).toContain('Track anime-drama; model seedance; aspect ratio 9:16; exactly 3 numbered shots');
  await page.getByRole('button', { name: '导入 STORYBOARD.md' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: '显示分镜' }).click();
  await expect(dialog.getByRole('status')).toContainText('请粘贴');
  await expect(page.locator('.shots .shot')).toHaveCount(3);
  await dialog.getByLabel('分镜 Markdown', { exact: true }).fill(markdown);
  await dialog.getByRole('button', { name: '显示分镜' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.shots h3')).toHaveText(['明天的邮戳', '信里的预警', '最后一班列车']);
  await expect(page.locator('.shots .shot-caption').first()).toContainText('邮差');
  expect(await page.locator('.shot-top').evaluateAll(frames => new Set(frames.map(frame => frame.getBoundingClientRect().top)).size)).toBe(1);
  if (screenshotDir) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: join(screenshotDir, 'r3-import-storyboard-desktop.png'), animations: 'disabled' });
  }

  await page.getByRole('button', { name: '复制第 01 镜提示词' }).click();
  await expect.poll(clipboard).toBe(board.shots[0].video);
  await page.locator('.export summary').click();
  await expect(page.getByRole('button', { name: '复制 MCP 调用' })).toBeHidden();
  await page.getByRole('button', { name: '复制全部提示词' }).click();
  await expect.poll(clipboard).toContain('明天的邮戳');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'JSON', exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('STORYBOARD.json');
  expect(JSON.parse(readFileSync((await download.path())!, 'utf8')).shots[0].video).toBe(board.shots[0].video);

  await page.locator('.export summary').click();
  const expected = resolvePlatformLink(platformLinks.seedance, 'zh');
  const link = page.getByRole('link', { name: '复制并去即梦生成' });
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await context.route(expected.url, route => route.fulfill({ body: 'Test destination' }));
  const popupPromise = context.waitForEvent('page');
  await link.click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  expect(popup.url()).toBe(expected.url);
  expect(await popup.evaluate(() => window.opener)).toBeNull();
  await popup.close();
  await expect.poll(clipboard).toBe(board.shots[0].video);
  expect(errors).toEqual([]);
});

test('R3 mobile accepts a dropped Markdown file and keeps original input after a rejected file', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/zh/seedance/');
  await page.getByRole('button', { name: '导入 STORYBOARD.md' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('选择 Markdown 文件').setInputFiles({ name: 'script.txt', mimeType: 'text/plain', buffer: Buffer.from(markdown) });
  await expect(dialog.getByRole('status')).toContainText('请选择');
  const transfer = await page.evaluateHandle(content => {
    const data = new DataTransfer();
    data.items.add(new File([content], 'STORYBOARD.md', { type: 'text/markdown' }));
    return data;
  }, markdown);
  await dialog.dispatchEvent('drop', { dataTransfer: transfer });
  await expect(dialog.getByLabel('分镜 Markdown', { exact: true })).toHaveValue(markdown);
  await dialog.getByRole('button', { name: '显示分镜' }).click();
  await expect(page.locator('.shots h3').first()).toHaveText('明天的邮戳');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
