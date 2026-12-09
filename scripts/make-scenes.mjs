import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const output = new URL('../public/scenes/', import.meta.url);
await mkdir(output, { recursive: true });

const rect = (x, y, w, h, color, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const path = (d, fill, stroke = 'none', width = 1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const group = (x, y, contents, more = '') => `<g transform="translate(${x} ${y}) ${more}">${contents}</g>`;
const line = (d, color, width) => path(d, 'none', color, width);
const repeat = (n, element) => Array.from({ length: n }, (_, i) => element(i)).join('');
const sky = (top, bottom) => `<defs><linearGradient id="sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>${rect(0, 0, 640, 360, 'url(#sky)')}`;
const ground = (far, near) => path('M0 281Q150 222 318 270Q501 220 640 256V360H0Z', far) + path('M0 310Q167 278 334 319T640 306V360H0Z', near);
const grain = (color, n = 90) => `<g opacity=".14">${repeat(n, i => circle((i * 217 + i * i * 7) % 640, (i * 113 + i * i * 7) % 360, .7 + i % 3 * .3, color))}</g>`;
const skyline = (color, y, lit) => repeat(20, i => {
  const h = 10 + (i * 97 % 83);
  const x = i * 34;
  return rect(x, y - h, 29 + i % 3, h, color) + repeat(i % 3 + 1, j => rect(x + 7 + j * 6, y - h + 8, 2, 5, lit));
});
const envelope = path('M-35-20H35V20H-35Z', '#fff0c3', '#513f4a', 2) + line('M-33-18 0 6 33-18M-33 18-8 0m16 0 25 18', '#c19d78', 2) + circle(0, 6, 6, '#e34c49');
const lantern = line('M0-39V-25m0 50v13', '#f2bf97', 2) + rect(-17, -25, 34, 50, '#ff8851', 12) + rect(-11, -20, 22, 40, '#ffbb65', 8) + line('M-13-25H13m-13 3V22m-13 3H13', '#924149', 2);
const cup = path('M-34-26H34L27 6Q21 22 0 24Q-21 22-27 6Z', '#f7d8ac', '#98654f', 2) + line('M34-17Q60-21 52-1Q48 8 29 11', '#f7d8ac', 6) + path('M-33-24Q0-39 33-24Q0-9-33-24Z', '#714637');
const rabbit = group(0, 0, `<defs><radialGradient id="clay" cx=".31" cy=".24" r=".8"><stop stop-color="#ffe4bf"/><stop offset="1" stop-color="#df866f"/></radialGradient></defs>` +
  rect(-30, -104, 23, 63, 'url(#clay)', 11) + rect(5, -109, 24, 67, 'url(#clay)', 12) + rect(-23, -96, 9, 36, '#ef987f', 4) + rect(13, -101, 9, 43, '#ef987f', 4) +
  rect(-34, -19, 68, 68, 'url(#clay)', 31) + circle(0, -41, 40, 'url(#clay)') + circle(-14, -41, 3, '#483e47') + circle(14, -41, 3, '#483e47') +
  circle(-23, -33, 6, '#f39c90') + circle(23, -33, 6, '#f39c90') + line('M-5-32Q0-25 5-32', '#875556', 2) + rect(-33, -7, 66, 13, '#3a9386', 6) + rect(14, 3, 13, 25, '#3a9386', 5));
const cloud = path('M-45 8Q-53-13-29-15Q-17-42 6-29Q22-28 28-9Q52-12 48 10Q37 20-39 17Z', '#fff2e4');

function rainyTrain(beat = 0) {
  const train = path('M224 220 640 70V286L224 242Z', '#283849', '#537181', 3) + path('M218 232 640 214V237L218 237Z', '#c58355');
  const windows = repeat(8, i => {
    const x = 270 + 23 * i + i * i * 3;
    const y = 204 - (x - 270) * .34;
    const w = 12 + 4 * i;
    return path(`M${x} ${y}l${w} ${-w * .34}v${15 + 5 * i}l${-w} ${-w * .04}Z`, i < 3 ? '#f5ad6d' : '#ffd486', '#111f2f', 2);
  });
  const coat = circle(0, -91, 13, '#512e30') + path('M-15-73Q0-81 16-72L27-16-24-12Z', '#c85a4a', '#633e49', 3) +
    path('M6-74 19-69 27-16 8-18Z', '#ef835c') + line('M-11-15-14 11m28-28 5 28', '#162330', 8) + rect(-32, -25, 16, 21, '#b2855e', 2);
  return sky('#0f2034', '#516a70') + path('M0 360V270L227 220 640 274V360Z', '#384957') +
    path('M0 0H640L230 205Z', '#233243') + repeat(8, i => line(`M${i * 102} 0 230 205`, '#384b5b', 2)) + train + windows +
    path('M311 278 640 294 640 311 290 290Z', '#cf9061') + repeat(20, i => line(`M${(i * 127) % 630} ${249 + i * 19 % 111}h${15 + i * 11 % 61}`, i % 2 ? '#cb9166' : '#677985', 2)) +
    (beat ? path('M399 162 477 134V255L399 251Z', '#1a2837', '#6b7c80', 3) +
      path(beat === 1 ? 'M415 159 460 143V246L415 243Z' : 'M423 154 447 146V245L423 243Z', '#fbc178') :
      path('M269 305Q371 271 468 308Q403 336 253 330Z', '#50707c') + line('M294 310h120m-98 9h57', '#df9970', 2)) +
    group([380, 403, 446][beat], [301, 287, 260][beat], coat, beat === 2 ? 'scale(1.08)' : 'scale(1.55)') +
    repeat(90, i => line(`M${i * 283 % 640} ${i * 59 % 360}l-4 14`, '#8babb3', .5));
}

function coffee() {
  return sky('#302736', '#b96d4e') + rect(324, 24, 245, 212, '#242d3b', 6) + circle(505, 83, 24, '#f4bf7a') +
    line('M444 24V236m-120-84H569', '#433a48', 5) + rect(0, 240, 640, 120, '#5d4038') +
    rect(119, 84, 238, 114, '#aa9b8a', 22) + rect(134, 100, 206, 73, '#50444b', 13) + circle(175, 134, 15, '#d5bba4') + circle(284, 135, 11, '#f4b472') +
    line('M253 179v19h60m-60 0v27', '#2d252a', 8) + group(246, 261, cup, 'scale(1.4)') + line('M247 225q-14-18 0-32', '#f5d9a6', 3);
}
function coupe() {
  return sky('#384d72', '#edb08a') + circle(431, 168, 62, '#fdd2a0') + ground('#b99481', '#756b7b') +
    line('M32 360 350 258m24 102-24-101', '#d9ae93', 3) +
    path('M193 256 243 234 298 226 334 188 425 187 487 223 515 239 516 266H195Z', '#b5937a', '#283148', 6) +
    path('M303 224 340 195 420 195 464 221Z', '#33465f') + circle(257, 266, 25, '#293143') + circle(454, 266, 25, '#293143') +
    line('M198 244h31m253-3h24', '#ffe09d', 5);
}

function anime(kind, beat = 0) {
  const rooftop = kind === 2;
  const skyColors = rooftop ? ['#514172', '#ee9c9a'] : ['#2d3c64', '#9a5c71'];
  const city = skyline(rooftop ? '#4d4866' : '#302e49', 254, '#e9ad82');
  const face = (coat, mirror) => group(0, 0,
    path('M-43 109Q-39 44-17 37H17Q39 44 43 109Z', coat, '#24283d', 3) +
    path('M-17 25V42L0 56 17 42V25Z', '#d99984', '#312b41', 2) +
    path('M-28-23Q-28-50 0-52Q34-53 33-22L26 12Q20 31 1 34Q-24 29-28 7Z', '#ffc59e', '#322942', 2) +
    path('M-37 8Q-57-53-19-59Q13-75 39-41L38-5 25-21 16-38 7-19-11-28-17-14-23-23-30 20Z', '#29263f', '#1f2034', 2) +
    path('M-40-22Q-37-48-17-52Q12-65 30-45L11-46-12-38Z', '#5b5577') +
    line(beat === 2 ? 'M-19-4q6-4 15 0m15-2q7-4 12 0m-10 19-8 2' : 'M-18-5q6-4 11 0m19 0q7-4 11 0m-15 18-8 2', '#483444', 2) +
    path('M-15 43 0 56 16 43 20 90 6 104-2 59-16 65Z', '#f0d6b2'), mirror ? 'scale(-1 1)' : '');
  return sky(...skyColors) + circle(455, 107, 73, rooftop ? '#ffd1a8' : '#f5bfa6') + city +
    path('M0 247 125 231 625 247 640 270V360H0Z', '#34364c') + line('M0 247 125 231 625 247', '#b67679', 3) +
    (rooftop ? line('M0 240H640m-550 0v54m106-54v54m105-54v54m105-54v54m106-54v54', '#474154', 4) :
      line('M0 64Q223 122 640 56', '#272b45', 3) + group(310, 104, lantern, 'scale(1.35)') + group(518, 87, lantern) + group(125, 95, lantern, 'scale(.75)')) +
    group(kind ? 255 : [352, 318, 375][beat], 213, face(kind ? '#705477' : '#507a9d', beat === 2), 'scale(1.42)') +
    (kind ? group(474, 233, face('#424767', true), 'scale(1.13)') :
      group([396, 367, 351][beat], [304, 268, 297][beat], envelope, beat === 1 ? 'rotate(13) scale(1.35)' : 'rotate(-13) scale(.95)') +
      (beat === 1 ? path('M331 260l28-37 53 8-13 42Z', '#fff2d4', '#aa8a76', 2) + line('M354 238l32 4m-35 2 31 5m-36 2 23 4', '#b18d7c', 2) : '')) +
    grain('#fff0d2');
}

const book = path('M-105 52-103-49Q-55-65 0-40Q57-65 105-48V55Q55 41 0 63Q-50 44-105 52Z', '#273c58', '#192532', 4) +
  path('M-96 42-94-46Q-45-56 0-35Q50-56 95-45V44Q53 33 0 54Q-48 36-96 42Z', '#e9c794', '#ba936f', 3) +
  line('M0-33V51m14-53 53-10M13 10l53-9M12 21l53-9m-134-40 53 12m-54-1 53 12', '#a78370', 2);
const key = `<circle cx="-24" cy="0" r="13" fill="none" stroke="#f7c262" stroke-width="7"/>` + line('M-10 0H44m-9 0v10m-12-10v7', '#f7c262', 8);
function noir(kind, beat = 0) {
  const city = skyline('#151f33', 156, '#cda067');
  const contents = [
    group(326, 238, book, 'rotate(-12) scale(1.15)') +
      (beat === 2 ? group(426, 213, rect(-63, -31, 126, 79, '#513b43', 5) + path('M-65-31-53-78 59-72 65-31Z', '#82605a', '#392e3b', 4) + rect(-43, -17, 80, 38, '#e4bc86', 4)) :
        group(370, beat === 1 ? 274 : 230, key, beat === 1 ? 'rotate(-13)' : 'rotate(41)')),
    rect(264, 134, 185, 172, '#d1ae91', 12) + rect(281, 154, 70, 112, '#243040', 5) + group(398, 255, cup, 'scale(.54)'),
    path('M185 183 469 141 508 256 213 307Z', '#637c87', '#324457', 4) + group(306, 229, path('M-42-33 15-45 45-14 43 27-12 40-42 12Z', '#b2e4e2', '#699da7', 3) + line('M-42-30-10-4 45-14m-55 11v39', '#d3f8ed', 2)) + group(415, 202, path('M-36-27 12-40 38-13 39 22-8 35-38 10Z', '#acd8e0', '#699da7', 3)),
  ];
  return sky('#132336', '#384856') + city + line('M0 70H640m-135-70-7 193m-355-193 14 193', '#25354c', 6) +
    path('M0 232 644 164 640 360H0Z', '#2a3f50') + path('M445 70 547 78 456 340 127 320Z', '#827166') +
    path('M452 86 526 95 434 313 164 316Z', '#9a826b') + contents[kind] + grain('#fff2cf', 145);
}

function marker(kind, beat = 0) {
  const paper = kind === 2 ? '#344d53' : '#f9edda';
  const ink = kind === 2 ? '#fff2ce' : '#31333a';
  const accent = kind === 2 ? '#ffd169' : '#d1604e';
  const door = path('M-42 58V-102H55V58Z', '#f5bc79', ink, 6) + path('M-33 57V-87H37V57Z', '#efca91', ink, 4) + circle(24, -15, 5, ink);
  const figures = [
    group([266, 310, 372][beat], 207, `<circle cy="-65" r="24" fill="${paper}" stroke="${ink}" stroke-width="7"/>` +
      line([
        'M2-40 23 24l-42 40m42-40 37 42M6-26 61-13l53-5m-102 5 48 11 54-14',
        'M0-40-10 22l-49 38m49-38 23 42M0-27 44-18l36-13m-80 6-26 23',
        'M0-40 6 21l-37 39m37-39 41 37M4-29l-27 34M4-29l36 16 17-17',
      ][beat], ink, 7) + line(beat === 2 ? 'M-10-72h4m12 0h4m-19 13q9 10 17 0' : 'M-10-78l6 3m13 2 4 2m-19 19q9-9 15-3', ink, 3), beat === 0 ? 'rotate(-13)' : '') +
      group(443, 216, beat < 2 ? door : path('M-42 58V-101H55V58M55-100l44-18V79L55 58Z', '#f5bc79', ink, 6)),
    group(247, 210, `<circle cy="-65" r="22" fill="none" stroke="${ink}" stroke-width="7"/>` + line('M0-42V24l-30 42m30-42 29 42M0-25l-36 25m36-25 52-13 27-42', ink, 7)) + path('M327 139 430 82 391 158 377 126Z', '#f5bc79', ink, 5) + line('M434 101q60-34 100 5', accent, 4),
    group(300, 210, `<circle cy="-55" r="23" fill="none" stroke="${ink}" stroke-width="6"/>` + line('M0-28V24m0 0-43 29m43-29 37 27M0-16l-50 9m50-9 48-25', ink, 6)) + line('M126 264h90m0 0 13 55m226-55-18 53m18-53h102m-341 0h239', accent, 6),
  ];
  return rect(0, 0, 640, 360, paper) + `<g opacity=".18">${repeat(11, i => line(`M0 ${i * 36}H640`, '#859993', 1))}${repeat(18, i => line(`M${i * 39} 0V360`, '#859993', 1))}</g>` +
    line('M155 283H527', kind === 2 ? '#8b9f94' : '#c0ad98', 2) + figures[kind] + line('M185 126l-19-10m12 32-23-1m323-66 13-15', accent, 4);
}

function shorts(kind, beat = 0) {
  const subject = [
    group(336, 227, cup, 'scale(1.75)') + group(438, 105, path('M-41 20Q0-52 43 20Z', '#f5b961', '#273c46', 4), beat ? 'rotate(-40)' : '') +
      group(438, 105, line('M0 22v87l20 21', '#323d46', 6)) +
      (beat === 0 ? path('M391 126 440 126 358 257 283 251Z', '#ffe19b98') : beat === 1 ? line('M472 74q29 18 0 45m0 0 13-3m-13 3 1-11', '#ffe19b', 4) : ''),
    group(345, 220, path('M-104 60-74-67 84-28 112 60Z', '#f9edcd', '#865d62', 4) + path('M-61-18H68V36H-61Z', '#d78e64', '#724d5c', 3), 'rotate(-9)'),
    group(348, 232, path('M-78-110V19q0 48 58 47 40-1 40-28v-73', 'none', '#f9e3c3', 11) + rect(-104, -113, 55, 38, '#514f63', 8) + rect(2, -55, 38, 32, '#d8c3ba', 8)),
  ];
  return sky('#395f66', '#6ea6a3') + path('M393 0H640V360H192Z', '#d98762') +
    path('M0 299 640 259V360H0Z', '#684a51') + line('M395 0 194 360', '#f2c28a', 5) +
    line('M138 91h65m-81 20h61m305 160h55m-39 17h45', '#f5d297', 6) + subject[kind] + grain('#f7d4aa');
}

function nursery(kind, beat = 0) {
  const backgrounds = [
    group(368, 242, rabbit, 'scale(1.32)') + group(450, 277, path('M-28-20H23L14 18H-18Z', '#548aa0', '#40788c', 3) + rect(-31, -23, 57, 13, '#6eabb5', 6) +
      (beat ? path('M-5-23Q-34-56-30-59Q-10-60-5-33Q7-63 29-62Q23-39-5-28Z', '#74a773') : circle(-9, -40, 5, '#b57d62')) +
      circle(3, 0, 5, '#ffe5a9') + (beat === 2 ? path('M-8-48Q-46-102-3-115Q-20-82 19-72Q10-56-8-48Z', '#ffeaa8', '#eabf75', 2) : '')),
    group(354, 241, circle(-31, -52, 18, '#e3a885') + circle(31, -52, 18, '#e3a885') + circle(0, 0, 45, '#e9bd98') + circle(0, -29, 42, '#f5d7af') + circle(-12, -32, 3, '#584653') + circle(12, -32, 3, '#584653') + line('M-5-18q5 5 10 0', '#77545c', 2), 'scale(1.25)') + group(434, 254, circle(0, 0, 17, '#f2bb69') + circle(3, -12, 11, '#f9d68b') + circle(6, -13, 2, '#544751')),
    group(359, 255, line('M29 21l-16-116', '#507b6a', 6) + path('M-83-63Q-56-124 24-111Q91-115 109-73Q58-51-83-63Z', '#90b968') +
    circle(-18, 0, 33, '#bc9283') + circle(-32, 5, 23, '#ecd0a9') + circle(-40, 0, 3, '#615263') + circle(64, 16, 26, '#86ae81') + circle(52, -2, 9, '#95bc85') + circle(71, -4, 9, '#95bc85')),
  ];
  return sky('#9dc8d3', '#ffe0b7') + circle(509, 103, 62, '#ffe3ad') +
    group(139, 88, cloud) + group(328, 74, cloud, 'scale(.64)') + ground('#99b590', '#b8c99a') +
    backgrounds[kind] + repeat(15, i => { const x = 74 + i * 91 % 507; const y = 290 + i * 19 % 65; return line(`M${x} ${y}v-11`, '#71917b', 2) + circle(x, y - 13, 3, i % 2 ? '#ffc1b1' : '#ffebae'); }) + grain('#f7e6cf');
}

const tracks = {
  cinematic: [rainyTrain(), coffee(), coupe()],
  'anime-drama': [anime(0), anime(1), anime(2)],
  faceless: [noir(0), noir(1), noir(2)],
  'shorts-script': [shorts(0), shorts(1), shorts(2)],
  'stick-figure': [marker(0), marker(1), marker(2)],
  'kids-animation': [nursery(0), nursery(1), nursery(2)],
};
const defaultScenes = {
  cinematic: rainyTrain,
  'anime-drama': beat => anime(0, beat),
  faceless: beat => noir(0, beat),
  'shorts-script': beat => shorts(0, beat),
  'stick-figure': beat => marker(0, beat),
  'kids-animation': beat => nursery(0, beat),
};
const svg = scene => `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">${scene}</svg>\n`;
for (const [track, scenes] of Object.entries(tracks)) {
  await Promise.all(scenes.map((scene, index) => writeFile(
    new URL(`${track}-${index + 1}.svg`, output),
    svg(scene),
  )));
  await Promise.all([1, 2].map(beat => writeFile(new URL(`${track}-1-${beat}.svg`, output), svg(defaultScenes[track](beat)))));
}

if (process.argv.includes('--cover')) {
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch({ executablePath: process.env.VPM_CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>VideoPromptMaker cover</title>
      <style>
        * { box-sizing: border-box; }
        body { margin: 0; color: #fff; background: #0c0c0c; font-family: system-ui, sans-serif; }
        main { height: 630px; position: relative; isolation: isolate; padding: 98px 76px; overflow: hidden; }
        main::before, main::after { content: ""; position: absolute; inset: 0; }
        main::before { z-index: -1; background: linear-gradient(90deg, #0c0c0c 25%, #0c0c0cdd 40%, #0c0c0c22 82%); }
        main::after { inset: 42px; border: 1px solid #ffffff55; pointer-events: none; }
        img { position: absolute; inset: 0 0 0 auto; width: 79%; height: 100%; object-fit: cover; z-index: -2; }
        p { margin: 0; font-size: 27px; }
        .name { font-family: ui-monospace, monospace; font-size: 20px; letter-spacing: .045em; }
        .name::before { content: ""; display: inline-block; margin-right: 14px; width: 10px; height: 10px; border-radius: 100%; background: #d9381e; vertical-align: 2px; }
        h1 { margin: 28px 0 27px; font-weight: 750; font-size: 87px; letter-spacing: -.06em; line-height: .98; }
        .domain { position: absolute; bottom: 81px; color: #d5d5db; font-size: 21px; }
      </style></head><body><main>
        <img src="data:image/svg+xml;base64,${Buffer.from(svg(tracks.cinematic[0])).toString('base64')}" width="640" height="360" alt="">
        <p class="name">VIDEOPROMPTMAKER</p><h1>One idea.<br>Shot by shot.</h1>
        <p>Build a storyboard and copy prompts for every shot.</p>
        <p class="domain">videopromptmaker.com</p>
      </main></body></html>`);
    await page.locator('img').evaluate(image => image.decode());
    await page.screenshot({ path: fileURLToPath(new URL('../public/og-cover.png', import.meta.url)) });
  } finally {
    await browser.close();
  }
}
