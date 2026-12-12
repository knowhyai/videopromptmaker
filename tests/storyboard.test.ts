import { describe, expect, it } from 'vitest';
import { modelIds } from '../src/lib/catalog';
import { compileStoryboard, defaults, storyboardMarkdown } from '../src/lib/compiler';
import { platformLinks, resolvePlatformLink } from '../src/lib/platform-links';
import { directorPrompt, parseStoryboardMarkdown, parse_storyboard_markdown, storyboardImportLimit } from '../src/lib/storyboard-parser';

const chinese = [
  '## 角色锚点',
  '阿禾穿蓝色风衣，手拿铜钥匙。',
  '',
  '## 镜头 01｜00:00 ～ 00:03｜门响了',
  '细节特写 · 85mm · 缓慢推进',
  '',
  '### 画面动作 / Action',
  '阿禾停在门前。',
  '- **旁白：** 门后传来一声轻响。',
  '### 视频模型提示词 / Video model prompt',
  '手持钥匙特写，侧光扫过指尖。',
  '### 首帧图像提示词',
  '蓝色袖口，钥匙悬在锁前。',
  '### 负面约束',
  '避免手指畸变。',
].join('\n');

describe('STORYBOARD.md import', () => {
  it.each(modelIds)('round-trips the current %s artifact and keeps prompt bodies', model => {
    const board = compileStoryboard({ ...defaults('anime-drama', model), shots: 5 });
    const imported = parseStoryboardMarkdown(storyboardMarkdown(board));
    expect(imported.shots).toEqual(board.shots);
    expect(imported.anchor).toBe(board.anchor);
    expect(imported.direction).toEqual(board.direction);
    expect(imported.total).toBe(board.total);
    expect(parse_storyboard_markdown).toBe(parseStoryboardMarkdown);
  });

  it.each(['zh', 'both'])('preserves %s compiler output through Markdown export', language => {
    const board = compileStoryboard({ ...defaults('cinematic'), language });
    const parsed = parseStoryboardMarkdown(storyboardMarkdown(board));
    expect(parsed.direction.language).toBe(language);
    expect(parsed.shots).toEqual(board.shots);
  });

  it('reads a BOM, Windows newlines, Markdown fences, Chinese headings and inline bold fields', () => {
    const md = '\uFEFF这里是分镜。\r\n\r\n~~~markdown\r\n# 分镜脚本\r\n' + chinese.replaceAll('\n', '\r\n') + '\r\n~~~\r\n祝创作顺利！';
    const result = parseStoryboardMarkdown(md, { track: 'anime-drama', model: 'kling', ratio: '9:16' });
    expect(result.direction).toMatchObject({ track: 'anime-drama', model: 'kling', ratio: '9:16', shots: 1, language: 'zh' });
    expect(result.shots[0]).toMatchObject({ title: '门响了', time: '00:00–00:03', frame: 'close', audio: '门后传来一声轻响。', guard: '避免手指畸变。' });
    expect(parseStoryboardMarkdown(storyboardMarkdown(result)).shots).toEqual(result.shots);
  });

  it('retains inner fenced prompt text and accepts fractional and padded timestamps', () => {
    const md = chinese.replace('00:03', '0:03.500').replace('阿禾停在门前。', '~~~text\n阿禾停在门前。\n## Shot 02 is a literal\n~~~');
    const result = parseStoryboardMarkdown(md);
    expect(result.total).toBe(3.5);
    expect(result.shots[0].action).toContain('## Shot 02 is a literal');
    expect(result.shots[0].time).toBe('00:00–00:03.500');
    expect(parseStoryboardMarkdown(storyboardMarkdown(result)).shots).toEqual(result.shots);
  });

  it.each([
    ['', /paste or choose/i],
    ['x'.repeat(storyboardImportLimit + 1), /200,000/u],
    [chinese.replace('## 角色锚点', '## 漏了标题'), /anchor/u],
    [chinese.split('## 镜头')[0], /no numbered shots/i],
    [chinese.replace('镜头 01', '镜头 02'), /expected shot 1/i],
    [chinese.replace('00:03', '00:00'), /invalid or overlapping/i],
    [chinese.replace('00:03', '00:61'), /seconds below 60/u],
    [chinese.replace('00:00 ～ 00:03', '时间待定'), /start and end time/u],
    [chinese.replace('避免手指畸变。', ''), /missing the guard/u],
    ['Format VPM 2.0\n' + chinese, /unsupported storyboard format/i],
    [chinese + '\n' + chinese.slice(chinese.indexOf('## 镜头')).replace('镜头 01', '镜头 02'), /overlapping/u],
  ])('validates malformed input %#', (md, reason) => {
    expect(() => parseStoryboardMarkdown(md)).toThrow(reason);
  });

  it('directs the external model using the active settings and v1 fields', () => {
    const direction = { ...defaults('stick-figure', 'veo'), ratio: '9:16', shots: 8, language: 'both' } as const;
    const prompt = directorPrompt(direction);
    expect(prompt).toContain('Track stick-figure; model veo; aspect ratio 9:16; exactly 8 numbered shots');
    expect(prompt).toContain('Simplified Chinese');
    for (const heading of ['# STORYBOARD', '## Character & visual bible', '### Action', '### Narration / dialogue cue', '### Video model prompt', '### First-frame image prompt', '### Negative guard']) expect(prompt).toContain(heading);
  });
});

describe('platform destinations', () => {
  it.each(modelIds)('uses HTTPS and no sponsored attribute for the %s official link', model => {
    for (const locale of ['en', 'zh'] as const) {
      const link = resolvePlatformLink({ ...platformLinks[model], affiliateUrl: undefined, isSponsored: false }, locale);
      expect(new URL(link.url).protocol).toBe('https:');
      expect(link.label).toMatch(locale === 'en' ? /^Copy Shot 1 & open /u : /^复制首镜并/u);
      expect(link.rel).toBe('noopener noreferrer');
      expect(link.disclosure).toBe('');
    }
  });
  it('localizes Seedance destinations and label', () => {
    expect(resolvePlatformLink({ ...platformLinks.seedance, affiliateUrl: undefined }, 'en').url).toBe('https://dreamina.capcut.com/');
    expect(resolvePlatformLink({ ...platformLinks.seedance, affiliateUrl: undefined }, 'zh')).toMatchObject({ url: 'https://jimeng.jianying.com/', label: '复制首镜并打开 即梦' });
  });
  it('marks referral overrides and explicitly sponsored official links', () => {
    const affiliateUrl = 'https://dreamina.capcut.com/?ref=example';
    expect(resolvePlatformLink({ ...platformLinks.seedance, affiliateUrl }, 'en')).toMatchObject({ url: affiliateUrl, rel: 'noopener noreferrer sponsored', disclosure: expect.stringContaining('commission') });
    expect(resolvePlatformLink({ ...platformLinks.kling, isSponsored: true }, 'zh').disclosure).toContain('佣金');
    expect(() => resolvePlatformLink({ ...platformLinks.kling, affiliateUrl: 'javascript:alert(1)' }, 'en')).toThrow(/HTTPS/u);
  });
});

it('preserves explicit metadata and title punctuation, warning about timing without rejecting the file', () => {
  const board = compileStoryboard({ idea: '雨夜', language: 'en', energy: 'dynamic', style: 2 });
  board.shots[0].title = '雨_夜';
  const md = storyboardMarkdown(board);
  const parsed = parseStoryboardMarkdown(md.replace('15s', '25s').replace('00:00', '00:02').replace('00:05–', '00:06–'));
  expect(parsed.direction).toEqual(board.direction);
  expect(parsed.inferredFields).toEqual([]);
  expect(parsed.shots[0].title).toBe('雨_夜');
  expect(parsed.warnings.map(w => w.slice(0, 7))).toEqual(['Shot 01', 'Shot 02', 'Shot 03']);
  expect(parseStoryboardMarkdown(md.replace(/ · language=.*/u, '')).inferredFields).toContain('language');
});
