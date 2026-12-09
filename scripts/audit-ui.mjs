import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const endpoint = process.env.VPM_DESIGN_AUDIT_URL;
if (!endpoint) throw new Error('Set VPM_DESIGN_AUDIT_URL to the design audit MCP endpoint.');
const limit = 25000;
const report = { html: {}, css: {}, contrast: {} };

async function invoke(name, args) {
  const reply = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
    signal: AbortSignal.timeout(30000),
  });
  if (!reply.ok) throw new Error(`Design audit received HTTP ${reply.status}`);
  const rpc = await reply.json();
  if (rpc.error || rpc.result?.isError) throw new Error(JSON.stringify(rpc.error ?? rpc.result));
  return JSON.parse(rpc.result.content[0].text);
}

async function audit(code, framework, name, destination, locale = 'en') {
  const result = await invoke('audit_ui_code', { code, framework, strict: true, locale });
  const findings = result.findings ?? result.issues;
  if (!Array.isArray(findings)) throw new Error(`No issue list was returned for ${name}.`);
  destination[name] = { ...result, locale, findings };
  console.log(`${name}: ${result.score}/100, ${findings.length} findings`);
  for (const finding of findings) console.log(JSON.stringify(finding));
}

function htmlParts(html) {
  if ([...html].length <= limit) return [html];
  // Split the actual production HTML at the shot list, preserving every
  // original element and restoring its ancestor elements for the second call.
  const main = '<main id="main">';
  const cut = html.indexOf('<div class="shots">');
  const mainEnd = html.indexOf(main) + main.length;
  const ancestors = [
    /<section class="shell studio"[^>]*>/, /<div class="workbench">/,
    /<section class="output panel"[^>]*>/, /<div class="filmstrip">/,
  ].map(pattern => pattern.exec(html)?.[0]);
  if (cut < mainEnd || mainEnd < main.length || ancestors.some(tag => !tag)) throw new Error('A large page has no identifiable shot boundary.');
  const context = html.match(/<h1[^>]*>[\s\S]*?<\/h1>/)?.[0] ?? '';
  const outputHeading = html.match(/<h2\b[^>]*\bid="output-title"[^>]*>[\s\S]*?<\/h2>/)?.[0] ?? '';
  return [
    html.slice(0, cut) + '</div></section></div></section></main></body></html>',
    html.slice(0, mainEnd) + context + ancestors.slice(0, 3).join('') + outputHeading + ancestors[3] + html.slice(cut),
  ];
}

async function htmlFiles(directory = '') {
  const entries = await readdir(join('dist', directory), { withFileTypes: true });
  const children = await Promise.all(entries.map(entry => {
    const name = join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(name) : entry.name === 'index.html' ? [name] : [];
  }));
  return children.flat();
}
for (const name of (await htmlFiles()).sort()) {
  const html = await readFile(join('dist', name), 'utf8');
  for (const [index, part] of htmlParts(html).entries()) {
    if ([...part].length > limit) throw new Error(`${name} part ${index + 1} exceeds the audit size limit`);
    await audit(part, 'html', `${name} [${index + 1}]`, report.html, name.startsWith('zh/') ? 'cjk' : 'en');
  }
}
const source = await readFile('src/styles/site.css', 'utf8');
await audit(source, 'css', 'src/styles/site.css', report.css);
for (const name of (await readdir('dist/_astro')).filter(name => name.endsWith('.css'))) {
  await audit(await readFile(join('dist/_astro', name), 'utf8'), 'css', name, report.css);
}
const token = name => source.match(new RegExp(`--${name}:\\s*(#[\\dA-Fa-f]+)`))?.[1];
for (const [foreground, background] of [
  ['text-primary', 'bg-canvas'], ['text-body', 'bg-surface'], ['text-muted', 'bg-surface'],
  ['text-muted', 'bg-raised'], ['ink', 'paper'], ['ink-muted', 'paper'],
  ['text-primary', 'signal-fill'], ['text-primary', 'signal-hover'],
]) {
  const result = await invoke('check_color_contrast', { foreground: token(foreground), background: token(background), largeText: false });
  const label = `${foreground} / ${background}`;
  report.contrast[label] = result;
  console.log(`${label}: ${result.ratio?.toFixed(2)}:1, AA ${result.passes?.aaNormal ? 'pass' : 'fail'}, AAA ${result.passes?.aaaNormal ? 'pass' : 'fail'}`);
}
if (process.env.VPM_AUDIT_REPORT) await writeFile(process.env.VPM_AUDIT_REPORT, JSON.stringify(report, null, 2) + '\n');
const audits = [...Object.values(report.html), ...Object.values(report.css)];
if (!audits.every(entry => entry.score === 100 && entry.findings?.length === 0) || !Object.values(report.contrast).every(entry => entry.passes?.aaNormal && entry.passes?.aaaNormal)) process.exitCode = 1;
