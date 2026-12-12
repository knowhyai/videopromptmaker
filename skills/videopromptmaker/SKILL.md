---
name: videopromptmaker
description: Compile local video storyboards, model-specific video prompts, first-frame image prompts, and continuity guards from a short idea. Use for ten creator tracks, original viral remix storyboards, and controlled subject or scene edit directives.
---

# VideoPromptMaker

1. Identify the goal, content vibe, and target model. Run `--clarify` for missing inputs and direction questions or a ready routing plan for a specific brief.
2. First `cd` into the installed videopromptmaker Skill directory. Review stdout before saving any file. It takes ordinary text and returns a complete storyboard without uploading the premise.
3. Read the character and visual bible before reviewing the individual shots. Carry the same character or product reference across cuts. Clip lengths in the storyboard are editing targets. Adjust generation settings in the selected model or trim in editing.
4. Save the result as `STORYBOARD.md` for human review or use JSON for structured workflows. Review child-facing outputs and any generated visuals before publishing.

Edit templates support `--language en` (default) or `--language zh`. Bilingual templates are available for create and remix only.

```sh
node scripts/vpm-cli.mjs --mode edit --language zh --edit-mode outfit-restyle --idea "把蓝衬衫换成红衬衫"
node scripts/vpm-cli.mjs --track anime-drama --model seedance --idea "A courier finds a letter from tomorrow." --shots 3 --format md
node scripts/vpm-cli.mjs --track faceless --model veo --idea "A tiny key falls from a used book." --shots 5 --format json
node scripts/vpm-cli.mjs --mode remix --outline "0–3s: Macro detail. 3–10s: Measured orbit. 10–15s: Hold the reveal." --topic "A travel cup unfolds on a picnic table." --track product-ad --model kling
node scripts/vpm-cli.mjs --mode edit --edit-mode prop-product-swap --idea "Replace the steel cup with a matte cobalt bottle." --model kling
node scripts/vpm-cli.mjs --clarify --idea "I want to make a short."
node scripts/vpm-cli.mjs --lint "A locked overhead camera observes a letter in warm sidelight."
```

Run `node scripts/vpm-cli.mjs --help` to see all tracks, models, ratios, styles, and prompt languages. Node.js 18 or later is required. The bundled compiler has zero npm dependencies at runtime. In Chinese and bilingual modes, the instruction templates change language and original custom premise wording is preserved.

Markdown version 1 starts with a `STORYBOARD` heading, format metadata, and a Character & visual bible section. Each shot has its timecode, framing, action, narration/dialogue cue, video prompt, first-frame image prompt, and negative guard. The JSON form uses `version`, `direction`, `total`, `anchor`, and `shots`.

Create tracks include `anime-drama`, `faceless`, `shorts-script`, `stick-figure`, `kids-animation`, `cinematic`, `pov-first-person`, `talking-pets`, `mystery-horror`, and `product-ad`.

Remix uses a reference beat outline to set timing and camera cadence for three original shots. Edit mode accepts `prop-product-swap`, `outfit-restyle`, `background-relight`, or `presenter-gesture` for an original virtual presenter. Its output includes the edit directive, preservation lock, and negative guard. Review the original asset and resulting edit together.
