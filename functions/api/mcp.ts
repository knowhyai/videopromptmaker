import { compileStoryboard, lintPrompt, trackTools } from '../../src/lib/compiler';
import { creatorTracks, durations, energy, languages, modelIds, models, ratios, trackIds, tracks, type Track } from '../../src/lib/catalog';

import { clarifyVideoBrief, compileSceneEdit, editModeIds, remixViral, vibeIds, workflowIds, workflows } from '../../src/lib/workflows';

const versions = ['2025-03-26', '2024-11-05'];
const serverInfo = { name: 'videopromptmaker', version: '2.0.0' };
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
const trackField = { type: 'string', enum: trackIds };
const editField = { type: 'string', enum: editModeIds };
const outlineField = { type: 'string', minLength: 1, maxLength: 4000, description: 'A reference outline used only to identify structural patterns' };
const topicField = { ...fields.idea, description: 'Original subject matter for the new video, in narrative order' };
const specialized = trackIds.filter(track => track !== 'cinematic');
const newTracks = new Set(Object.keys(creatorTracks));
const trackTool = (track: Track) => tool(trackTools[track], tracks[track].description, object(fields, ['idea']));
const tools = [
  tool('list_video_tracks', 'List creator tracks, model formats, and supported durations.', object({})),
  ...specialized.filter(track => !newTracks.has(track)).map(trackTool),
  tool('adapt_prompt_for_model', 'Turn a premise into shot prompts for a chosen model. Defaults to the cinematic track.', object({ ...fields, track: trackField }, ['idea', 'model'])),
  tool('lint_video_prompt', 'Check a text prompt for camera, lighting, length, and camera conflicts.', object({ prompt: { type: 'string', minLength: 1, maxLength: 6000 } }, ['prompt'])),
  tool('clarify_video_brief', 'Ask for missing content or direction, or route a specific brief to an exact tool and arguments.', object({
    idea: { ...fields.idea, minLength: 0 }, language: { type: 'string', enum: ['en', 'zh'] }, workflow: { type: 'string', enum: workflowIds }, vibe: { type: 'string', enum: vibeIds },
    model: fields.model, track: trackField, editMode: editField, outline: { ...outlineField, minLength: 0 }, topic: { ...topicField, minLength: 0 },
  })),
  tool('deconstruct_and_remix_viral', 'Extract hook, pacing and camera cadence and compile three original shots for a new topic.', object({
    outline: outlineField, topic: topicField, track: trackField, model: fields.model, ratio: fields.ratio, style: fields.style, language: fields.language,
  }, ['outline', 'topic'])),
  tool('compile_subject_scene_edit', 'Direct an edit to a prop, outfit, background, light, or original virtual presenter with preservation and negative guards.', object({
    idea: fields.idea, model: fields.model, editMode: editField, language: { type: 'string', enum: ['en', 'zh'] },
  }, ['idea', 'editMode'])),
  ...specialized.filter(track => newTracks.has(track)).map(trackTool),
];

const workflowTools: Readonly<Record<string, (input: Record<string, unknown>) => unknown>> = {
  clarify_video_brief: clarifyVideoBrief,
  deconstruct_and_remix_viral: remixViral,
  compile_subject_scene_edit: compileSceneEdit,
};

const resources = [
  ...trackIds.map(id => ({ uri: `vpm://tracks/${id}`, name: tracks[id].label, description: tracks[id].description, mimeType: 'application/json', data: { id, ...tracks[id] } })),
  ...modelIds.map(id => ({ uri: `vpm://models/${id}`, name: models[id].name, description: models[id].syntax, mimeType: 'application/json', data: { id, ...models[id] } })),
  ...workflowIds.map(id => ({ uri: `vpm://workflows/${id}`, name: workflows[id].label, description: workflows[id].description, mimeType: 'application/json',
    data: { id, ...workflows[id], tools: id === 'create' ? Object.values(trackTools) : [id === 'viral-remix' ? 'deconstruct_and_remix_viral' : 'compile_subject_scene_edit'] } })),
];
const ideaArgument = { name: 'idea', description: 'Story premise in one sentence', required: true };
const prompts = [
  { name: 'direct_anime_episode', tool: trackTools['anime-drama'], description: 'Direct a motion-comic scene with a repeatable character anchor.', arguments: [ideaArgument] },
  { name: 'create_faceless_short', tool: trackTools.faceless, description: 'Plan a vertical short around a visible three-second hook.', arguments: [ideaArgument] },
  { name: 'direct_kids_story', tool: trackTools['kids-animation'], description: 'Direct a gentle children’s story with child-safe visual guards.', arguments: [ideaArgument] },
  { name: 'socratic_video_kickoff', tool: 'clarify_video_brief', description: 'Suggest direction choices and an exact compilation route.', arguments: [{ ...ideaArgument, required: false }] },
  { name: 'remix_viral_short', tool: 'deconstruct_and_remix_viral', description: 'Transfer the reference pacing to a new topic with original visuals.', arguments: [
    { name: 'outline', description: 'Reference beat outline', required: true },
    { name: 'topic', description: 'Original topic to film', required: true },
  ] },
  { name: 'edit_product_scene', tool: 'compile_subject_scene_edit', description: 'Direct a controlled prop or scene edit while preserving the original subject.', arguments: [
    { ...ideaArgument, description: 'Visible edit to the original scene' },
    { name: 'editMode', description: 'Allowed edit mode, default prop-product-swap', required: false },
  ] },
];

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
  const missing = schema.required.filter(key => !Object.hasOwn(args, key));
  if (missing.length) throw new RpcError(-32602, `Supply required fields: ${missing.join(', ')}.`);
  const unknown = Object.keys(args).filter(key => !Object.hasOwn(schema.properties, key));
  if (unknown.length) throw new RpcError(-32602, `Remove unsupported fields: ${unknown.join(', ')}.`);
  try {
    for (const [key, value] of Object.entries(args)) {
      const rule = schema.properties[key] as { enum?: unknown[]; minimum?: number; maximum?: number; minLength?: number; maxLength?: number };
      if (rule.enum && !rule.enum.includes(value)) throw new Error(`${key}: choose ${rule.enum.join(', ')}.`);
      if (rule.maximum !== undefined && (!Number.isInteger(value) || Number(value) < rule.minimum! || Number(value) > rule.maximum))
        throw new Error(`${key}: enter an integer from ${rule.minimum} to ${rule.maximum}.`);
      if (rule.maxLength && (typeof value !== 'string' || (rule.minLength && !value.trim()) || Array.from(value).length > rule.maxLength))
        throw new Error(`${key}: enter ${rule.minLength}–${rule.maxLength} characters.`);
    }
    if (definition.name === 'list_video_tracks') return content({
      tracks: trackIds.map(id => ({ id, label: tracks[id].label, ratio: tracks[id].ratio, styles: tracks[id].styles, tool: trackTools[id] })),
      models: modelIds.map(id => ({ id, ...models[id] })), durations,
    });
    if (definition.name === 'lint_video_prompt') return content(lintPrompt(args.prompt as string));
    if (Object.hasOwn(workflowTools, definition.name)) return content(workflowTools[definition.name](args));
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
    case 'prompts/list': return { prompts: prompts.map(({ tool: _tool, ...prompt }) => prompt) };
    case 'prompts/get': {
      const prompt = prompts.find(entry => entry.name === params.name);
      const args = params.arguments ?? {};
      if (!prompt || !isObject(args)) throw new RpcError(-32602, 'Choose a known prompt and supply an arguments object.');
      const values: Record<string, string> = {};
      for (const argument of prompt.arguments) {
        const value = args[argument.name];
        if (value === undefined && !argument.required) continue;
        const max = argument.name === 'outline' ? 4000 : 600;
        if (typeof value !== 'string' || !value.trim() || Array.from(value).length > max) throw new RpcError(-32602, `Supply ${argument.name} with 1–${max} characters.`);
        values[argument.name] = value.trim();
      }
      if (prompt.name === 'edit_product_scene') {
        values.editMode ??= 'prop-product-swap';
        if (!editModeIds.includes(values.editMode as typeof editModeIds[number])) throw new RpcError(-32602, 'Choose a supported edit mode.');
      }
      const instruction = ['direct_anime_episode', 'create_faceless_short', 'direct_kids_story'].includes(prompt.name)
        ? `Use ${prompt.tool} with this premise: ${JSON.stringify(values.idea)}`
        : `Use ${prompt.tool} with these arguments: ${JSON.stringify(values)}`;
      return { description: prompt.description, messages: [{ role: 'user', content: { type: 'text', text: `${prompt.description} ${instruction}` } }] };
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
