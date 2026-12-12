import { platformLinks, resolvePlatformLink } from '../src/lib/platform-links';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bilingualPaths, englishPaths, publicPaths } from '../src/lib/routes';
import { trackEditorial } from '../src/lib/track-guides';

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

describe('production static output', () => {
  it('contains zero references to any excluded domain', () => {
    const excluded = ['knowhy', 'uidesignmd', 'pixelartvfx', 'noaitell'].map((domain, index) => domain + '.' + (index ? 'com' : 'net'));
    const matches = files('dist').filter(file => excluded.some(domain => readFileSync(file).toString('latin1').toLowerCase().includes(domain)));
    expect(matches).toEqual([]);
  });
  it('has canonical HTML and sitemap dates for every public page', () => {
    const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
    expect(sitemap.match(/<lastmod>/g)).toHaveLength(publicPaths.length);
    for (const path of publicPaths) {
      const url = `https://videopromptmaker.com${path}`;
      const html = readFileSync(join('dist', path, 'index.html'), 'utf8');
      expect(html).toContain(`rel="canonical" href="${url}"`);
      expect(sitemap).toContain(`<loc>${url}</loc><lastmod>`);
      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
      if (path.startsWith('/guides/') && path !== '/guides/') expect(html).toContain('"@type":"Article"');
    }
    const home = readFileSync('dist/index.html', 'utf8');
    expect(home).toContain('"@type":"SoftwareApplication"');
    expect(home).toContain('"@type":"FAQPage"');
  });
  it('publishes the six pre-selected interactive landings in the sitemap and llms guide', () => {
    const llms = readFileSync('dist/llms.txt', 'utf8');
    const routes = ['pov-first-person', 'talking-pets', 'mystery-horror', 'product-ad', 'viral-remix', 'scene-edit'];
    expect(englishPaths).toHaveLength(25);
    for (const id of routes) {
      expect(llms).toContain(`https://videopromptmaker.com/${id}/`);
      const html = readFileSync(`dist/${id}/index.html`, 'utf8');
      expect(html).toContain(id === 'viral-remix' || id === 'scene-edit' ? `data-workflow="${id}"` : `data-track="${id}"`);
    }
  });
  it('pairs all 17 Chinese routes with static English equivalents and self canonicals', () => {
    const llms = readFileSync('dist/llms.txt', 'utf8');
    const expected = ['/', '/anime-drama/', '/faceless/', '/shorts-script/', '/stick-figure/', '/kids-animation/', '/pov-first-person/', '/talking-pets/', '/mystery-horror/', '/product-ad/', '/seedance/', '/kling/', '/veo/', '/viral-remix/', '/scene-edit/', '/mcp/', '/skill/'];
    expect([...bilingualPaths].sort()).toEqual(expected.sort());
    for (const path of expected) {
      const zhPath = `/zh${path}`;
      const en = readFileSync(join('dist', path, 'index.html'), 'utf8');
      const zh = readFileSync(join('dist', zhPath, 'index.html'), 'utf8');
      expect(llms).toContain(`https://videopromptmaker.com${zhPath}`);
      expect(zh).toContain('<html lang="zh-Hans">');
      expect(zh).toMatch(/<h1[^>]*>[^<]*\p{Script=Han}/u);
      expect(en).toContain('<html lang="en">');
      expect(en).toContain(`data-language-switch href="${zhPath}"`);
      expect(zh).toContain(`data-language-switch href="${path}"`);
      for (const html of [zh, en]) {
        expect(html).toContain(`hreflang="zh-Hans" href="https://videopromptmaker.com${zhPath}"`);
        expect(html).toContain(`hreflang="en" href="https://videopromptmaker.com${path}"`);
        expect(html).toContain(`hreflang="x-default" href="https://videopromptmaker.com${path}"`);
        const model = html.match(/data-model="([^"]+)"/u)?.[1] as keyof typeof platformLinks;
        if (model) {
          const config = platformLinks[model];
          const link = resolvePlatformLink(config, html === zh ? 'zh' : 'en');
          const launch = html.match(/<a [^>]*data-platform-launch[^>]*>/u)?.[0];
          if (config.affiliateUrl || config.isSponsored) {
            expect(launch).toContain('rel="noopener noreferrer sponsored"');
            expect(link.disclosure).toMatch(/commission|佣金/u);
            expect(html).toContain(`data-platform-disclosure>${link.disclosure}</span>`);
          } else {
            expect(launch).toContain('rel="noopener noreferrer"');
            expect(html).not.toContain('rel="noopener noreferrer sponsored"');
          }
        }
      }
      if (path !== '/mcp/' && path !== '/skill/') {
        expect(zh).toContain('value="zh" selected');
        expect(zh).toContain('"@type":"FAQPage"');
        expect(zh).toContain('class="shot"');
      }
    }
  });
  it('keeps each track guide between 600 and 800 words', () => {
    for (const [track, guide] of Object.entries(trackEditorial)) {
      const count = guide.sections.flat().join(' ').trim().split(/\s+/).length;
      expect(count, track).toBeGreaterThanOrEqual(600);
      expect(count, track).toBeLessThanOrEqual(800);
      expect(readFileSync(`dist/${track}/index.html`, 'utf8')).toContain('"@type":"FAQPage"');
    }
  });
  it('provides crawler policy and a 1200×630 PNG preview', () => {
    const policy = readFileSync('dist/robots.txt', 'utf8');
    for (const agent of ['*', 'GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'Claude-Web', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended']) {
      expect(policy).toContain(`User-agent: ${agent}\nAllow: /`);
    }
    const png = readFileSync('dist/og-cover.png');
    expect(png.subarray(12, 16).toString()).toBe('IHDR');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});

it('discloses analytics and uses installed Skill paths with stdout first', () => {
  expect(readFileSync('dist/privacy/index.html', 'utf8')).toContain('static.cloudflareinsights.com/beacon.min.js');
  for (const path of ['dist/skill/index.html', 'dist/zh/skill/index.html', 'skills/videopromptmaker/SKILL.md']) {
    const guide = readFileSync(path, 'utf8');
    expect(guide).toContain('node scripts/vpm-cli.mjs');
    expect(guide).not.toMatch(/node skills\/|&gt; STORYBOARD.md/u);
  }
});
