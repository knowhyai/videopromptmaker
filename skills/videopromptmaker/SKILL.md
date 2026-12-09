---
name: videopromptmaker
description: Compile local video storyboards, model-specific video prompts, first-frame image prompts, and continuity guards from a short idea. Use for anime drama, faceless clips, Shorts, stick figures, nursery animation, or cinematic sequences.
---

# VideoPromptMaker

1. Get a one-sentence premise and identify the audience. Choose the closest track and the target video model.
2. Run the CLI from this skill directory. It takes ordinary text and returns a complete storyboard without uploading the premise.
3. Read the character and visual bible before reviewing the individual shots. Carry the same character or product reference across cuts. Clip lengths in the storyboard are editing targets. Adjust generation settings in the selected model or trim in editing.
4. Save the result as `STORYBOARD.md` for human review or use JSON for structured workflows. Review child-facing outputs and any generated visuals before publishing.

```sh
node scripts/vpm-cli.mjs --track anime-drama --model seedance --idea "A courier finds a letter from tomorrow." --shots 3 --format md
node scripts/vpm-cli.mjs --track faceless --model veo --idea "A tiny key falls from a used book." --shots 5 --format json
node scripts/vpm-cli.mjs --lint "A locked overhead camera observes a letter in warm sidelight."
```

Run `node scripts/vpm-cli.mjs --help` to see all tracks, models, ratios, styles, and prompt languages. Node.js 18 or later is required. The bundled compiler has zero npm dependencies at runtime. In Chinese and bilingual modes, the instruction templates change language and original custom premise wording is preserved.

Markdown version 1 starts with a `STORYBOARD` heading, format metadata, and a Character & visual bible section. Each shot has its timecode, framing, action, narration/dialogue cue, video prompt, first-frame image prompt, and negative guard. The JSON form uses `version`, `direction`, `total`, `anchor`, and `shots`.
