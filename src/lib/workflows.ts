import { energy, modelIds, models, trackIds, type Model, type Track } from './catalog';
import { compileStoryboard, type StoryboardDocument, storyboardMarkdown, trackTools, type StoryboardStructure } from './compiler';
import { remixChips } from './studio-copy';
import { pair } from './track-content';

export const workflows = {
  create: { label: 'Create', description: 'Build a storyboard and model-ready shot prompts from an original idea.' },
  'viral-remix': { label: 'Viral Remix', description: 'Turn a reference outline into a pacing pattern for an original topic.' },
  'scene-edit': { label: 'Edit & Swap', description: 'Direct a controlled change to a prop, wardrobe, environment or virtual presenter.' },
} as const;
export type Workflow = keyof typeof workflows;
export const workflowIds = Object.keys(workflows) as Workflow[];

export const remixStarters = [
  { label: 'POV Time-Travel Hook', track: 'pov-first-person', art: '/scenes/remix-pov-time-travel',
    outline: '0–3s: First-person wake-up and sudden location change. 3–8s: Two quick inserts give clues. 8–15s: Hold the discovery at eye level.',
    topic: 'You wake inside a seed vault as its first LED switches on. Your glove brushes frost off a capsule. A lamp reveals a tiny green shoot.' },
  { label: 'Product Twist Reveal', track: 'product-ad', art: '/scenes/remix-product-twist',
    outline: '0–3s: Macro comparison hides the full shape. 3–10s: Measured orbit tracks a change in texture. 10–15s: Pull back for the unexpected product reveal.',
    topic: 'A translucent travel cup catches slivers of light. A hand unfolds its compact silicone sleeve. The cup locks upright on a picnic table.' },
  { label: '3-Beat Stick Rant', track: 'stick-figure', art: '/scenes/remix-stick-rant',
    outline: '0–3s: A punch-in on a visual contradiction. 3–7s: Rapid straight cuts repeat the complaint. 7–15s: Locked wide frame holds one deadpan payoff.',
    topic: 'A stick figure opens a notebook to a blank page. The pencil draws a tiny circle. The figure steps inside and declares it a meeting room.' },
] as const;

const hookProfiles = [
  { match: /\bpov\b|first.person|wake|第一视角|醒/iu, label: 'Subjective cold open', beat: pair('Open inside the new topic through its subject’s eyes.', '从新题材主体的眼睛进入场景。') },
  { match: /macro|compar|detail|特写|对比/iu, label: 'Detail before context', beat: pair('Show one detail unique to the new topic before revealing its context.', '先展示新题材独有的细节，再交代背景。') },
  { match: /\?|？|question|问题/iu, label: 'Visual question', beat: pair('Make the new topic’s unanswered question visible in one action.', '用一个动作表现新题材尚未解答的问题。') },
  { match: /punch|contradict|surpris|反差/iu, label: 'Visual contradiction', beat: pair('Open with a mismatch between what the new subject expects and what happens.', '从新主体的预期与实际事件的反差开场。') },
];
const cutCadence = {
  label: 'Impact cut → quick inserts → hold',
  motions: [pair('quick push-in and settle', '快速推进后稳定'), pair('fixed camera, short inter-shot cuts', '固定机位，镜头之间快切'), pair('locked payoff hold', '固定机位停留结果')],
} as const;
const movingCadence = {
  label: 'Detail → orbit → pullback',
  motions: [pair('locked frame', '固定机位'), pair('measured arc at subject level', '在主体高度平稳弧形移动'), pair('slow reveal pullback', '缓慢后拉揭示')],
} as const;

function field(value: unknown, label: string, max: number) {
  if (typeof value !== 'string' || !value.trim() || Array.from(value).length > max) throw new Error(`Enter ${label} between 1 and ${max} characters.`);
  return value.trim();
}

export function remixViral(input: Record<string, unknown>) {
  const outline = field(input.outline, 'a reference outline', 4000);
  const idea = field(input.topic, 'a new topic', 600);
  const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  if (normalize(idea) && normalize(outline).includes(normalize(idea))) throw new Error('Enter a new topic with original subject matter.');
  const hook = hookProfiles.find(profile => profile.match.test(outline)) ?? {
    label: 'Immediate action', beat: pair('Show the new subject’s first change at the opening cut.', '开场即表现新主体的首次变化。'),
  };
  const ranges = [...outline.matchAll(/(\d{1,4})\s*(?:s|秒)?\s*[-–—至]\s*(\d{1,4})\s*(?:s|秒)\s*[:：]?/giu)];
  const explicit = ranges.length === 3 && ranges.every((match, i) =>
    Number(match[1]) === (i ? Number(ranges[i - 1][2]) : 0) && Number(match[2]) > Number(match[1]));
  const [opening, pivot, end] = explicit ? ranges.map(match => Number(match[2])) : [3, 9, 15];
  const fast = /quick|rapid|fast|punch|快切|迅速/iu.test(outline);
  const subjective = input.track === 'pov-first-person';
  const cadence = subjective ? {
    label: 'Eye-level open → glance → hold',
    motions: [pair('steady eye-level viewpoint', '稳定平视主观镜头'), pair('brief motivated head turn', '短促有动机的转头'), pair('settled gaze hold', '停留在稳定视线')] as const,
  } : /orbit|arc|pull\s?back|环绕|后拉/iu.test(outline) ? movingCadence : cutCadence;
  const cues = ranges.map((range, i) => {
    const beat = outline.slice(range.index! + range[0].length, ranges[i + 1]?.index);
    return /\btilt\b|俯仰/iu.test(beat) ? pair('Tilt', '俯仰')
      : /\bzoom\b|变焦/iu.test(beat) ? pair('Zoom', '变焦')
      : /\block\b|锁定机位/iu.test(beat) ? pair('Lock', '固定机位') : undefined;
  });
  const motions: StoryboardStructure['motions'] = explicit
    ? [cues[0] ?? cadence.motions[0], cues[1] ?? cadence.motions[1], cues[2] ?? cadence.motions[2]]
    : cadence.motions;
  const structure: StoryboardStructure = {
    boundaries: [0, opening, pivot, end],
    motions,
    beats: [hook.beat,
      fast ? pair('Land a quick visual change on the cut, then show its cause.', '在快切处落下可见变化，再展示原因。') : pair('Give the new subject one sustained action that sets up the turn.', '给新主体一个持续动作，为转折铺垫。'),
      pair('Hold the result of the new action so the payoff reads before the end.', '停留展示新动作的结果，确保结尾前能看清变化。')],
  };
  const { track = 'cinematic', model = 'seedance', ratio, style, language } = input;
  const board = compileStoryboard({ track, model, ...(ratio === undefined ? {} : { ratio }), ...(style === undefined ? {} : { style }), ...(language === undefined ? {} : { language }), idea, shots: 3 }, structure);
  return {
    mode: 'viral-remix' as const,
    deconstruction: { hook: hook.label, pacing: `${opening}s hook · ${pivot - opening}s build · ${end - pivot}s payoff${explicit ? '' : ' (default pacing applied)'}`,
      cadence: explicit && cues.some(Boolean) ? motions.map(motion => motion.en).join(' → ') : cadence.label },
    board,
  };
}

export const editModes = {
  'prop-product-swap': { label: 'Prop & Product Swap', sample: 'Replace the unbranded steel tumbler with a matte cobalt bottle.',
    directive: 'Align the replacement prop to the existing grip or support plane. Match scale, motion blur, occlusion, contact shadows and reflections.',
    lock: 'Lock fingers, wrist motion, contact points, original subject styling, camera path and background.',
    guard: 'Clipping through fingers, floating products, changing package geometry, flickering logos.' },
  'outfit-restyle': { label: 'Outfit & V2V Restyle', sample: 'Restyle the original performer’s jacket in indigo felt with subtle visible seams.',
    directive: 'Apply the requested wardrobe or visual treatment frame to frame. Make fabrics follow motion and inherit folds, shading and edge occlusion.',
    lock: 'Lock the original subject, proportions, performance timing, gaze, visible anatomy and camera motion.',
    guard: 'Identity replacement, wardrobe flicker, texture crawl, changing proportions or motion drift.' },
  'background-relight': { label: 'Background & Relight', sample: 'Place the original subject in a violet dusk studio with a warm key from camera left.',
    directive: 'Replace the environment and carry its key, fill and rim directions onto the original subject. Match horizon, shadow planes, reflections and perspective.',
    lock: 'Lock foreground masks, original subject styling, prop locations, timing and camera parallax.',
    guard: 'Halos, relight flicker, mismatched shadow directions, cutout edges, sliding horizon.' },
  'presenter-gesture': { label: 'Virtual Presenter & Lip-Sync Cues', sample: 'Have an original virtual presenter greet the viewer, pause, then gesture toward a bottle.',
    directive: 'Use an original virtual presenter. Align mouth shapes to provided speech, let blinks fall in natural pauses and time one understated gesture to the key phrase.',
    lock: 'Lock the original virtual design, consistent gaze toward lens, wardrobe, hand anatomy, speaker timing and shot framing.',
    guard: 'Real-person impersonation, identity substitution, cloned voices, jaw jitter, frozen expression, or exaggerated gestures.' },
} as const;
export const editFrameDescriptions = {
  before: 'An illustrated virtual presenter holds a steel tumbler against a gray studio backdrop.',
  after: {
    'prop-product-swap': 'The same illustrated presenter holds a cobalt bottle.',
    'outfit-restyle': 'The same illustrated presenter wears an indigo jacket.',
    'background-relight': 'The same illustrated presenter stands against a violet backdrop with warm side lighting.',
    'presenter-gesture': 'The same illustrated presenter speaks and raises one hand in greeting.',
  },
} as const;
export type EditMode = keyof typeof editModes;
export const editModeIds = Object.keys(editModes) as EditMode[];

const disallowedEdit = /\b(?:deep[\s-]?fakes?|face[\s-]?(?:swap|replacement|swapping)|(?:swap|replace|transplant|clone)\b.{0,45}\b(?:faces?|identit(?:y|ies)|voices?)|(?:celebrity|public figure|real[\s-]person|lookalike|impersonat\w*)\b|(?:put|use|apply)\b.{0,65}\b(?:face|likeness)\b.{0,28}\b(?:on|onto|over)|(?:make|transform)\b.{0,38}\b(?:look|sound)\s+like|(?:copy|mimic|imitate)\b.{0,45}\b(?:likeness|appearance|voice))|换脸|换面|深度伪造|明星|冒充|克隆声音/isu;

const chineseEditDetails: Record<EditMode, { directive: string; lock: string; guard: string }> = {
  'prop-product-swap': { directive: '将替换道具对准现有握持点或支撑面，匹配比例、运动模糊、遮挡、接触阴影和反光。', lock: '保持手指、手腕动作、接触点、主体造型、机位轨迹与背景。', guard: '避免手指穿模、商品悬浮、包装形状变化和标志闪烁。' },
  'outfit-restyle': { directive: '逐帧处理服装或画面风格，让布料跟随动作，延续褶皱、光影和遮挡关系。', lock: '保持原主体、比例、表演节奏、视线、肢体与运镜。', guard: '避免身份替换、服装闪烁、纹理爬动、比例变化或动作漂移。' },
  'background-relight': { directive: '换景后将主光、补光与轮廓光同步到原主体。对齐地平线、阴影平面、反射与透视。', lock: '保持前景蒙版、主体造型、道具位置、动作时序和镜头视差。', guard: '避免光晕、光照闪烁、阴影方向不一致、抠像硬边和地平线滑动。' },
  'presenter-gesture': { directive: '使用原创虚拟主持人。让口型与给定语音对齐，在自然停顿时眨眼，配合关键词做一次克制的手势。', lock: '保持虚拟角色设计、朝向镜头的视线、服装、手部结构、口播节奏与构图。', guard: '避免冒充真人、替换身份、克隆声音、下颌抖动、表情凝固和手势夸张。' },
};

const chineseEditAdapters: Record<Model, string> = {
  seedance: '用源首帧固定主体，在原有镜头时序中延续修改。',
  kling: '先描述修改对象和可见动作，保持接触和惯性连贯。',
  veo: '按连续镜头描述编辑，单独标出口播和音效的时间。',
  sora: '在连续镜头中保持动作、光影与编辑效果一致。',
  wan: '用一句简洁的正向指令写明可见变化与动作。',
};

export function compileSceneEdit(input: Record<string, unknown>, zh = input.language === 'zh') {
  if (input.language !== undefined && input.language !== 'en' && input.language !== 'zh') throw new Error('Choose language en or zh for edits.');
  const { editMode = 'prop-product-swap', model = 'seedance' } = input;
  if (!editModeIds.includes(editMode as EditMode)) throw new Error('Choose a supported edit mode.');
  if (!modelIds.includes(model as Model)) throw new Error('Choose a supported model.');
  const request = field(input.idea, 'an edit brief', 600);
  if (disallowedEdit.test(request.normalize('NFKC'))) throw new Error('Describe an edit to an original subject’s props, style, scene, lighting or virtual performance.');
  const selected = (zh ? chineseEditDetails : editModes)[editMode as EditMode];
  const adapters: Record<Model, string> = {
    seedance: 'Anchor the source frame at the opening and carry the effect through the original shot timing.',
    kling: 'Describe the changed subject and visible action first; keep contact and inertia physically consistent.',
    veo: 'Describe the edit as a continuous shot and attach timing for any speech or audio cues separately.',
    sora: 'Carry the edit through a continuous take with consistent physical motion and shadows.',
    wan: 'State the visible edit and motion in one compact positive directive.',
  };
  return {
    mode: 'scene-edit' as const, language: zh ? 'zh' : 'en', editMode: editMode as EditMode, model: model as Model,
    directive: zh ? `${selected.directive} 修改要求：“${request}” ${chineseEditAdapters[model as Model]}` : `${selected.directive} Requested change: “${request}” ${adapters[model as Model]}`,
    preservationLock: selected.lock,
    negativeGuard: zh ? `${selected.guard} 禁止替换身份或冒充他人。` : `${selected.guard} No identity substitution or impersonation.`,
  };
}

export function editMarkdown(result: ReturnType<typeof compileSceneEdit>) {
  if (result.language === 'zh') return `# 编辑指令 · ${models[result.model].label}\n\n${result.directive}\n\n## 保留要素\n\n${result.preservationLock}\n\n## 负面约束\n\n${result.negativeGuard}\n`;
  return `# Edit directive · ${models[result.model].label}\n\n${result.directive}\n\n## Preservation lock\n\n${result.preservationLock}\n\n## Negative guard\n\n${result.negativeGuard}\n`;
}

export function remixMarkdown(result: { deconstruction: ReturnType<typeof remixViral>['deconstruction']; board: StoryboardDocument }, zh = result.board.direction.language === 'zh') {
  if (zh) {
    const [hook, pacing, cadence] = remixChips(result.deconstruction, true);
    return `# 改编结构\n\n- 钩子: ${hook}\n- 节奏: ${pacing}\n- 运镜: ${cadence}\n\n${storyboardMarkdown(result.board)}`;
  }
  return `# Remix structure\n\n- Hook: ${result.deconstruction.hook}\n- Pacing: ${result.deconstruction.pacing}\n- Camera: ${result.deconstruction.cadence}\n\n${storyboardMarkdown(result.board)}`;
}

export const vibes = {
  cinematic: 'Cinematic', fast: 'Fast & punchy', playful: 'Playful', eerie: 'Eerie', polished: 'Polished',
} as const;
export type Vibe = keyof typeof vibes;
export const vibeIds = Object.keys(vibes) as Vibe[];
const directionByVibe: Record<Vibe, { track: Track; energy: keyof typeof energy; editMode: EditMode }> = {
  cinematic: { track: 'cinematic', energy: 'cinematic', editMode: 'background-relight' },
  fast: { track: 'shorts-script', energy: 'viral', editMode: 'presenter-gesture' },
  playful: { track: 'talking-pets', energy: 'dynamic', editMode: 'outfit-restyle' },
  eerie: { track: 'mystery-horror', energy: 'calm', editMode: 'background-relight' },
  polished: { track: 'product-ad', energy: 'cinematic', editMode: 'prop-product-swap' },
};

export function clarifyVideoBrief(input: Record<string, unknown>) {
  const idea = input.idea === undefined || typeof input.idea === 'string' && !input.idea.trim() ? '' : field(input.idea, 'a brief', 600);
  const outline = input.outline === undefined || typeof input.outline === 'string' && !input.outline.trim() ? undefined : field(input.outline, 'a reference outline', 4000);
  const topic = input.topic === undefined || typeof input.topic === 'string' && !input.topic.trim() ? undefined : field(input.topic, 'a new topic', 600);
  const inferredEdit = /\b(relight|replace|swap|restyle|presenter|lip.sync)\b|重打光|换装|换背景/u.test(idea.toLowerCase());
  const workflow = input.workflow ?? (outline || /\b(remix|deconstruct)\b|爆款拆解/iu.test(idea) ? 'viral-remix' : inferredEdit ? 'scene-edit' : 'create');
  if (!workflowIds.includes(workflow as Workflow)) throw new Error('Choose a supported workflow.');
  const brief = topic || idea;
  const namedTrack = trackIds.find(id => new RegExp(`\\b${id.replaceAll('-', '[- ]')}\\b`, 'iu').test(brief));
  const inferredTrack = namedTrack ?? (
    /漫剧|动漫短剧/u.test(brief) ? 'anime-drama'
    : /不露脸/u.test(brief) ? 'faceless'
    : /带货广告/u.test(brief) ? 'product-ad'
    : /\b(pov|first.person|astronaut)\b|第一视角/iu.test(brief) ? 'pov-first-person'
    : /\b(talking (pets?|cats?|dogs?)|tabby|corgi)\b|萌宠/iu.test(brief) ? 'talking-pets'
    : /\b(horror|mystery|eerie|haunted)\b|悬疑|恐怖/iu.test(brief) ? 'mystery-horror'
    : /\b(commercial|product ad|e-commerce)\b|商品广告/iu.test(brief) ? 'product-ad' : undefined);
  const vibe = input.vibe ?? (inferredTrack === 'talking-pets' ? 'playful' : inferredTrack === 'mystery-horror' ? 'eerie' : inferredTrack === 'product-ad' ? 'polished' : 'cinematic');
  const alias = /可灵/u.test(brief) ? 'kling' : /即梦/u.test(brief) ? 'seedance' : /万相/u.test(brief) ? 'wan' : undefined;
  const model = input.model ?? alias ?? modelIds.find(id => new RegExp(`\\b${id}\\b`, 'iu').test(brief)) ?? 'seedance';
  const track = input.track ?? inferredTrack ?? directionByVibe[vibe as Vibe]?.track;
  if (!vibeIds.includes(vibe as Vibe) || !modelIds.includes(model as Model) || !trackIds.includes(track as Track)) throw new Error('Choose a supported vibe, model, and track.');
  const profile = directionByVibe[vibe as Vibe];
  const editMode = input.editMode ?? (/\b(relight|background|backdrop)\b|换背景|重打光/iu.test(idea) ? 'background-relight'
    : /\b(restyle|wardrobe|outfit)\b|换装/iu.test(idea) ? 'outfit-restyle'
    : /\b(presenter|lip.sync)\b|口播/iu.test(idea) ? 'presenter-gesture'
    : /\b(prop|bottle|product)\b|道具/iu.test(idea) ? 'prop-product-swap' : profile.editMode);
  if (!editModeIds.includes(editMode as EditMode)) throw new Error('Choose a supported edit mode.');
  const language = input.language ?? (/\p{Script=Han}/u.test(brief) ? 'zh' : 'en');
  const camera = track === 'kids-animation' && profile.energy === 'viral' ? 'calm' : profile.energy;
  const direction = { workflow: workflow as Workflow, vibe: vibe as Vibe, track: track as Track, model: model as Model, editMode: editMode as EditMode, energy: camera, language };
  const missing = workflow === 'viral-remix'
    ? [!outline && 'outline', !brief && 'topic'].filter((key): key is string => !!key)
    : idea ? [] : ['idea'];
  if (missing.length) return {
    status: 'needs-direction' as const, direction,
    questions: missing.map(id => ({ id, question: `Supply the missing ${id}.`, choices: [] as string[], recommended: '' })),
  };
  const plan = workflow === 'viral-remix'
    ? { tool: 'deconstruct_and_remix_viral', arguments: { outline, topic: brief, track, model, language } }
    : workflow === 'scene-edit'
      ? { tool: 'compile_subject_scene_edit', arguments: { editMode, model, idea, language } }
      : { tool: trackTools[track as Track], arguments: { idea, model, language, energy: camera, ...(track === 'cinematic' ? { track } : {}) } };
  const specific = workflow === 'viral-remix' || inferredTrack || inferredEdit || input.track || input.editMode || input.vibe;
  const questions = [
    { id: 'workflow', question: 'What are you starting with?', choices: workflowIds, recommended: direction.workflow },
    { id: 'vibe', question: 'How should the video feel?', choices: vibeIds, recommended: direction.vibe },
    { id: 'model', question: 'Which video model will you use?', choices: modelIds, recommended: direction.model },
  ].filter(({ id }) => !input[id]);
  return specific || !questions.length
    ? { status: 'ready' as const, questions: [], direction, plan }
    : { status: 'needs-direction' as const, questions, direction };
}
