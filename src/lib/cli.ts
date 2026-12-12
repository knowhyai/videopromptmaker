import { parseArgs } from 'node:util';
import { trackIds } from './catalog';
import { clarifyVideoBrief, compileSceneEdit, editMarkdown, editModeIds, remixMarkdown, remixViral } from './workflows';
import { compileStoryboard, lintPrompt, storyboardMarkdown } from './compiler';

const usage = `Usage:
  node scripts/vpm-cli.mjs --track <track> --model <model> --idea "A short premise" --shots <3|5|8> --format <md|json>
  node scripts/vpm-cli.mjs --mode remix --outline "Reference beats" --topic "An original topic" --track <track> --model <model>
  node scripts/vpm-cli.mjs --mode edit [--language en|zh] --edit-mode <edit-mode> --idea "An edit to the original scene" --model <model>
  node scripts/vpm-cli.mjs --clarify [--idea "A brief"] [--workflow <create|viral-remix|scene-edit>] [--vibe <cinematic|fast|playful|eerie|polished>]
  node scripts/vpm-cli.mjs --lint "A video prompt"

Optional direction flags: --ratio <9:16|16:9|1:1> --style <0|1|2>
  --energy <calm|dynamic|cinematic|viral> --language <en|zh|both>
Tracks: ${trackIds.join(', ')}
Edit modes: ${editModeIds.join(', ')}
Models: seedance, kling, veo, sora, wan`;

try {
  const { values } = parseArgs({ options: {
    track: { type: 'string' }, model: { type: 'string' }, idea: { type: 'string' }, shots: { type: 'string' },
    format: { type: 'string' }, ratio: { type: 'string' }, style: { type: 'string' }, energy: { type: 'string' },
    mode: { type: 'string' }, 'edit-mode': { type: 'string' }, outline: { type: 'string' }, topic: { type: 'string' },
    clarify: { type: 'boolean' }, workflow: { type: 'string' }, vibe: { type: 'string' },
    language: { type: 'string' }, lint: { type: 'string' }, help: { type: 'boolean', short: 'h' },
  } });
  if (values.help || !Object.keys(values).length) {
    console.log(usage);
  } else if (values.lint !== undefined) {
    if (Object.keys(values).length > 1) throw new Error('Use --lint on its own.');
    console.log(JSON.stringify(lintPrompt(values.lint), null, 2));
  } else {
    const { format = values.clarify ? 'json' : 'md', mode = 'create', shots, style, outline, topic, workflow, vibe, clarify, 'edit-mode': editMode, ...direction } = values;
    if (format !== 'md' && format !== 'json') throw new Error('Choose --format md or json.');
    if (style !== undefined && !/^[0-2]$/.test(style)) throw new Error('Choose --style 0, 1, or 2.');
    if (shots !== undefined && !/^(3|5|8)$/.test(shots)) throw new Error('Choose --shots 3, 5, or 8.');
    const output = <T>(result: T, markdown: (value: T) => string) => process.stdout.write(format === 'json' ? JSON.stringify(result, null, 2) + '\n' : markdown(result));
    if (clarify) {
      const result = clarifyVideoBrief({ ...direction, workflow, vibe, outline, topic, editMode });
      output(result, value => [
        ...value.questions.map(question => !question.choices.length ? question.question : `- ${question.question} Choices: ${question.choices.join(', ')}. Recommended: ${question.recommended}.`),
        ...(value.plan ? [`Tool: ${value.plan.tool}`, JSON.stringify(value.plan.arguments, null, 2)] : []), '',
      ].join('\n'));
    } else if (mode === 'remix') {
      if (shots !== undefined && shots !== '3') throw new Error('Viral Remix compiles three shots.');
      output(remixViral({ ...direction, outline, topic: topic ?? direction.idea, style: style === undefined ? undefined : Number(style) }), remixMarkdown);
    } else if (mode === 'edit') {
      output(compileSceneEdit({ ...direction, editMode }), editMarkdown);
    } else if (mode === 'create') {
      if (!direction.idea?.trim()) throw new Error('Supply a premise with --idea.');
      output(compileStoryboard({ ...direction, ...(shots === undefined ? {} : { shots: Number(shots) }), ...(style === undefined ? {} : { style: Number(style) }) }), storyboardMarkdown);
    } else {
      throw new Error('Choose --mode create, remix, or edit.');
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
