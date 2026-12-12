import { describe, expect, it } from 'vitest';
import { handleMcp } from '../functions/api/mcp';
import { trackTools } from '../src/lib/compiler';
import { editModeIds, editModes, remixStarters, workflowIds } from '../src/lib/workflows';
import server from '../public/server.json';
import { modelIds, trackIds } from '../src/lib/catalog';

const endpoint = 'https://videopromptmaker.com/api/mcp';
const post = (body: unknown, headers: Record<string, string> = {}) => handleMcp(new Request(endpoint, {
  method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers }, body: JSON.stringify(body),
}));
const rpc = async (method: string, params = {}) => (await post({ jsonrpc: '2.0', id: 1, method, params })).json();
const call = async (name: string, args: unknown) => (await rpc('tools/call', { name, arguments: args })).result;

describe('MCP over HTTP', () => {
  it.each(['2025-03-26', '2024-11-05', 'unknown'])('negotiates %s', async protocolVersion => {
    const { result } = await rpc('initialize', { protocolVersion, clientInfo: { name: 'test', version: '1' }, capabilities: {} });
    expect(result.protocolVersion).toBe(protocolVersion === 'unknown' ? '2025-03-26' : protocolVersion);
    expect(result.serverInfo).toMatchObject({ name: 'videopromptmaker', version: server.version });
    expect(result.capabilities).toEqual({ resources: {}, prompts: {}, tools: {} });
  });
  it('lists fifteen annotated tools with all original names', async () => {
    const { result } = await rpc('tools/list');
    expect(result.tools).toHaveLength(15);
    expect(new Set(result.tools.map((tool: { name: string }) => tool.name)).size).toBe(15);
    expect(result.tools.map((tool: { name: string }) => tool.name)).toEqual(expect.arrayContaining([
      'list_video_tracks', 'compile_anime_drama_storyboard', 'compile_faceless_video_plan',
      'compile_shorts_script_shots', 'compile_stick_figure_animation', 'compile_kids_animation_storyboard',
      'adapt_prompt_for_model', 'lint_video_prompt', 'clarify_video_brief', 'deconstruct_and_remix_viral', 'compile_subject_scene_edit',
      'compile_pov_first_person', 'compile_talking_pets_skit', 'compile_mystery_horror_story', 'compile_product_ad_commercial',
    ]));
    for (const tool of result.tools) expect(tool.annotations).toEqual({
      readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false,
    });
  });
  it('executes list_video_tracks and lint_video_prompt', async () => {
    const list = await call('list_video_tracks', {});
    expect(JSON.parse(list.content[0].text).tracks).toHaveLength(10);
    const lint = await call('lint_video_prompt', { prompt: 'A cup.' });
    expect(JSON.parse(lint.content[0].text).findings).toHaveLength(3);
  });
  it.each(trackIds)('executes %s through its tool', async track => {
    const result = await call(trackTools[track], { idea: 'A cup catches the morning sun.', model: 'veo', shots: 5 });
    expect(JSON.parse(result.content[0].text)).toMatchObject({ direction: { track, model: 'veo' }, total: 30 });
  });
  it('lists and reads all resources', async () => {
    const { result } = await rpc('resources/list');
    expect(result.resources).toHaveLength(18);
    for (const [kind, ids] of [['tracks', trackIds], ['models', modelIds], ['workflows', workflowIds]] as const) {
      for (const id of ids) {
        const uri = `vpm://${kind}/${id}`;
        const read = await rpc('resources/read', { uri });
        expect(read.result.contents[0].uri).toBe(uri);
        expect(JSON.parse(read.result.contents[0].text).id).toBe(id);
      }
    }
  });
  it('lists and gets all six prompts', async () => {
    const { result } = await rpc('prompts/list');
    expect(result.prompts.map((entry: { name: string }) => entry.name)).toEqual(['direct_anime_episode', 'create_faceless_short', 'direct_kids_story', 'socratic_video_kickoff', 'remix_viral_short', 'edit_product_scene']);
    for (const { name } of result.prompts) {
      const args = name === 'remix_viral_short' ? { outline: 'A fast cut and a reveal.', topic: 'A careful test.' } : { idea: 'A careful test.' };
      const response = await rpc('prompts/get', { name, arguments: args });
      expect(response.result.messages[0].role).toBe('user');
      expect(response.result.messages[0].content.text).toContain('A careful test.');
    }
  });
  it('publishes the v2 registry manifest for the same MCP endpoint', () => {
    expect(server).toMatchObject({ name: 'com.videopromptmaker/videopromptmaker', version: '2.0.0', remotes: [{ type: 'streamable-http', url: endpoint }] });
  });
  it('returns a callable plan from the Socratic tool', async () => {
    const intake = JSON.parse((await call('clarify_video_brief', {})).content[0].text);
    expect(intake.questions.map((question: { id: string }) => question.id)).toEqual(['idea']);
    const plan = JSON.parse((await call('clarify_video_brief', { idea: 'POV: An astronaut catches a drifting bolt. Use Kling.' })).content[0].text);
    expect(plan.status).toBe('ready');
    const result = await call(plan.plan.tool, plan.plan.arguments);
    expect(JSON.parse(result.content[0].text).direction).toMatchObject({ model: 'kling', track: 'pov-first-person' });
  });
  it('compiles the remix tool and bounds its arguments', async () => {
    const { outline, topic, track } = remixStarters[1];
    const result = await call('deconstruct_and_remix_viral', { outline, topic, track, model: 'sora' });
    expect(JSON.parse(result.content[0].text)).toMatchObject({
      deconstruction: { pacing: '3s hook · 7s build · 5s payoff' },
      board: { direction: { model: 'sora', track }, shots: [{ start: 0, end: 3 }, { start: 3, end: 10 }, { start: 10, end: 15 }] },
    });
    expect((await call('deconstruct_and_remix_viral', { outline: 5, topic })).isError).toBe(true);
  });
  it.each(editModeIds)('compiles %s through the edit tool', async editMode => {
    const result = await call('compile_subject_scene_edit', { editMode, idea: editModes[editMode].sample });
    expect(JSON.parse(result.content[0].text)).toMatchObject({ editMode, preservationLock: editModes[editMode].lock });
  });
  it('rejects identity substitution through the edit tool', async () => {
    const result = await call('compile_subject_scene_edit', { editMode: 'presenter-gesture', idea: 'Replace their face with a celebrity.' });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).not.toContain('celebrity');
  });
  it('serves health, same-site CORS, and JSON-only transport', async () => {
    const health = await handleMcp(new Request(endpoint));
    expect(await health.json()).toMatchObject({ status: 'ok' });
    const options = await handleMcp(new Request(endpoint, { method: 'OPTIONS', headers: { Origin: new URL(endpoint).origin } }));
    expect(options.status).toBe(204);
    expect(options.headers.get('access-control-allow-origin')).toBe(new URL(endpoint).origin);
    expect((await post({}, { Origin: 'https://unrelated.example' })).status).toBe(403);
    expect((await handleMcp(new Request(endpoint, { headers: { Accept: 'text/event-stream' } }))).status).toBe(405);
  });
  it('reports malformed requests, JSON errors, and bounded body sizes', async () => {
    const malformed = await handleMcp(new Request(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: 'bad JSON' }));
    expect(malformed.status).toBe(400);
    expect((await malformed.json()).error.code).toBe(-32700);
    expect((await post('a'.repeat(33000))).status).toBe(413);
    expect((await rpc('unknown')).error.code).toBe(-32601);
    expect((await rpc('resources/read', { uri: 'vpm://none' })).error.code).toBe(-32002);
    expect((await rpc('tools/call', { name: trackTools.cinematic, arguments: { idea: 'Rain.' } })).error.code).toBe(-32602);
    expect((await call(trackTools.faceless, { idea: 'Rain.', shots: '5' })).isError).toBe(true);
  });
  it('returns no content for notifications and handles a batch', async () => {
    const notification = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
    expect(notification.status).toBe(202);
    expect(await notification.text()).toBe('');
    const batch = await post([{ jsonrpc: '2.0', method: 'notifications/initialized' }, { jsonrpc: '2.0', method: 'ping', id: 'a' }]);
    expect(await batch.json()).toEqual([{ jsonrpc: '2.0', id: 'a', result: {} }]);
  });
});

it.each([
  ['用可灵拍商品广告', 'product-ad', 'kling'], ['用即梦拍 POV', 'pov-first-person', 'seedance'],
  ['万相 anime-drama', 'anime-drama', 'wan'], ['可灵 product-ad', 'product-ad', 'kling'],
])('routes %s before vibe', async (idea, track, model) => {
  const intake = JSON.parse((await call('clarify_video_brief', { idea, vibe: 'fast' })).content[0].text);
  expect(JSON.parse((await call(intake.plan.tool, intake.plan.arguments)).content[0].text).direction).toMatchObject({ track, model, language: 'zh' });
});
it('asks only for missing content without a sample plan', async () => {
  for (const [args, id] of [[{ idea: '' }, 'idea'], [{ workflow: 'viral-remix', topic: 'A cat', outline: '' }, 'outline']]) {
    const value = JSON.parse((await call('clarify_video_brief', args)).content[0].text);
    expect(value.questions).toMatchObject([{ id }]);
    expect(value.plan).toBeUndefined();
  }
});
it('accepts 600 code points, names invalid fields and uses Chinese edits', async () => {
  const idea = 'a'.repeat(599) + '🌙';
  expect((await call(trackTools.faceless, { idea })).isError).toBeUndefined();
  expect((await call(trackTools.faceless, { idea: idea + 'x' })).content[0].text).toMatch(/idea.*600/u);
  expect((await rpc('tools/call', { name: trackTools.faceless })).error.message).toContain('idea');
  expect((await call('compile_subject_scene_edit', { editMode: 'outfit-restyle', idea: '替换蓝衬衫', language: 'zh' })).content[0].text).toContain('修改要求');
});
it.each(['固定俯拍镜头对准书页，一把黄铜钥匙落到暖色窗光里。', 'A locked overhead camera frames a brass key falling across a book in warm window light.'])('accepts lint example %s', async prompt => {
  expect(JSON.parse((await call('lint_video_prompt', { prompt })).content[0].text)).toEqual({ valid: true, findings: [] });
});
