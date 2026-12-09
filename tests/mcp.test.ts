import { describe, expect, it } from 'vitest';
import { handleMcp } from '../functions/api/mcp';
import { trackTools } from '../src/lib/compiler';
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
    expect(result.capabilities).toEqual({ resources: {}, prompts: {}, tools: {} });
  });
  it('lists eight annotated tools', async () => {
    const { result } = await rpc('tools/list');
    expect(result.tools).toHaveLength(8);
    expect(new Set(result.tools.map((tool: { name: string }) => tool.name)).size).toBe(8);
    for (const tool of result.tools) expect(tool.annotations).toEqual({
      readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false,
    });
  });
  it('executes list_video_tracks and lint_video_prompt', async () => {
    const list = await call('list_video_tracks', {});
    expect(JSON.parse(list.content[0].text).tracks).toHaveLength(6);
    const lint = await call('lint_video_prompt', { prompt: 'A cup.' });
    expect(JSON.parse(lint.content[0].text).findings).toHaveLength(3);
  });
  it.each(trackIds)('executes %s through its tool', async track => {
    const result = await call(trackTools[track], { idea: 'A cup catches the morning sun.', model: 'veo', shots: 5 });
    expect(JSON.parse(result.content[0].text)).toMatchObject({ direction: { track, model: 'veo' }, total: 30 });
  });
  it('lists and reads all resources', async () => {
    const { result } = await rpc('resources/list');
    expect(result.resources).toHaveLength(11);
    for (const [kind, ids] of [['tracks', trackIds], ['models', modelIds]] as const) {
      for (const id of ids) {
        const uri = `vpm://${kind}/${id}`;
        const read = await rpc('resources/read', { uri });
        expect(read.result.contents[0].uri).toBe(uri);
        expect(JSON.parse(read.result.contents[0].text).id).toBe(id);
      }
    }
  });
  it('lists and gets all three prompts', async () => {
    const { result } = await rpc('prompts/list');
    expect(result.prompts.map((entry: { name: string }) => entry.name)).toEqual(['direct_anime_episode', 'create_faceless_short', 'direct_kids_story']);
    for (const { name } of result.prompts) {
      const response = await rpc('prompts/get', { name, arguments: { idea: 'A careful test.' } });
      expect(response.result.messages[0].role).toBe('user');
      expect(response.result.messages[0].content.text).toContain('A careful test.');
    }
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
