import type { Model, Track } from './catalog';
import type { EditMode, Vibe, Workflow } from './workflows';

export const trackNames: Record<Track, string> = {
  cinematic: '电影分镜', 'anime-drama': '漫剧分镜', faceless: '不露脸视频', 'shorts-script': '短视频脚本',
  'stick-figure': '火柴人动画', 'kids-animation': '幼儿启蒙', 'pov-first-person': '第一视角',
  'talking-pets': '拟人萌宠', 'mystery-horror': '悬疑怪谈', 'product-ad': '带货广告',
};

export const modelNames: Record<Model, string> = {
  seedance: '即梦 Seedance', kling: '可灵 Kling', veo: 'Veo 3', sora: 'Sora 2', wan: 'Wan / Gen-4',
};

export const workflowNames: Record<Workflow, string> = { create: '创作分镜', 'viral-remix': '爆款拆解', 'scene-edit': '主体与场景编辑' };
export const vibeNames: Record<Vibe, string> = { cinematic: '电影感', fast: '快节奏', playful: '俏皮', eerie: '诡秘', polished: '广告质感' };
export const editNames: Record<EditMode, string> = {
  'prop-product-swap': '替换道具或商品', 'outfit-restyle': '服装与视频风格',
  'background-relight': '更换背景与布光', 'presenter-gesture': '虚拟口播与口型',
};
export const chineseRemixStarters = [
  { label: '第一视角穿越', outline: '0–3s：第一视角醒来，地点突然变化。3–8s：两个快切插镜给出线索。8–15s：平视停留在发现上。', topic: '你在种子库里醒来，第一盏指示灯亮起。戴手套的手拂去胶囊上的霜。灯光照出一株小小的嫩芽。' },
  { label: '商品反转亮相', outline: '0–3s：微距对比，藏住完整外形。3–10s：平缓环绕，让材质变化可见。10–15s：后拉揭示商品。', topic: '半透明旅行杯映出细碎光线。一只手展开压扁的硅胶杯套。杯子竖直立在野餐桌上。' },
  { label: '火柴人三拍吐槽', outline: '0–3s：快速推进，给出画面反差。3–7s：快切重复同一句吐槽。7–15s：固定全景停在冷面笑点上。', topic: '火柴人翻开一本空白笔记本。铅笔画出一个小圆圈。火柴人走进去，宣布这里就是会议室。' },
] as const;

export const editSamples: Record<EditMode, string> = {
  'prop-product-swap': '将无品牌的不锈钢随行杯换成哑光钴蓝水瓶。',
  'outfit-restyle': '把原表演者的外套改为靛青色毛毡质地，保留可见缝线。',
  'background-relight': '把原主体放入紫色暮光影棚，从画面左侧打暖色主光。',
  'presenter-gesture': '让原创虚拟主持人打招呼，停顿后抬手指向水瓶。',
};

const labels: Record<string, string> = {
  'Director studio': '导演台', 'Studio workflow': '创作流程', 'Not sure?': '从哪开始？', '3-step guide': '三问引导',
  '1. Goal / Workflow': '1. 想做什么', '2. Content Vibe': '2. 什么氛围', '3. Target Model': '3. 用什么模型',
  'Apply direction': '应用导演方向', 'Creator track': '创作赛道', 'Direction': '导演设置', 'Model': '生成模型',
  'Your video idea': '你的视频创意', 'Story starters': '灵感示例', 'Reference beat outline': '参考视频节奏提纲',
  'Remix starters': '拆解示例', 'Your New Topic': '你的新题材', 'Edit mode': '编辑方式', 'What should change?': '想改哪里？',
  'Compile edit': '生成编辑提示词', 'Compile remix': '生成改编分镜', 'Compile storyboard': '生成分镜', 'Shot settings': '镜头设置',
  'Aspect ratio': '画幅', 'Duration': '时长', 'Visual style': '美术风格', 'Camera energy': '运镜节奏', 'Prompt language': '提示词语言',
  'Edit preview': '编辑预览', 'Remixed storyboard': '改编分镜', 'Storyboard': '分镜', 'Framing refs': '构图示意',
  'Export': '导出', 'Export storyboard': '导出分镜', 'Copy all prompts': '复制全部提示词', 'Copy MCP call': '复制 MCP 调用',
  'Copy Director Prompt for ChatGPT / DeepSeek / Claude': '复制导演指令（ChatGPT / DeepSeek / Claude）',
  'Import STORYBOARD.md': '导入 STORYBOARD.md', 'Paste Markdown or drop a .md file here.': '粘贴 Markdown，或拖入 .md 文件。',
  'Storyboard Markdown': '分镜 Markdown', 'Choose Markdown file': '选择 Markdown 文件', 'Render storyboard': '显示分镜', 'Cancel': '取消',
  'Opening prompt': '首镜提示词', 'Copy edit': '复制编辑提示词', 'Structural deconstruction': '节奏拆解', 'Visual anchor': '视觉锚点',
  'Hook, pacing and camera cadence': '钩子、节奏和运镜', 'Anchor highlights': '视觉锚点摘要', 'Copy structure': '复制拆解', 'Copy anchor': '复制锚点',
  'Before · Reference': '修改前 · 参考', 'After · Example edit': '修改后 · 示意', 'Inspect edit prompts': '查看编辑提示词',
  'Edit directive prompt': '编辑指令', 'Preservation lock': '保留要素', 'Negative guard': '负面约束',
  'Copy prompt': '复制提示词', 'Inspect prompt': '查看提示词', 'Inspect prompt, first frame and negative prompt': '查看视频提示词、首帧与负面约束',
  'Video model prompt': '视频模型提示词', 'First-frame image prompt': '首帧图像提示词', 'Action': '画面动作', 'Framing': '构图与运镜', 'Narration / sound': '旁白与声音',
  'Copied to clipboard.': '已复制到剪贴板。', 'All prompts copied.': '已复制全部提示词。', 'Director prompt copied.': '已复制导演指令。',
  'Edit prompts copied.': '已复制编辑提示词。', 'Edit prompts ready.': '编辑提示词已生成。', 'Remix structure copied.': '已复制节奏拆解。',
  'Visual anchor copied.': '已复制视觉锚点。', 'MCP call copied.': '已复制 MCP 调用。', 'First shot prompt copied.': '已复制首镜提示词。',
  'This sample is available as plain text. Enable JavaScript to compile a new storyboard in your browser.': '可直接阅读示例。启用 JavaScript 后可在浏览器里生成分镜。',
  'Choose a .md file under 200 KB.': '请选择 200 KB 以内的 .md 文件。', 'Could not read the Markdown file.': '无法读取 Markdown 文件。',
  'Paste or choose a STORYBOARD.md file.': '请粘贴或选择 STORYBOARD.md 文件。',
  'The character or visual anchor is missing.': '缺少角色或视觉锚点。',
  'No numbered shots were found.': '未找到带编号的镜头。',
  'Compilation failed.': '生成失败。',
  'Enter an idea between 1 and 600 characters.': '请输入 1 到 600 字的视频创意。',
  'Enter a reference outline between 1 and 4000 characters.': '请输入 1 到 4000 字的参考节奏提纲。',
  'Enter a new topic between 1 and 600 characters.': '请输入 1 到 600 字的新题材。',
  'Enter a new topic with original subject matter.': '请输入与参考提纲不同的原创题材。',
  'Enter an edit brief between 1 and 600 characters.': '请输入 1 到 600 字的编辑要求。',
  'Describe an edit to an original subject’s props, style, scene, lighting or virtual performance.': '请描述原创主体的道具、风格、场景、布光或虚拟表演修改。',
  'Timecodes must use MM:SS with seconds below 60.': '时间码请用 MM:SS 格式，秒数须小于 60。',
  'Storyboard Markdown exceeds 200,000 characters.': '分镜 Markdown 超过 20 万字符。',
  'A storyboard can contain up to 100 shots.': '一份分镜最多包含 100 个镜头。',
  'Tilt': '俯仰', 'Zoom': '变焦', 'Lock': '固定机位',
  'steady eye-level viewpoint': '稳定平视主观镜头', 'brief motivated head turn': '短促有动机的转头', 'settled gaze hold': '停留在稳定视线',
  'locked frame': '固定机位', 'measured arc at subject level': '在主体高度平稳弧形移动', 'slow reveal pullback': '缓慢后拉揭示',
  'quick push-in and settle': '快速推进后稳定', 'fixed camera, short inter-shot cuts': '固定机位，镜头之间快切', 'locked payoff hold': '固定机位停留结果',
  'Subjective cold open': '主观视角直接开场', 'Detail before context': '先看细节，再交代场景',
  'Visual question': '画面设问', 'Visual contradiction': '开场反差', 'Immediate action': '动作开场',
  'Eye-level open → glance → hold': '平视开场 → 转头 → 停留',
  'Detail → orbit → pullback': '细节 → 环绕 → 后拉',
  'Impact cut → quick inserts → hold': '冲击切入 → 快切插镜 → 停留',
  'An illustrated virtual presenter holds a steel tumbler against a gray studio backdrop.': '灰色影棚里，插画虚拟主持人手持不锈钢随行杯。',
  'The same illustrated presenter holds a cobalt bottle.': '同一位虚拟主持人手持钴蓝色水瓶。',
  'The same illustrated presenter wears an indigo jacket.': '同一位虚拟主持人换上靛青色外套。',
  'The same illustrated presenter stands against a violet backdrop with warm side lighting.': '同一位虚拟主持人站在紫色背景前，侧面有暖光。',
  'The same illustrated presenter speaks and raises one hand in greeting.': '同一位虚拟主持人开口，并举手打招呼。',
};

export function ui(zh: boolean) {
  return (text: string) => zh ? labels[text] ?? text : text;
}

export function shotSummary(zh: boolean, duration: number, count: number) {
  return zh ? `${duration} 秒 · ${count} 镜` : `${duration}s · ${count} shots`;
}

export function remixChips({ hook, pacing, cadence }: { hook: string; pacing: string; cadence: string }, zh: boolean) {
  const t = ui(zh);
  const timing = zh ? pacing.replace(' (default pacing applied)', '（已应用默认节奏）').replace(/(\d+)s (hook|build|payoff)/gu, (_, seconds, beat: 'hook' | 'build' | 'payoff') =>
    `${seconds} 秒 ${{ hook: '开场', build: '铺垫', payoff: '结果' }[beat]}`) : pacing;
  const opening = pacing.match(/^\d+/u)?.[0];
  const title = opening && !hook.startsWith('0–') ? `0–${opening}${zh ? ' 秒' : 's'} · ${t(hook)}` : t(hook);
  return [title, timing, t(cadence).split(' → ').map(t).join(' → ')];
}

export function importErrorLabel(message: string, zh: boolean) {
  if (!zh) return message;
  const match = message.match(/^Shot (\d+) (needs a start and end time .*|has an invalid or overlapping time range\.|is missing the (\w+) field\.|repeats (\w+)\.)$/u);
  if (match) {
    const descriptions: Record<string, string> = { action: '画面动作', audio: '旁白或对白', video: '视频提示词', firstFrame: '首帧提示词', guard: '负面约束' };
    const detail = match[3] ? `缺少${descriptions[match[3]]}` : match[4] ? `重复填写了${descriptions[match[4]]}` : match[2].startsWith('needs') ? '需要起止时间（例如 00:00–00:05）' : '时间范围无效或与上一镜重叠';
    return `第 ${match[1]} 镜${detail}。`;
  }
  const order = message.match(/^Expected shot (\d+), found (\d+)\.$/u);
  if (order) return `编号应为 ${order[1]}，实际为 ${order[2]}。请按顺序编号。`;
  const format = message.match(/^Unsupported storyboard format: (VPM [\d.]+)\.$/u);
  if (format) return `暂不支持 ${format[1]}。请使用 VPM 1.0。`;
  return ui(true)(message);
}
