import { parseArgs } from 'node:util';
import { compileStoryboard, lintPrompt, storyboardMarkdown } from './compiler';

const usage = `Usage:
  node vpm-cli.mjs --track <track> --model <model> --idea "A short premise" --shots <3|5|8> --format <md|json>
  node vpm-cli.mjs --lint "A video prompt"

Optional direction flags: --ratio <9:16|16:9|1:1> --style <0|1|2>
  --energy <calm|dynamic|cinematic|viral> --language <en|zh|both>
Tracks: anime-drama, faceless, shorts-script, stick-figure, kids-animation, cinematic
Models: seedance, kling, veo, sora, wan`;

try {
  const { values } = parseArgs({ options: {
    track: { type: 'string' }, model: { type: 'string' }, idea: { type: 'string' }, shots: { type: 'string' },
    format: { type: 'string' }, ratio: { type: 'string' }, style: { type: 'string' }, energy: { type: 'string' },
    language: { type: 'string' }, lint: { type: 'string' }, help: { type: 'boolean', short: 'h' },
  } });
  if (values.help || !Object.keys(values).length) {
    console.log(usage);
  } else if (values.lint !== undefined) {
    if (Object.keys(values).length > 1) throw new Error('Use --lint on its own.');
    console.log(JSON.stringify(lintPrompt(values.lint), null, 2));
  } else {
    const { format = 'md', shots, style, ...direction } = values;
    if (format !== 'md' && format !== 'json') throw new Error('Choose --format md or json.');
    if (!direction.idea?.trim()) throw new Error('Supply a premise with --idea.');
    if (style !== undefined && !/^[0-2]$/.test(style)) throw new Error('Choose --style 0, 1, or 2.');
    if (shots !== undefined && !/^(3|5|8)$/.test(shots)) throw new Error('Choose --shots 3, 5, or 8.');
    const board = compileStoryboard({ ...direction, ...(shots === undefined ? {} : { shots: Number(shots) }), ...(style === undefined ? {} : { style: Number(style) }) });
    process.stdout.write(format === 'json' ? JSON.stringify(board, null, 2) + '\n' : storyboardMarkdown(board));
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
