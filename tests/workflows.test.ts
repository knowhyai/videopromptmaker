import { parseStoryboardMarkdown } from '../src/lib/storyboard-parser';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { trackIds, tracks } from '../src/lib/catalog';
import { compileStoryboard, trackTools } from '../src/lib/compiler';
import { heroArt, sceneArt } from '../src/lib/filmstrip';
import { clarifyVideoBrief, compileSceneEdit, editMarkdown, editModeIds, editModes, remixMarkdown, remixStarters, remixViral } from '../src/lib/workflows';

const cli = (...args: string[]) => execFileSync(process.execPath, ['scripts/vpm-cli.mjs', ...args], { encoding: 'utf8' });

describe('new creator tracks', () => {
  it.each([
    ['pov-first-person', 'Eye-Level Subjective POV', 'sleeve', 'third-person cuts'],
    ['talking-pets', 'Medium Two-Shot', 'fur markings', 'breed drift'],
    ['mystery-horror', 'Detail Close-Up', 'clue location', 'gratuitous gore'],
    ['product-ad', 'Detail Close-Up', 'label placement', 'invented claims'],
  ] as const)('directs %s with distinctive continuity and artwork', (track, frame, lock, guard) => {
    expect(tracks[track].starters).toHaveLength(3);
    expect(existsSync('public' + heroArt(track))).toBe(true);
    for (const [index, starter] of tracks[track].starters.entries()) {
      const board = compileStoryboard({ track, model: 'kling', idea: starter.idea.en, language: 'both' });
      expect(board.shots[0]).toMatchObject({ start: 0, end: 3, framing: expect.stringContaining(frame) });
      expect(board.anchor).toContain(lock);
      expect(board.shots[0].video).toContain(guard);
      expect(board.shots[0].action).toContain(starter.scenes[0].zh);
      expect(board.shots.map(shot => shot.end)).toEqual([3, 9, 15]);
      for (const beat of [0, 1, 2]) expect(existsSync('public' + sceneArt(track, index, beat))).toBe(true);
    }
  });
});

describe('Viral Remix', () => {
  it.each(remixStarters)('deconstructs $label with a distinct timing and camera recipe', ({ outline, topic, track }) => {
    const result = remixViral({ outline, topic, track, model: 'veo' });
    expect(result.board.shots).toHaveLength(3);
    expect(result.board.shots[0].end).toBe(3);
    expect(result.board.shots[2].end).toBe(15);
    expect(result.board.shots.map(shot => shot.start)).toEqual([0, 3, result.board.shots[1].end]);
    expect(result.board.shots[0].video).toContain('[Audio / SFX / Dialogue]');
    expect(new Set(result.board.shots.map(shot => shot.framing)).size).toBe(3);
    expect(JSON.stringify(result)).not.toContain(outline);
  });
  it('transfers cadence and timestamps without copying source subjects', () => {
    const result = remixViral({
      outline: '0–3s: Macro close-up of SOURCE-MASCOT. 3–11s: Orbit over the SOURCE-LANDMARK. 11–15s: Slow pullback.',
      topic: 'A cup rocks on a ledge. A hand balances it. The cup stands upright.', track: 'product-ad', model: 'kling',
    });
    expect(result.deconstruction).toEqual({ hook: 'Detail before context', pacing: '3s hook · 8s build · 4s payoff', cadence: 'Detail → orbit → pullback' });
    expect(JSON.stringify(result)).not.toContain('SOURCE-');
    expect(result.board.shots[1].video).toContain('A hand balances it');
    expect(result.board.shots[2].video).toContain('slow reveal pullback');
  });
  it('rejects empty outlines and reused source subject matter', () => {
    expect(() => remixViral({ outline: '', topic: 'New subject' })).toThrow(/reference outline/);
    expect(() => remixViral({ outline: 'Open on the cobalt hotel sign!', topic: 'THE COBALT-HOTEL SIGN' })).toThrow(/original subject matter/);
  });
});

describe('Subject and scene edit', () => {
  it.each(editModeIds)('produces all directive fields for %s', editMode => {
    const mode = editModes[editMode];
    const edit = compileSceneEdit({ editMode, model: 'kling', idea: mode.sample });
    expect(edit.directive).toContain(mode.sample);
    expect(edit.directive).toContain('contact and inertia');
    expect(edit.preservationLock).toBe(mode.lock);
    expect(edit.negativeGuard).toContain(mode.guard);
    expect(editMarkdown(edit)).toContain('## Negative guard');
    expect(existsSync(`public/scenes/edit-${editMode}-before.svg`)).toBe(true);
    expect(existsSync(`public/scenes/edit-${editMode}-after.svg`)).toBe(true);
  });
  it.each(['Replace her face with a different face.', 'Copy this celebrity’s voice.', '换脸成某位演员。'])('rejects identity substitution: %s', idea => {
    expect(() => compileSceneEdit({ editMode: 'presenter-gesture', idea })).toThrow(/original subject/);
  });
  it('rejects unknown modes and models', () => {
    expect(() => compileSceneEdit({ editMode: 'invalid', idea: 'Replace the prop.' })).toThrow(/supported edit mode/);
    expect(() => compileSceneEdit({ model: 'invalid', idea: 'Replace the prop.' })).toThrow(/supported model/);
  });
});

describe('Socratic intake', () => {
  it('offers three choices with valid recommended defaults', () => {
    const vague = clarifyVideoBrief({ idea: 'A nice video' });
    expect(vague.status).toBe('needs-direction');
    expect(vague.questions).toHaveLength(3);
    for (const question of vague.questions) expect(question.choices).toContain(question.recommended);
  });
  it('routes a specific POV premise without follow-up questions', () => {
    const ready = clarifyVideoBrief({ idea: 'A first-person astronaut anchors a tether above Earth in Veo.' });
    expect(ready).toMatchObject({ status: 'ready', questions: [], plan: { tool: 'compile_pov_first_person', arguments: { model: 'veo' } } });
  });
  it('honors guided vibe and routes user-authored remix and edit briefs', () => {
    expect(clarifyVideoBrief({ idea: 'A garden', vibe: 'eerie' }).plan?.tool).toBe(trackTools['mystery-horror']);
    const { outline, topic } = remixStarters[0];
    const remix = clarifyVideoBrief({ outline, topic, model: 'wan' });
    expect(remix).toMatchObject({ status: 'ready', plan: { tool: 'deconstruct_and_remix_viral', arguments: { outline, topic, model: 'wan' } } });
    expect(clarifyVideoBrief({ idea: 'Replace the background behind the product with a pale pink wall.' })).toMatchObject({
      status: 'ready', plan: { tool: 'compile_subject_scene_edit', arguments: { editMode: 'background-relight' } },
    });
  });
});

describe('bundled offline CLI', () => {
  it.each(trackIds)('compiles %s through the repo entry point', track => {
    const result = JSON.parse(cli('--track', track, '--idea', 'A paper lantern rises above a quiet lake.', '--format', 'json'));
    expect(result).toMatchObject({ version: '1.0', direction: { track }, total: 15 });
  });
  it('exports remix, edit, clarification, and lint output', () => {
    const { outline, topic } = remixStarters[1];
    expect(cli('--mode', 'remix', '--outline', outline, '--topic', topic)).toContain('# Remix structure');
    expect(cli('--mode', 'edit', '--edit-mode', 'background-relight', '--idea', 'A room with violet dusk light.')).toContain('## Preservation lock');
    expect(JSON.parse(cli('--clarify')).questions).toHaveLength(1);
    expect(JSON.parse(cli('--lint', 'A cup.')).valid).toBe(false);
  });
  it('returns a nonzero exit for unsafe edit input', () => {
    expect(() => execFileSync(process.execPath, ['scripts/vpm-cli.mjs', '--mode', 'edit', '--idea', 'A celebrity face swap'], { stdio: 'pipe' })).toThrow();
  });
});

it.each(['1:1', '9:16', '16:9'])('keeps explicit cuts and remix headers for %s', ratio => {
  const result = remixViral({ outline: '0–2s: Tilt. 2–6s: Zoom. 6–15s: Lock.', topic: '猫跑过窗台。', language: 'zh', ratio });
  expect(result.board.shots.map(shot => shot.end)).toEqual([2, 6, 15]);
  expect(result.board.shots[1].framing).toContain('变焦');
  const md = remixMarkdown(result);
  const board = parseStoryboardMarkdown(md);
  expect(board.direction).toMatchObject({ language: 'zh', ratio });
  expect(remixMarkdown({ board, deconstruction: board.deconstruction! })).toEqual(md);
  expect(remixViral({ outline: 'Open on a cut.', topic: 'Kitten' }).deconstruction.pacing).toContain('default pacing');
});

it('uses Chinese edit templates in the packaged CLI', () => {
  expect(cli('--mode', 'edit', '--idea', '换成蓝衬衫', '--edit-mode', 'outfit-restyle', '--language', 'zh')).toContain('## 保留要素');
});

it('partitions every custom event and normalizes kids energy', () => {
  const idea = 'A blue car parks. A child exits. The child picks up a bag. A dog appears. It wags its tail.';
  const board = compileStoryboard({ idea, track: 'kids-animation', energy: 'viral' });
  expect(board.direction.energy).toBe('calm');
  expect(board.shots.map(s => s.action.match(/“(.+)”/u)?.[1]).join(' ')).toBe(idea);
  expect(board.shots[0].video).not.toContain('dog appears');
});
