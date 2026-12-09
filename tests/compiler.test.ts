import { describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { compileStoryboard, defaults, lintPrompt, storyboardCall, storyboardMarkdown } from '../src/lib/compiler';
import { durations, modelIds, trackIds, tracks } from '../src/lib/catalog';

describe('storyboard compiler', () => {
  it.each(trackIds)('compiles all %s starters at each supported length', track => {
    for (const preset of tracks[track].starters) for (const count of [3, 5, 8] as const) {
      const direction = { ...defaults(track), idea: preset.idea.en, shots: count };
      const board = compileStoryboard(direction);
      expect(compileStoryboard(direction)).toEqual(board);
      expect(board.anchor).toContain(preset.anchor.en);
      expect(board.shots).toHaveLength(count);
      expect(board.total).toBe(durations[count]);
      expect(board.shots[0].start).toBe(0);
      expect(board.shots.at(-1)?.end).toBe(board.total);
      board.shots.forEach((shot, index) => {
        expect(shot.end).toBeGreaterThan(shot.start);
        if (index) expect(shot.start).toBe(board.shots[index - 1].end);
        expect(shot.video).toContain(preset.anchor.en);
        expect(shot.guard).toContain(tracks[track].guard.en);
        expect(shot.framing).toContain(direction.ratio);
        expect(shot.firstFrame).toContain('Still opening frame');
      });
      if (track === 'faceless' || track === 'shorts-script') expect(board.shots[0].end).toBe(3);
    }
  });
  const signatures = ['[Audio + Continuity]', '[Action & Physics]', '[Audio / SFX / Dialogue]', 'One continuous take.', 'Motion:'];
  it.each(modelIds.map((model, index) => [model, signatures[index]] as const))('formats %s without changing the edit', (model, marker) => {
    const board = compileStoryboard({ model, idea: 'Rain hits a stationary train.' });
    expect(board.shots[0].video).toContain(marker);
    expect(board.shots.map(shot => shot.time)).toEqual(['00:00–00:05', '00:05–00:10', '00:10–00:15']);
  });
  it('renders Chinese and bilingual templates while preserving a custom idea', () => {
    const board = compileStoryboard({ idea: '小猫观察水洼里的月亮。', language: 'both', model: 'seedance' });
    expect(board.shots[0].video).toContain('[Subject Anchor]');
    expect(board.shots[0].video).toContain('[主体锚点]');
    expect(board.shots[0].video).toContain('小猫观察水洼里的月亮');
    expect(compileStoryboard({ track: 'anime-drama', language: 'zh' }).shots[0].title).toBe('开场钩子');
  });
  it.each([{ track: 'none' }, { model: 2 }, { idea: ' ' }, { shots: 4 }, { ratio: '4:3' }, { style: 3 }, { language: 'xx' }, { energy: 'toString' }])('validates invalid inputs %o', input => {
    expect(() => compileStoryboard(input)).toThrow();
  });
  it('exports the contract and exact matching tool input', () => {
    const board = compileStoryboard({ track: 'kids-animation', language: 'zh', shots: 8 });
    expect(storyboardMarkdown(board)).toMatch(/^# STORYBOARD/);
    expect(storyboardMarkdown(board)).toContain('## Shot 08');
    expect(storyboardMarkdown(board)).toContain('### First-frame image prompt');
    expect(storyboardCall(board.direction).params.name).toBe('compile_kids_animation_storyboard');
    expect(storyboardCall(board.direction).params.arguments).toMatchObject({ language: 'zh', shots: 8 });
  });
  it('provides a child-safe guard and gentle pacing for the fast setting', () => {
    const board = compileStoryboard({ track: 'kids-animation', energy: 'viral' });
    expect(board.shots[0].framing).toContain('locked frame');
    expect(board.shots[0].guard).toContain('unsafe imitable behavior');
  });
});

describe('linter', () => {
  it('accepts subject, action, framing, and light', () => {
    expect(lintPrompt('A locked overhead camera follows a brass key sliding across a desk in warm sidelight.')).toEqual({ valid: true, findings: [] });
    expect(lintPrompt('固定机位俯拍一枚黄铜钥匙从旧书滑到暖色侧光下的木桌，滑动逐渐减速并停稳。').valid).toBe(true);
  });
  it('reports short/conflicting/long prompts', () => {
    expect(lintPrompt('It moves.').findings.map(result => result.code)).toEqual(['thin-action', 'missing-framing', 'missing-light']);
    expect(lintPrompt('Static camera with a whip pan follows a bike through hard daylight.').findings.some(result => result.code === 'camera-conflict')).toBe(true);
    expect(lintPrompt('Long prompt. '.repeat(120)).findings.some(result => result.code === 'long-prompt')).toBe(true);
    expect(() => lintPrompt(' ')).toThrow();
  });
});

describe('standalone skill', () => {
  const cli = 'skills/videopromptmaker/scripts/vpm-cli.mjs';
  const run = (...args: string[]) => execFileSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
  it('matches the shared source exactly in JSON and Markdown across all tracks', () => {
    for (const [index, track] of trackIds.entries()) {
      const model = modelIds[index % modelIds.length];
      const idea = '一只水獭沿着河岸寻找月亮倒影。';
      const options = ['--track', track, '--model', model, '--idea', idea, '--shots', '5', '--language', 'both'];
      const board = compileStoryboard({ track, model, idea, shots: 5, language: 'both' });
      expect(JSON.parse(run(...options, '--format', 'json'))).toEqual(board);
      expect(run(...options, '--format', 'md')).toBe(storyboardMarkdown(board));
    }
  });
  it('lints and rejects invalid flags', () => {
    expect(JSON.parse(run('--lint', 'It moves.')).valid).toBe(false);
    const result = spawnSync(process.execPath, [cli, '--idea', 'Rain.', '--shots', '4'], { encoding: 'utf8' });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/3, 5, or 8/);
  });
});
