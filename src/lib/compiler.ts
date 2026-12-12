import { durations, energy, languages, modelIds, models, ratios, trackIds, tracks, type Model, type ShotCount, type Track } from './catalog';
import { starterVoice } from './starter-voice';

type Language = 'en' | 'zh';
type Localized = Record<Language, string>;
const words = (en: string, zh: string): Localized => ({ en, zh });

export interface Direction {
  track: Track;
  model: Model;
  idea: string;
  shots: ShotCount;
  ratio: typeof ratios[number];
  style: number;
  energy: keyof typeof energy;
  language: typeof languages[number];
}

const frames = {
  pov: words('Eye-Level Subjective POV', '平视第一视角'),
  wide: words('Establishing Wide', '环境全景'),
  two: words('Medium Two-Shot', '中景双人'),
  close: words('Detail Close-Up', '细节特写'),
  shoulder: words('Over-the-Shoulder', '过肩镜头'),
  low: words('Low-Angle Hero', '低角度主镜头'),
  overhead: words('Overhead Flat-Lay', '顶视平铺'),
} as const;
export type Frame = keyof typeof frames;

const movements = {
  calm: [words('locked frame', '固定机位'), words('slow lateral pan', '缓慢横摇'), words('gentle pullback', '轻缓后拉')],
  dynamic: [words('short push-in', '短促推进'), words('lateral tracking move', '横向跟拍'), words('settled pullback', '平稳后拉')],
  cinematic: [words('measured dolly in', '平稳轨道推进'), words('controlled lateral dolly', '受控横移'), words('slow reveal pullback', '缓慢后拉揭示')],
  viral: [words('quick push-in and settle', '快速推进后稳定'), words('brief tracking move', '短距离跟拍'), words('locked payoff hold', '固定机位停留结果')],
};

const phases = [
  words('Hook', '开场钩子'), words('Orient', '交代空间'), words('First action', '起始动作'),
  words('Reaction', '反应'), words('Turn', '转折'), words('Consequence', '后续变化'),
  words('Reveal', '揭示'), words('Payoff', '结果'),
];
const phaseOrders = { 3: [0, 4, 7], 5: [0, 2, 4, 6, 7], 8: [0, 1, 2, 3, 4, 5, 6, 7] };
const notes = {
  cinematic: {
    frames: ['wide', 'two', 'shoulder', 'close', 'two', 'close', 'wide', 'low'],
    cues: [words('Location tone first; let the first motion interrupt it.', '先用环境底噪，首个动作打破平静。'), words('Let a single practical sound land with the motion.', '让一个现场音效与动作同时落下。'), words('Carry room tone under the final held image.', '环境声延续到最后的静止画面。')],
    light: words('Motivated side key at 45°, soft rim separation, practical sources stay fixed.', '45度侧主光，柔和轮廓光，场景内光源保持固定。'),
    anchor: words('Lock the premise’s lead silhouette, wardrobe or product finish, hero prop, and one motivated practical light from the opening frame.', '从首帧锁定设定中的主角轮廓、服装或产品表面、核心道具和一个有动机的现场光源。'),
  },
  'anime-drama': {
    frames: ['close', 'wide', 'two', 'close', 'shoulder', 'close', 'two', 'close'],
    cues: [words('Hold one silent reaction before dialogue.', '对白前留一个无声反应。'), words('One short line, then leave room for a breath and eyeline change.', '一句短对白后，留出呼吸和眼神转移的时间。'), words('End on the reaction; let the last syllable decay before the cut.', '以反应收尾，尾音消散后再切。')],
    light: words('Stable shadow shapes, fine rim line, and clear near/far layer separation.', '稳定影块、细轮廓光与清楚的前后层次。'),
    anchor: words('Use the opening reference to lock fringe shape, eye color, outfit seams, and one recognizable accessory for each character.', '用首帧参考锁定每个角色的刘海形状、瞳色、服装缝线和一个标志配饰。'),
  },
  faceless: {
    frames: ['close', 'overhead', 'close', 'overhead', 'close', 'wide', 'close', 'overhead'],
    cues: [words('Put one sharp sound or striking object change inside 0–3s; begin voiceover after the impact.', '在0–3秒放入一个清晰音效或物件变化，冲击后进入旁白。'), words('Time one voiceover sentence to the visible evidence; duck location audio under it.', '一句旁白对准可见证据，压低环境底噪。'), words('Finish the voiceover on the visible answer and leave a short clean hold.', '旁白在可见的答案落下时结束，再留短暂停顿。')],
    light: words('Raking light on object texture; keep faces and reflective surfaces outside the angle.', '用掠射光呈现质感，让脸和可能映出脸的表面离开拍摄角度。'),
    anchor: words('Use the same hands or objects, tabletop, light direction, and reserved caption space throughout; keep faces outside reflections.', '全程使用同样的双手或物件、桌面、光线方向与字幕留白，避免反光中的人脸。'),
  },
  'shorts-script': {
    frames: ['close', 'wide', 'overhead', 'close', 'two', 'overhead', 'close', 'two'],
    cues: [words('Show the question by 0:03; add the hook caption in editing.', '在第3秒前展示问题，后期叠加钩子字幕。'), words('Voice one actionable instruction with the demonstration; cut the caption on each action.', '在演示时说出一个可执行指令，字幕按动作切换。'), words('Show the result before the CTA. Caption: “Save this to try later.”', '先展示结果，再放行动提示。字幕：“先收藏，之后试试。”')],
    light: words('Even tutorial key light and readable detail across the before/after angle.', '均匀的教程主光，前后对比中细节清楚。'),
    anchor: words('Match the original subject, demonstration prop, camera height and caption-safe margins across the before and after.', '保持前后对比的主体、示范道具、相机高度和字幕安全区一致。'),
  },
  'stick-figure': {
    frames: ['wide', 'two', 'wide', 'close', 'two', 'wide', 'close', 'wide'],
    cues: [words('One short marker tap on the opening pose.', '开场姿态配一声短马克笔点触。'), words('Use two light taps for anticipation and contact; keep the gap quiet.', '预备和接触各配一声轻响，中间留白。'), words('Let the final silhouette read before a single soft end cue.', '让最终剪影读清后再加一个轻柔结尾音。')],
    light: words('Flat even paper illumination, crisp lines and a quiet background.', '均匀平坦的纸面光，线条清晰，背景干净。'),
    anchor: words('Keep the same circle head, two straight arms, two legs and stroke width. Track prop position separately from the body.', '锁定圆头、两只直臂、两条腿以及线宽。道具位置单独追踪。'),
  },
  'kids-animation': {
    frames: ['wide', 'two', 'overhead', 'close', 'two', 'wide', 'close', 'wide'],
    cues: [words('Soft ambience and one friendly narrator; describe the visible object slowly.', '柔和环境声与一位亲切旁白，缓慢说出画面中的物件。'), words('Leave a pause for a preschool viewer to answer a simple question.', '提出简单问题，停顿让幼儿作答。'), words('Repeat the simple learning word and fade the music gently.', '重复简单学习词，音乐轻轻淡出。')],
    light: words('Soft pastel fill, gentle shadows, rounded edges and a steady horizon.', '柔和粉彩补光、轻阴影、圆润边缘和平稳地平线。'),
    anchor: words('Use original, rounded child-friendly characters with a stable primary color, accessory, and softly lit setting.', '使用原创、圆润、适合儿童的角色，固定主色、配饰和柔和背景。'),
  },
  'pov-first-person': {
    frames: ['pov', 'pov', 'pov', 'pov', 'pov', 'pov', 'pov', 'pov'],
    cues: [words('Start with a near-field sound heard from the viewer’s position.', '从观众位置可听到的近场声开场。'), words('Pan footsteps or breath with the viewpoint.', '让脚步与呼吸随主观视角移动。'), words('Hold local ambience through the reveal.', '揭示时保持现场环境底噪。')],
    light: words('Motivated eye-level light, consistent exposure and horizon.', '有动机的平视光线，曝光与地平线保持稳定。'),
    anchor: words('Lock eye height, the same left and right hands or paws, sleeve cuffs and travel direction.', '锁定眼睛高度、同样的左右手或爪、袖口及运动方向。'),
  },
  'talking-pets': {
    frames: ['two', 'wide', 'close', 'close', 'shoulder', 'two', 'close', 'two'],
    cues: [words('Give the first speaker one short line and leave a reaction beat.', '首位说话者只说一句，留出反应。'), words('Alternate speakers. Hold the listener’s mouth closed and sync the speaker’s muzzle.', '轮换说话角色，听者闭嘴，说话者口鼻吻合音节。'), words('Leave a beat before the punchline, then hold the reaction.', '包袱前停一拍，随后停留在反应。')],
    light: words('Soft key and warm fill preserve fur markings and muzzle shape.', '柔和主光与暖补光保持毛色斑纹和口鼻形状。'),
    anchor: words('Give each pet a fixed breed, fur pattern, ear silhouette, collar and distinct voice.', '给每只宠物固定品种、毛纹、耳部轮廓、项圈和独特声音。'),
  },
  'mystery-horror': {
    frames: ['close', 'wide', 'shoulder', 'close', 'close', 'wide', 'shoulder', 'close'],
    cues: [words('Open on a single anomaly with a quiet sound cue.', '用一个异常和轻微音效开场。'), words('Let sustained room tone build tension as the clue repeats.', '让持续环境声在重复线索时积累紧张。'), words('Drop the recurring sound for a controlled reveal.', '有节制地撤掉重复音效，揭开结果。')],
    light: words('Low-key practical lighting, cool rim and readable shadow detail.', '低调现场光、冷色轮廓光和可辨暗部细节。'),
    anchor: words('Fix the clue’s position, room geography and one motivated light source.', '固定线索位置、房间布局及一个有动机的光源。'),
  },
  'product-ad': {
    frames: ['close', 'wide', 'close', 'overhead', 'close', 'two', 'close', 'low'],
    cues: [words('Sync a small tactile sound to the first product detail.', '首个商品细节配一个轻微触感音。'), words('Use one concise, verifiable feature line over its demonstration.', '在演示时用一句简短可验证的功能旁白。'), words('Leave a clean hero hold for branding added in post.', '留出干净产品定格，品牌标志后期添加。')],
    light: words('Raking macro key, controlled reflections and a defined rim on the silhouette.', '微距掠射主光、受控反射和清晰轮廓光。'),
    anchor: words('Repeat reference geometry, surface finish, accurate color, and verified brand markings.', '保持参考品的形状、表面、准确颜色和已验证的品牌标记。'),
  },
} as const satisfies Record<Track, { frames: readonly Frame[]; cues: readonly Localized[]; light: Localized; anchor: Localized }>;

export function defaults(track: Track = 'cinematic', model: Model = 'seedance'): Direction {
  return { track, model, idea: tracks[track].starters[0].idea.en, shots: 3, ratio: tracks[track].ratio, style: 0, energy: track === 'kids-animation' ? 'calm' : track === 'faceless' || track === 'shorts-script' ? 'viral' : 'cinematic', language: 'en' };
}

export function parseDirection(input: Record<string, unknown>): Direction {
  const track = input.track === undefined ? 'cinematic' : input.track;
  const model = input.model === undefined ? 'seedance' : input.model;
  if (!trackIds.includes(track as Track)) throw new Error('Choose a supported track.');
  if (!modelIds.includes(model as Model)) throw new Error('Choose a supported model.');
  const direction = { ...defaults(track as Track, model as Model), ...input } as Direction;
  if (typeof direction.idea !== 'string' || !direction.idea.trim() || Array.from(direction.idea).length > 600) throw new Error('Enter an idea between 1 and 600 characters.');
  if (![3, 5, 8].includes(direction.shots)) throw new Error('Choose 3, 5, or 8 shots.');
  if (!ratios.includes(direction.ratio)) throw new Error('Choose a supported aspect ratio.');
  if (!Number.isInteger(direction.style) || direction.style < 0 || direction.style >= tracks[direction.track].styles.length) throw new Error('Choose a valid style for the track.');
  if (!Object.hasOwn(energy, direction.energy)) throw new Error('Choose a supported camera energy.');
  if (!languages.includes(direction.language)) throw new Error('Choose English, Chinese, or both.');
  const { idea, shots, ratio, style, energy: camera, language } = direction;
  return { track: track as Track, model: model as Model, idea: idea.trim().replace(/\s+/gu, ' '), shots, ratio, style, energy: track === 'kids-animation' && camera === 'viral' ? 'calm' : camera, language };
}

function timecode(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}

const phaseInstructions = [
  words('Lead with the strongest visible object or action from the premise, already in frame at the first cut.', '开场直接把设定中最有辨识度的物件或动作放进画面。'),
  words('Widen to show the subject’s starting position and surrounding space. Hold the direction of movement.', '拉开交代主体起始位置和周围空间，保持运动方向。'),
  words('Start one physical action from the established pose and hold long enough to read the motion.', '从既定姿态发起一个具体动作，留够时间看清动作。'),
  words('Cut to the immediate reaction on the subject or the first visible change in the object.', '切到主体即时反应，或物件第一个可见变化。'),
  words('Frame the central change so viewers can follow its cause and visible consequence.', '把核心变化放入构图，清楚展示起因和结果。'),
  words('Show a consequence in the same space, keeping movement direction and prop positions continuous.', '在同一场景表现后续变化，保持运动方向与道具位置连贯。'),
  words('Progress from a partial view to the first unobstructed view of the outcome.', '从局部推进到首次无遮挡展示结果。'),
  words('Hold the changed state in a clear final composition and leave a clean edit point.', '用清晰的结尾构图停留展示变化后的状态，并留出干净切点。'),
];

const trackActions = {
  cinematic: [words('Put a practical light or material detail in the foreground.', '以前景实景光或材质细节开场。'), words('Make the change register through depth, light, or one physical contact.', '通过景深、光线或一次物理接触让变化可见。'), words('Settle the camera and let the final lighting contrast read.', '稳定机位，让结尾的明暗反差清晰可见。')],
  'anime-drama': [words('Open on a marked eyeline or a silent expression.', '从清晰的视线或无声表情开场。'), words('Hold the listener’s gaze before the emotional response.', '先停留在听者视线，再表现情绪反应。'), words('End on a readable expression with a stable face shape.', '以清晰表情收尾，保持面部轮廓。')],
  faceless: [words('Make an object change in the first three seconds; keep faces out of frame.', '前三秒让一个物件发生变化，面孔全程不入镜。'), words('Cut from hands performing the action to an insert that shows its evidence.', '从双手执行动作切到展示证据的细节插镜。'), words('Reveal the visual answer using the recurring object.', '用反复出现的同一物件揭示答案。')],
  'shorts-script': [words('Show a comparison or question within the first three seconds.', '前三秒展示对比或问题。'), words('Show a single actionable step or change for the viewer to follow.', '展示观众可以跟随的一个操作步骤或变化。'), words('Repeat the opening angle for the payoff, then leave room for the CTA.', '用开场机位表现结果，再留出行动提示空间。')],
  'stick-figure': [words('Open with a clean anticipation pose and a readable prop silhouette.', '用清晰的预备姿势和道具剪影开场。'), words('Move through one exaggerated contact pose while preserving limb count.', '用一个夸张的接触姿势表现动作，保持肢体数量。'), words('Hold a strong end pose on the plain background.', '在干净背景上停留展示有力的结束姿态。')],
  'kids-animation': [words('Begin at eye level with a welcoming expression and gentle movement.', '以平视暖心表情和柔和动作开场。'), words('Show one simple, safe gesture and leave a pause to follow it.', '展示一个简单安全的动作，并给观众留出理解停顿。'), words('Hold a friendly resolution in soft light with steady motion.', '在柔和光线和稳定动作中停留展示亲切结局。')],
  'pov-first-person': [words('Start with the viewer noticing something within reach.', '从视角人物发现触手可及的物件开场。'), words('Follow head movement and motivated hand contact from the same eye height.', '跟随头部动作和有动机的手部接触，保持同样的眼睛高度。'), words('Let the viewer’s gaze settle on what changed.', '让视线落在变化后的事物上。')],
  'talking-pets': [words('Frame the speaking pet and keep its partner readable.', '框住说话者，同时保证同伴清晰。'), words('Use eyeline and a snappy reply to turn the setup.', '用视线配合短促回答形成转折。'), words('Hold the listener’s reaction after the punchline.', '笑点后停留在听者的反应。')],
  'mystery-horror': [words('Make one impossible detail legible without explaining it.', '清晰展示一个不合常理的细节，暂不解释。'), words('Repeat the clue with one changed condition and hold on the difference.', '重复线索，改变一个条件并停留在差异上。'), words('Reveal the consequence in the established geography.', '在已建立的空间里揭示后果。')],
  'product-ad': [words('Start in macro on a distinct texture or finish.', '用与众不同的纹理或表面微距开场。'), words('Show one product feature with a physical interaction or measured rotation.', '通过物理互动或平稳转动展示一项产品特性。'), words('Hold a clean hero angle with readable silhouette and room for post graphics.', '保留清晰轮廓和后期图形空间，停留在商品主角度。')],
};

interface VideoParts {
  anchor: string;
  action: string;
  framing: string;
  light: string;
  audio: string;
  guard: string;
  timing: string;
  continuity: string;
}

const adapters: Record<Model, (p: VideoParts, zh: boolean) => string> = {
  seedance: (p, zh) => zh
    ? `镜头 ${p.timing}\n[主体锚点] ${p.anchor}\n[动作与运镜] ${p.action} ${p.framing}\n[光线] ${p.light}\n[声音与衔接] ${p.audio} ${p.continuity}`
    : `Shot ${p.timing}\n[Subject Anchor] ${p.anchor}\n[Motion + Camera] ${p.action} ${p.framing}\n[Light] ${p.light}\n[Audio + Continuity] ${p.audio} ${p.continuity}`,
  kling: (p, zh) => zh
    ? `[主体锚点] ${p.anchor}\n[动作与物理] ${p.action} 重量、接触和惯性保持连贯。\n[景别与运镜] ${p.framing}\n[光线与质感] ${p.light}\n[负面约束] ${p.guard}`
    : `[Subject Anchor] ${p.anchor}\n[Action & Physics] ${p.action} Preserve weight, contact and inertia.\n[Shot Size & Camera Move] ${p.framing}\n[Lighting & Texture] ${p.light}\n[Negative Constraints] ${p.guard}`,
  veo: (p, zh) => zh
    ? `以如下机位拍摄：${p.framing}。画面从这个主体开始：${p.anchor} ${p.action} ${p.light}\n\n[音频 / 音效 / 对白]\n${p.audio}`
    : `Frame the scene as ${p.framing}. Start on this subject: ${p.anchor} ${p.action} ${p.light}\n\n[Audio / SFX / Dialogue]\n${p.audio}`,
  sora: (p, zh) => zh
    ? `连续单镜头。开场：${p.anchor}。${p.framing}。随后：${p.action} 让接触、惯性和阴影自然延续。结尾在最终状态停留。${p.light}`
    : `One continuous take. At first: ${p.anchor} Use ${p.framing}. Then: ${p.action} Let physical contact, momentum and shadows carry through. Finish by holding the final state. ${p.light}`,
  wan: (p, zh) => zh
    ? `${p.framing}。主体：${p.anchor}。运动：${p.action} 锁定轮廓与比例。${p.light}`
    : `${p.framing}. Subject: ${p.anchor} Motion: ${p.action} Keep silhouette and proportions steady. ${p.light}`,
};

function localized(language: Direction['language'], render: (language: Language) => string) {
  return language === 'both' ? `EN\n${render('en')}\n\n中文\n${render('zh')}` : render(language);
}

export interface StoryboardStructure {
  boundaries: readonly [number, number, number, number];
  motions: readonly [Localized, Localized, Localized];
  beats: readonly [Localized, Localized, Localized];
}

export function compileStoryboard(input: Record<string, unknown>, structure?: StoryboardStructure) {
  const direction = parseDirection(input);
  const { track, model, idea, shots, ratio, style, language } = direction;
  const selected = tracks[track];
  const profile = notes[track];
  const starter = structure ? undefined : selected.starters.find(preset => Object.values(preset.idea).includes(idea));
  const voice = starter && starterVoice[starter.label];
  const total = structure?.boundaries[3] ?? durations[shots];
  const openingDuration = ['faceless', 'shorts-script', 'pov-first-person', 'talking-pets', 'mystery-horror', 'product-ad'].includes(track) ? 3 : total / shots;
  const segments = idea.split(/(?<=[。！？!?；;，,])|(?<=\.)(?=\s)/u).filter(Boolean);
  const subject = segments[0].replace(/[。.!?！？,，]$/u, '').replace(/\s+(?:parks|walks|runs|enters|exits|appears|opens|falls|sees|picks)\b.*$/iu, '') || segments[0];
  const anchor = localized(language, lang => [
    starter?.anchor[lang] ?? `${profile.anchor[lang]} ${lang === 'zh' ? '故事设定' : 'Premise'}: “${idea}”`,
    selected.styles[style][lang], selected.lock[lang], profile.light[lang], ratio,
  ].join(' · '));
  const guardFor = (lang: Language) => lang === 'zh'
    ? `${selected.guard.zh}、水印、肢体或物件畸变、穿模、意外剪切。`
    : `${selected.guard.en}, watermarks, warped limbs or props, mesh clipping, unintended cuts.`;
  const guard = localized(language, lang => `${lang === 'zh' ? '排除：' : 'Avoid: '}${guardFor(lang)}`);

  const timeline = phaseOrders[shots].map((phase, index) => {
    const boundary = (position: number) => structure?.boundaries[position] ?? (position === 0 ? 0 : Math.round(openingDuration + (total - openingDuration) * (position - 1) / (shots - 1)));
    const start = boundary(index);
    const end = boundary(index + 1);
    const id = String(index + 1).padStart(2, '0');
    const time = `${timecode(start)}–${timecode(end)}`;
    const act = phase < 2 ? 0 : phase < 6 ? 1 : 2;
    const frame = profile.frames[phase];
    const motion = structure?.motions[act] ?? movements[direction.energy][act];
    const lens = frame === 'pov' ? 28 : frame === 'close' ? 85 : frame === 'wide' ? 24 : frame === 'two' ? 50 : 35;
    const framing = (lang: Language) => `${frames[frame][lang]} · ${lens}mm · ${motion[lang]} · ${ratio}`;
    const subjectBeat = (lang: Language) => {
      const from = Math.floor(index * segments.length / shots);
      const until = Math.max(from + 1, Math.floor((index + 1) * segments.length / shots));
      const segment = segments.slice(from, until).join('').trim();
      return starter?.scenes[act][lang] ?? `“${segment}”`;
    };
    const coreBeat = phase === 0 || phase === 4 || phase === 7;
    const action = (lang: Language) => structure
      ? `${structure.beats[act][lang]} ${subjectBeat(lang)} ${trackActions[track][act][lang]}`
      : coreBeat && starter
      ? `${subjectBeat(lang)} ${trackActions[track][act][lang]}`
      : `${phaseInstructions[phase][lang]} ${subjectBeat(lang)} ${trackActions[track][act][lang]}`;
    const audio = (lang: Language) => {
      const line = coreBeat ? voice?.[lang][act] : undefined;
      const spoken = track === 'anime-drama' || track === 'talking-pets' ? words('Dialogue', '对白') : words('Voiceover', '旁白');
      return line ? `${profile.cues[act][lang]} ${spoken[lang]}: ${line}` : profile.cues[act][lang];
    };
    const firstFrame = localized(language, lang => lang === 'zh'
      ? `静态开场帧，${frames[frame].zh}，${ratio}，${selected.styles[style].zh}。${starter?.anchor.zh ?? subject}。${profile.light.zh} 镜头动作参考：${subjectBeat('zh')}。定格在本动作开始前，保持主体和道具清晰；无字幕。`
      : `Still opening frame. ${frames[frame].en}, ${ratio}, ${selected.styles[style].en}. ${starter?.anchor.en ?? subject}. ${profile.light.en} Upcoming beat: ${subjectBeat('en')} Freeze the instant just before it begins, with clean subject and prop separation and no captions.`);
    return {
      id, start, end, time, frame,
      title: language === 'both' ? `${phases[phase].en} / ${phases[phase].zh}` : phases[phase][language],
      framing: language === 'both' ? `${framing('en')} / ${framing('zh')}` : framing(language),
      action: localized(language, action),
      audio: localized(language, audio),
      video: localized(language, lang => adapters[model]({
        anchor: `A1 · ${starter?.anchor[lang] ?? `“${subject}” ${profile.anchor[lang]}`} · ${selected.styles[style][lang]}`,
        action: action(lang), framing: framing(lang), light: profile.light[lang], audio: audio(lang),
        guard: guardFor(lang), timing: `${id} · ${time}`,
        continuity: lang === 'zh' ? 'A1 延续同一外观和屏幕方向；用本镜头尾帧衔接下一镜头。' : 'Carry A1 and screen direction through the cut; use the ending frame to align the next shot.',
      }, lang === 'zh')),
      firstFrame, guard,
    };
  });
  return { version: '1.0', workflow: structure ? 'viral-remix' : 'create', direction, total, anchor, shots: timeline };
}

export type Storyboard = ReturnType<typeof compileStoryboard>;
export type Shot = Storyboard['shots'][number];
export type StoryboardDocument = Omit<Storyboard, 'direction' | 'total'> & {
  total: number;
  direction: Omit<Direction, 'shots'> & { shots: number };
};

export function shotMarkdown(shot: Shot) {
  return [
    `## Shot ${shot.id} · ${shot.time} · ${shot.title}`, shot.framing,
    '### Action', shot.action, '### Narration / dialogue cue', shot.audio, '### Video model prompt', shot.video,
    '### First-frame image prompt', shot.firstFrame, '### Negative guard', shot.guard,
  ].join('\n\n');
}

export function storyboardMarkdown(storyboard: StoryboardDocument) {
  const { direction, total, shots, anchor, version } = storyboard;
  return [
    '# STORYBOARD', `Format VPM ${version} · ${tracks[direction.track].label} · ${models[direction.model].name} · ${direction.ratio} · ${total}s · language=${direction.language} · style=${direction.style} · energy=${direction.energy} · workflow=${storyboard.workflow}\n\n> ${direction.idea}`,
    '## Character & visual bible', anchor, ...shots.map(shotMarkdown),
  ].join('\n\n') + '\n';
}

export function lintPrompt(prompt: string) {
  if (typeof prompt !== 'string' || !prompt.trim() || Array.from(prompt).length > 6000) throw new Error('Enter a prompt between 1 and 6000 characters.');
  const findings: { code: string; recommendation: string }[] = [];
  const han = prompt.match(/\p{Script=Han}/gu)?.length ?? 0;
  const visibleAction = /落|走|跑|跳|拿|转|滑|移|升|降|抬|开|关|推|拉|摇|挥|拾|飞|滚|倒|穿过|出现|展开/u.test(prompt);
  if (prompt.trim().length < 35 && !(han >= 12 && visibleAction)) findings.push({ code: 'thin-action', recommendation: 'Name a visible subject, an observable action, and what changes before the cut.' });
  if (!/\b(camera|close.up|wide shot|pan|dolly|tracking|locked.frame|medium shot|overhead|lens|\d+\s*mm)\b|机位|镜头|运镜|特写|俯拍|全景|跟拍|景别/iu.test(prompt)) findings.push({ code: 'missing-framing', recommendation: 'Name a shot size or camera move, such as a locked overhead frame.' });
  if (!/\b(light\w*|shadow\w*|sidelight\w*|daylight|sunlight|backlit|overcast|rim|sunlit)\b|光|阴影/iu.test(prompt)) findings.push({ code: 'missing-light', recommendation: 'Give the scene a stable light source and direction.' });
  if (/\b(static|locked.off|locked camera)\b.{0,50}\b(whip.pan|handheld shake)\b|固定机位.{0,30}(甩镜|手持晃动)/isu.test(prompt)) findings.push({ code: 'camera-conflict', recommendation: 'Choose one camera instruction or separate the two moves into timed beats.' });
  if (prompt.length > 1500) findings.push({ code: 'long-prompt', recommendation: 'Split the sequence into individual shot prompts with one lead action each.' });
  return { valid: findings.length === 0, findings };
}

export const trackTools: Record<Track, string> = {
  cinematic: 'adapt_prompt_for_model',
  'anime-drama': 'compile_anime_drama_storyboard',
  faceless: 'compile_faceless_video_plan',
  'shorts-script': 'compile_shorts_script_shots',
  'stick-figure': 'compile_stick_figure_animation',
  'kids-animation': 'compile_kids_animation_storyboard',
  'pov-first-person': 'compile_pov_first_person',
  'talking-pets': 'compile_talking_pets_skit',
  'mystery-horror': 'compile_mystery_horror_story',
  'product-ad': 'compile_product_ad_commercial',
};

export function storyboardCall(direction: Direction) {
  const { track, ...options } = direction;
  return {
    jsonrpc: '2.0', id: 1, method: 'tools/call',
    params: { name: trackTools[track], arguments: track === 'cinematic' ? { ...options, track } : options },
  };
}
