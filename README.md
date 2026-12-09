# VideoPromptMaker

An Astro 5 static director studio for turning one sentence into a video storyboard. The browser, Pages Function, and standalone Agent Skill share the deterministic compiler in `src/lib/compiler.ts`.

## Local development

Use Node.js 22.12 or later.

```sh
npm ci
npm run build
npm run check
npm test
npm run test:worker
npx playwright install chromium
npm run test:browser
```

`npm run dev` serves the studio. For the studio and its live local MCP playground together, build and run `npx wrangler pages dev dist --compatibility-date 2025-03-26`.

The live design gate runs after the build. Set `VPM_DESIGN_AUDIT_URL` to the audit MCP endpoint and run `node scripts/audit-ui.mjs`. Set `VPM_AUDIT_REPORT` to save the returned findings and contrast measurements. Set `VPM_SCREENSHOTS` to capture viewport screenshots during Playwright.

## Agent Skill

```sh
npx skills add knowhyai/videopromptmaker
node skills/videopromptmaker/scripts/vpm-cli.mjs --track anime-drama --model seedance --idea "A courier finds a letter from tomorrow." --shots 3 --format md
```

The installed CLI runs on Node.js 18 or later without npm dependencies or network calls. Editing the compiler requires `node scripts/pack-skill.mjs` to refresh the committed skill executable. The production build performs this step automatically.

`node scripts/make-scenes.mjs` regenerates the studio’s SVG artwork. Add `--cover` to render the 1200×630 share image with Playwright Chromium.
