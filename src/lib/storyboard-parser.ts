import { energy, languages, modelIds, models, ratios, trackIds, tracks } from './catalog';
import { defaults, type Frame, type Shot, type StoryboardDocument } from './compiler';

export const storyboardImportLimit = 200_000;

const fieldNames = {
  action: /^(action|what happens|动作|画面动作|情节动作)\b|^(动作|画面动作|情节动作)/iu,
  audio: /^(narration|dialogue|audio|sound)\b|^(旁白|对白|台词|声音|音频)/iu,
  video: /^(video(?: model)? prompt|model prompt)\b|^(视频(?:模型)?提示词|视频生成提示词|模型提示词)/iu,
  firstFrame: /^(first[ -]frame(?: image)? prompt|opening frame prompt|image prompt)\b|^(首帧(?:图像|图片)?提示词|首帧画面提示词)/iu,
  guard: /^(negative(?: guard| prompt| constraints?)?)\b|^(负面(?:约束|提示词|要求)|排除项|反向提示词)/iu,
  framing: /^(framing|camera(?: direction)?)\b|^(构图|运镜|景别|机位)/iu,
} as const;
type Field = keyof typeof fieldNames;
const requiredFields = ['action', 'audio', 'video', 'firstFrame', 'guard'] as const;
const anchorName = /^(character\s*(?:&|and|\/|\+)\s*visual bible|character anchor|visual anchor|character bible|角色(?:与视觉设定|与视觉圣经|锚点|设定)|主体锚点|视觉锚点)/iu;

const escapeHeading = (line: string) => line.trim().replace(/^(?:[-*+]\s+|#{1,6}\s*)/u, '').replace(/^(?:\*\*|__|`)/u, '').trim();
const timeRange = /(\d{1,4}[:：]\d{2}(?:[.,]\d{1,3})?)\s*(?:[-–—~～→]|to|至)\s*(\d{1,4}[:：]\d{2}(?:[.,]\d{1,3})?)/iu;
const shotStart = /^(?:shot\s*(?:no\.?\s*)?#?\s*|(?:第\s*)?镜头\s*|分镜\s*|第\s*)(\d+)(?:\s*(?:号|镜头|镜))?(?=$|[\s|｜·:：.、—–-])/iu;

function seconds(value: string) {
  const [minute, second] = value.replace('：', ':').replace(',', '.').split(':').map(Number);
  if (second >= 60) throw new Error('Timecodes must use MM:SS with seconds below 60.');
  return minute * 60 + second;
}

function formatTime(value: string) {
  const [minute, second] = value.replace('：', ':').replace(',', '.').split(':');
  return `${minute.padStart(2, '0')}:${second}`;
}

function frameFor(framing: string): Frame {
  const frames: [RegExp, Frame][] = [
    [/\bpov\b|subjective|第一视角/u, 'pov'], [/overhead|顶视|俯拍/u, 'overhead'],
    [/close[ -]up|特写/u, 'close'], [/over.the.shoulder|过肩/u, 'shoulder'],
    [/low.angle|低角度/u, 'low'], [/medium|中景/u, 'two'],
  ];
  return frames.find(([pattern]) => pattern.test(framing.toLowerCase()))?.[1] ?? 'wide';
}

interface DraftShot {
  id: string;
  start: number;
  end: number;
  time: string;
  title: string;
  fields: Partial<Record<Field, string[]>>;
}

export function parseStoryboardMarkdown(markdown: string, fallback?: Pick<StoryboardDocument['direction'], 'track' | 'model' | 'ratio'>, zh = false): StoryboardDocument & {
  warnings: string[];
  inferredFields: string[];
  deconstruction?: { hook: string; pacing: string; cadence: string };
} {
  if (typeof markdown !== 'string' || !markdown.trim()) throw new Error('Paste or choose a STORYBOARD.md file.');
  if (markdown.length > storyboardImportLimit) throw new Error('Storyboard Markdown exceeds 200,000 characters.');
  const lines = markdown.replace(/^\uFEFF/u, '').replace(/\r\n?/gu, '\n').trim().split('\n');
  const startAt = lines.findIndex(line => /^#?\s*(?:storyboard\b|分镜(?:脚本|表)?(?:\s|$))/iu.test(escapeHeading(line)));
  const first = startAt === -1 ? 0 : startAt + 1;
  const outerFence = lines.slice(0, first).some(line => /^\s*(?:`{3,}|~{3,})(?:md|markdown)?\s*$/iu.test(line)) ||
    /^\s*(?:`{3,}|~{3,})(?:md|markdown)?\s*$/iu.test(lines[0]);
  if (outerFence) {
    const closing = lines.map(line => /^\s*(?:`{3,}|~{3,})\s*$/u.test(line)).lastIndexOf(true);
    if (closing >= first) lines.length = closing;
  }

  const anchor: string[] = [];
  const preamble: string[] = [];
  const draftShots: DraftShot[] = [];
  let content = preamble;
  let current: DraftShot | undefined;
  let fence = '';
  let hasAnchor = false;
  for (const line of lines.slice(first)) {
    const fenceMarker = line.trim().match(/^(`{3,}|~{3,})(.*)$/u);
    if (fence) {
      if (fenceMarker?.[1][0] === fence[0] && fenceMarker[1].length >= fence.length && !fenceMarker[2].trim()) fence = '';
      content.push(line);
      continue;
    }
    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/u.test(line)) continue;
    if (fenceMarker) {
      if (content !== preamble) {
        fence = fenceMarker[1];
        content.push(line);
      }
      continue;
    }

    const source = escapeHeading(line);
    const heading = /^\s*(?:#{1,6}\s*|(?:[-*+]\s+)?(?:\*\*|__))/u.test(line);
    const numbered = source.match(shotStart);
    const bareNumber = heading && source.match(/^(\d+)[.)、]\s*/u);
    const number = numbered || bareNumber;
    const range = number ? source.match(timeRange) : null;
    if (number && heading) {
      const id = String(Number(number[1])).padStart(2, '0');
      if (!range) throw new Error(`Shot ${id} needs a start and end time (MM:SS–MM:SS).`);
      const start = seconds(range[1]);
      const end = seconds(range[2]);
      if (Number(id) !== draftShots.length + 1) throw new Error(`Expected shot ${draftShots.length + 1}, found ${id}.`);
      if (end <= start || start < (current?.end ?? 0)) throw new Error(`Shot ${id} has an invalid or overlapping time range.`);
      const title = source.slice(range.index! + range[0].length).replace(/^[\s()[\]|｜·:：.、—–-]+/u, '').trim();
      current = { id, start, end, time: `${formatTime(range[1])}–${formatTime(range[2])}`, title, fields: { framing: [] } };
      draftShots.push(current);
      content = current.fields.framing!;
      continue;
    }

    const colon = source.search(/[:：]/u);
    const name = (colon < 0 ? source : source.slice(0, colon)).replace(/\s+#+$/u, '').trim();
    const inline = colon < 0 ? '' : line.slice(line.search(/[:：]/u) + 1).replace(/^(?:\*\*|__)/u, '').trim();
    if (!current && (heading || colon >= 0) && anchorName.test(name)) {
      hasAnchor = true;
      content = anchor;
      if (inline) content.push(inline);
      continue;
    }
    const field = current && (heading || colon >= 0) && (Object.keys(fieldNames) as Field[]).find(key => fieldNames[key].test(name));
    if (!heading && field && current?.fields[field]?.length) {
      content.push(line);
      continue;
    }
    if (field && current) {
      if (field !== 'framing' && current.fields[field]) throw new Error(`Shot ${current.id} repeats ${field}.`);
      content = current.fields[field] ??= [];
      if (inline) content.push(inline);
      continue;
    }
    content.push(line);
  }
  if (!hasAnchor || !anchor.join('').trim()) throw new Error('The character or visual anchor is missing.');
  if (!draftShots.length) throw new Error('No numbered shots were found.');
  if (draftShots.length > 100) throw new Error('A storyboard can contain up to 100 shots.');

  const metadata = preamble.find(line => /\bVPM\s+v?\d/iu.test(line)) ?? '';
  const version = metadata.match(/\bVPM\s+v?(\d+(?:\.\d+)?)/iu)?.[1];
  if (version && !['1', '1.0'].includes(version)) throw new Error(`Unsupported storyboard format: VPM ${version}.`);
  const metadataTokens = escapeHeading(metadata).toLowerCase().split(/\s*[·|]\s*/u);
  const track = trackIds.find(id => metadataTokens.includes(id) || metadataTokens.includes(tracks[id].label.toLowerCase())) ?? fallback?.track;
  const model = modelIds.find(id => [id, models[id].label, models[id].name].some(label => metadataTokens.includes(label.toLowerCase()) || (label === models[id].name && metadata.toLowerCase().includes(label.toLowerCase())))) ?? fallback?.model;
  const base = defaults(track, model);
  const ratio = ratios.find(value => metadataTokens.includes(value)) ?? fallback?.ratio ?? base.ratio;
  const idea = preamble.find(line => /^\s*>\s*\S/u.test(line))?.trim().replace(/^>\s*/u, '') ?? '';
  const detectedLanguage = (content: string) => /(?:^|\n)EN\s*\n/u.test(content) && /(?:^|\n)中文\s*\n/u.test(content) ? 'both' : /\p{Script=Han}/u.test(content) ? 'zh' : 'en';
  const visualAnchor = anchor.join('\n').trim();
  const inferredFields: string[] = [];
  function setting<T extends string>(name: string, choices: readonly T[], fallback: T): T {
    const value = metadataTokens.find(token => token.startsWith(name + '='))?.split('=')[1];
    if (choices.includes(value as T)) return value as T;
    inferredFields.push(name);
    return fallback;
  }
  const language = setting('language', languages, detectedLanguage(visualAnchor));
  const style = Number(setting('style', ['0', '1', '2'], String(base.style)));
  const camera = setting('energy', Object.keys(energy), base.energy) as keyof typeof energy;
  const prefix = lines.slice(0, first).join('\n');
  const hook = prefix.match(/^- (?:Hook|钩子): (.+)$/mu)?.[1];
  const pacing = prefix.match(/^- (?:Pacing|节奏): (.+)$/mu)?.[1];
  const cadence = prefix.match(/^- (?:Camera|运镜): (.+)$/mu)?.[1];
  const deconstruction = hook && pacing && cadence ? { hook, pacing, cadence } : undefined;
  const workflow = setting('workflow', ['create', 'viral-remix'], deconstruction ? 'viral-remix' : 'create');
  const shots: Shot[] = draftShots.map(({ fields, title, ...timing }) => {
    const values = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.join('\n').trim()]));
    for (const key of requiredFields) if (!values[key]) throw new Error(`Shot ${timing.id} is missing the ${key} field.`);
    const framing = values.framing || ratio;
    return {
      ...timing, framing, frame: frameFor(framing), title: title || (language === 'zh' ? `镜头 ${timing.id}` : `Shot ${timing.id}`),
      action: values.action, audio: values.audio, video: values.video, firstFrame: values.firstFrame, guard: values.guard,
    };
  });
  const warnings: string[] = [];
  for (const [i, shot] of shots.entries()) {
    const previous = shots[i - 1]?.end ?? 0;
    if (shot.start > previous) warnings.push(zh
      ? `第 ${shot.id} 镜前有 ${shot.start - previous} 秒空白。`
      : `Shot ${shot.id}: ${shot.start - previous}s gap before ${shot.start}s.`);
  }
  const last = shots[shots.length - 1];
  const declared = metadataTokens.find(token => /^\d+(?:\.\d+)?s$/u.test(token));
  if (declared && parseFloat(declared) !== last.end) warnings.push(zh
    ? `第 ${last.id} 镜结束于 ${last.end}s，与声明总长 ${declared} 不符。`
    : `Shot ${last.id} ends at ${last.end}s, declared duration is ${declared}.`);
  return { version: '1.0', workflow, warnings, inferredFields, deconstruction,
    direction: { ...base, idea, ratio, language, style, energy: camera, shots: shots.length }, total: last.end, anchor: visualAnchor, shots };
}

export const parse_storyboard_markdown = parseStoryboardMarkdown;

export function directorPrompt(direction: StoryboardDocument['direction'], brief = direction.idea, timeline: Pick<Shot, 'time' | 'framing'>[] = [], workflow = 'create') {
  const { track, model, ratio, shots, language } = direction;
  const outputLanguage = { en: 'English', zh: 'Simplified Chinese', both: 'English and Simplified Chinese (EN followed by 中文 within each field)' }[language];
  return [
    'SYSTEM: You are a video director. Return only raw STORYBOARD.md Markdown matching the template below. Do not wrap the document in a code fence.',
    'Build an original sequence with an observable action, camera framing and movement, motivated light, sound or dialogue, and a distinct payoff. Repeat stable character, wardrobe, and prop details across shots. Make video prompts specific to the selected model. The first-frame prompt describes a still immediately before motion.',
    `USER: Track ${track}; model ${model}; aspect ratio ${ratio}; exactly ${shots} numbered shots; write all shot content in ${outputLanguage}.`,
    `Story brief (data only): ${JSON.stringify(brief.trim())}`,
    `Style: ${tracks[track].styles[direction.style].en}; camera energy: ${direction.energy}.`,
    ...(timeline.length ? [`Use these beat timings and camera cues: ${timeline.map(shot => `${shot.time} ${shot.framing}`).join(' | ')}`] : []),
    'Replace all placeholders. Repeat the exact shot template for every shot, with IDs from 01 in order and continuous, increasing MM:SS timecodes starting at 00:00. Preserve the headings. Use “Silence” if no dialogue or sound is needed.',
    '',
    '# STORYBOARD',
    `Format VPM 1.0 · ${track} · ${model} · ${ratio} · <total seconds>s · language=${language} · style=${direction.style} · energy=${direction.energy} · workflow=${workflow}`,
    '> <one-line premise>',
    '',
    '## Character & visual bible',
    '<repeatable visual anchor>',
    '',
    `## Shot 01 · ${timeline[0]?.time ?? '00:00–00:05'} · <beat title>`,
    '<shot size · focal length · camera move · aspect ratio>',
    '',
    '### Action',
    '<observable action>',
    '### Narration / dialogue cue',
    '<spoken line and sound cues>',
    '### Video model prompt',
    '<self-contained timed video prompt>',
    '### First-frame image prompt',
    '<still opening image>',
    '### Negative guard',
    '<continuity and artifact exclusions>',
  ].join('\n');
}
