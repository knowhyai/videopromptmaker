# VideoPromptMaker

An Astro static studio for ten storyboard tracks, viral remix, and controlled scene edits. The browser, read-only MCP server, and offline Agent Skill share the deterministic compilers in `src/lib/compiler.ts` and `src/lib/workflows.ts`.

## Local development

Use Node.js 22.12 or later.

```sh
npm ci
npm run build
npm run check
npm test
npm run test:worker
npx --yes wrangler@3 pages functions build --outdir .wrangler-check-v3
npx playwright install chromium
npm run test:browser
```

`npm run dev` serves the studio. For the studio and its live local MCP playground together, build and run `npx wrangler pages dev dist --compatibility-date 2025-03-26`.

The live design gate runs after the build. Set `VPM_DESIGN_AUDIT_URL` to the audit MCP endpoint and run `node scripts/audit-ui.mjs`. Set `VPM_AUDIT_REPORT` to save the returned findings and contrast measurements. Set `VPM_R3_SCREENSHOTS` to capture R3 viewport screenshots during Playwright.

## Browser storyboard loop

Use **Export → Copy Director Prompt** to ask an external LLM for a v1 storyboard that matches the current studio settings. Use **Import STORYBOARD.md** to paste the result or load a local Markdown file. Imported shots use illustrated framing references and can be copied or re-exported as Markdown and JSON.

The launch button copies the first shot’s video prompt and opens the model platform in a new tab. Configure official destinations and optional `affiliateUrl` overrides in `src/lib/platform-links.ts`. Referral overrides and explicitly sponsored links display a commission disclosure and add `sponsored` to the link relation.

## Agent Skill

```sh
npx skills add knowhyai/videopromptmaker
node scripts/vpm-cli.mjs --track anime-drama --model seedance --idea "A courier finds a letter from tomorrow." --shots 3 --format md
node scripts/vpm-cli.mjs --mode remix --outline "Macro detail, short orbit, then held reveal." --topic "A travel cup unfolds on a picnic table." --track product-ad
node scripts/vpm-cli.mjs --mode edit --edit-mode background-relight --idea "Relight the existing studio with a warm side key."
node scripts/vpm-cli.mjs --clarify --idea "A short video"
```

The installed CLI runs on Node.js 18 or later without npm dependencies or network calls. Editing the compiler requires `node scripts/pack-skill.mjs` to refresh the committed skill executable. The production build performs this step automatically.

`node scripts/make-scenes.mjs` regenerates the studio’s SVG artwork. Add `--cover` to render the 1200×630 share image with Playwright Chromium.
