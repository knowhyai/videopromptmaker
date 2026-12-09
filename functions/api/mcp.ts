import { compileStoryboard, lintPrompt, trackTools } from '../../src/lib/compiler';
import { durations, energy, languages, modelIds, models, ratios, trackIds, tracks, type Track } from '../../src/lib/catalog';

const versions = ['2025-03-26', '2024-11-05'];
const serverInfo = { name: 'videopromptmaker', version: '1.0.0' };
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const object = (properties: Record<string, unknown>, required: string[] = []) => ({ type: 'object', properties, required, additionalProperties: false });
const fields = {
  idea: { type: 'string', minLength: 1, maxLength: 600, description: 'One sentence describing the story or visible action' },
  model: { type: 'string', enum: modelIds },
  shots: { type: 'integer', enum: [3, 5, 8], description: '3 shots = 15s, 5 = 30s, 8 = 60s' },
  ratio: { type: 'string', enum: ratios },
  style: { type: 'integer', minimum: 0, maximum: 2, description: 'Zero-based index into the selected track’s styles' },
  energy: { type: 'string', enum: Object.keys(energy) },
  language: { type: 'string', enum: languages, description: 'Prompt template language. Custom premise wording is preserved.' },
};
const tool = (name: string, description: string, inputSchema: ReturnType<typeof object>) => ({ name, description, inputSchema, annotations });
const specialized = trackIds.filter(track => track !== 'cinematic');
const tools = [
  tool('list_video_tracks', 'List creator tracks, model formats, and supported durations.', object({})),
  ...specialized.map(track => tool(trackTools[track], tracks[track].description, object(fields, ['idea']))),
  tool('adapt_prompt_for_model', 'Turn a premise into shot prompts for a chosen model. Defaults to the cinematic track.', object({ ...fields, track: { type: 'string', enum: trackIds } }, ['idea', 'model'])),
  tool('lint_video_prompt', 'Check a text prompt for camera, lighting, length, and camera conflicts.', object({ prompt: { type: 'string', minLength: 1, maxLength: 6000 } }, ['prompt'])),
];

const resources = [
  ...trackIds.map(id => ({ uri: `vpm://tracks/${id}`, name: tracks[id].label, description: tracks[id].description, mimeType: 'application/json', data: { id, ...tracks[id] } })),
  ...modelIds.map(id => ({ uri: `vpm://models/${id}`, name: models[id].name, description: models[id].syntax, mimeType: 'application/json', data: { id, ...models[id] } })),
];
const prompts = [
  { name: 'direct_anime_episode', track: 'anime-drama', description: 'Direct a motion-comic scene with a repeatable character anchor.' },
  { name: 'create_faceless_short', track: 'faceless', description: 'Plan a vertical short around a visible three-second hook.' },
  { name: 'direct_kids_story', track: 'kids-animation', description: 'Direct a gentle children’s story with child-safe visual guards.' },
] as const;
const promptArguments = [{ name: 'idea', description: 'Story premise in one sentence', required: true }] as const;
const content = (result: unknown) => ({ content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] });
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

class RpcError extends Error {
  constructor(readonly code: number, message: string) { super(message); }
}

function callTool(params: Record<string, unknown>) {
  const definition = tools.find(entry => entry.name === params.name);
  if (!definition) throw new RpcError(-32602, 'Unknown tool.');
  const args = params.arguments === undefined ? {} : params.arguments;
  if (!isObject(args)) throw new RpcError(-32602, 'Tool arguments must be an object.');
  const schema = definition.inputSchema;
  if (schema.required.some(key => !Object.hasOwn(args, key)) || Object.keys(args).some(key => !Object.hasOwn(schema.properties, key))) {
    throw new RpcError(-32602, 'Tool arguments do not match the input schema.');
  }
  try {
    if (definition.name === 'list_video_tracks') return content({
      tracks: trackIds.map(id => ({ id, label: tracks[id].label, ratio: tracks[id].ratio, styles: tracks[id].styles, tool: trackTools[id] })),
      models: modelIds.map(id => ({ id, ...models[id] })), durations,
    });
    if (definition.name === 'lint_video_prompt') return content(lintPrompt(args.prompt as string));
    const track = specialized.find(id => trackTools[id] === definition.name) ?? args.track as Track | undefined;
    return content(compileStoryboard({ ...args, ...(track ? { track } : {}) }));
  } catch (error) {
    return { isError: true, content: [{ type: 'text', text: error instanceof Error ? error.message : 'Compilation failed.' }] };
  }
}

function dispatch(method: string, params: Record<string, unknown>) {
  switch (method) {
    case 'initialize':
      return { protocolVersion: typeof params.protocolVersion === 'string' && versions.includes(params.protocolVersion) ? params.protocolVersion : versions[0], serverInfo, capabilities: { tools: {}, resources: {}, prompts: {} } };
    case 'ping': return {};
    case 'tools/list': return { tools };
    case 'tools/call': return callTool(params);
    case 'resources/list': return { resources: resources.map(({ data: _data, ...metadata }) => metadata) };
    case 'resources/read': {
      const resource = resources.find(entry => entry.uri === params.uri);
      if (!resource) throw new RpcError(-32002, 'Resource not found.');
      return { contents: [{ uri: resource.uri, mimeType: resource.mimeType, text: JSON.stringify(resource.data, null, 2) }] };
    }
    case 'prompts/list': return { prompts: prompts.map(({ name, description }) => ({ name, description, arguments: promptArguments })) };
    case 'prompts/get': {
      const prompt = prompts.find(entry => entry.name === params.name);
      const args = params.arguments;
      if (!prompt || !isObject(args) || typeof args.idea !== 'string' || !args.idea.trim() || args.idea.length > 600) throw new RpcError(-32602, 'Choose a known prompt and supply an idea of 1–600 characters.');
      return { description: prompt.description, messages: [{ role: 'user', content: { type: 'text', text: `${prompt.description} Use ${trackTools[prompt.track]} with this premise: ${JSON.stringify(args.idea.trim())}` } }] };
    }
    default: throw new RpcError(-32601, 'Method not found.');
  }
}

const failure = (id: unknown, code: number, message: string) => ({ jsonrpc: '2.0', id, error: { code, message } });

function rpc(value: unknown) {
  if (!isObject(value) || value.jsonrpc !== '2.0' || typeof value.method !== 'string') return failure(null, -32600, 'Invalid Request.');
  const { id, method } = value;
  if (id !== undefined && id !== null && typeof id !== 'number' && typeof id !== 'string') return failure(null, -32600, 'Invalid request ID.');
  if (id === undefined) return undefined;
  if (value.params !== undefined && !isObject(value.params)) return failure(id, -32602, 'Params must be an object.');
  try {
    return { jsonrpc: '2.0', id, result: dispatch(method, value.params as Record<string, unknown> ?? {}) };
  } catch (error) {
    return error instanceof RpcError ? failure(id, error.code, error.message) : failure(id, -32603, 'Internal error.');
  }
}

async function readLimited(request: Request) {
  const reader = request.body?.getReader();
  const decoder = new TextDecoder();
  let raw = '';
  let size = 0;
  if (!reader) return raw;
  try {
    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      size += next.value.byteLength;
      if (size > 32768) {
        await reader.cancel();
        throw new RangeError('Request exceeds 32 KiB.');
      }
      raw += decoder.decode(next.value, { stream: true });
    }
    return raw + decoder.decode();
  } finally {
    reader.releaseLock();
  }
}

export async function handleMcp(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin', 'X-Content-Type-Options': 'nosniff', Allow: 'GET, POST, OPTIONS' });
  const json = (body: unknown, status = 200) => Response.json(body, { status, headers });
  if (origin) {
    if (origin !== url.origin && origin !== 'https://videopromptmaker.com') return json({ error: 'Origin denied.' }, 403);
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Accept, MCP-Protocol-Version');
  }
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method === 'GET') {
    if (request.headers.get('accept')?.includes('text/event-stream')) return new Response(null, { status: 405, headers });
    return json({ ...serverInfo, status: 'ok', transport: 'stateless HTTP POST', protocolVersions: versions, tools: tools.map(entry => entry.name) });
  }
  if (request.method !== 'POST') return new Response(null, { status: 405, headers });
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') ?? '')) return json({ error: 'Send application/json.' }, 415);
  const version = request.headers.get('mcp-protocol-version');
  if (version && !versions.includes(version)) return json(failure(null, -32600, 'Unsupported protocol version.'), 400);
  let payload: unknown;
  try {
    payload = JSON.parse(await readLimited(request));
  } catch (error) {
    return error instanceof RangeError ? json(failure(null, -32600, 'Request exceeds 32 KiB.'), 413) : json(failure(null, -32700, 'Parse error.'), 400);
  }
  if (Array.isArray(payload) && (!payload.length || payload.length > 32)) return json(failure(null, -32600, 'Send between 1 and 32 requests per batch.'), 400);
  const reply = Array.isArray(payload) ? payload.map(rpc).filter(entry => entry !== undefined) : rpc(payload);
  if (reply === undefined || Array.isArray(reply) && !reply.length) return new Response(null, { status: 202, headers });
  return json(reply);
}

export const onRequest = ({ request }: { request: Request }) => handleMcp(request);
