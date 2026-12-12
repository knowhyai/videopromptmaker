import { announce, copyText, downloadText } from './browser-ui';
import { tracks, type Model, type Track } from './catalog';
import { compileStoryboard, defaults, parseDirection, storyboardCall, storyboardMarkdown, type Shot, type StoryboardDocument } from './compiler';
import { platformLinks, resolvePlatformLink } from './platform-links';
import { directorPrompt, parseStoryboardMarkdown, storyboardImportLimit } from './storyboard-parser';
import { chineseRemixStarters, editSamples, importErrorLabel, remixChips, shotSummary, ui } from './studio-copy';
import { filmstripAnchor, heroArt, remixArt, sceneArt, shotPreview, starterIndex, starterLabel } from './filmstrip';
import { clarifyVideoBrief, compileSceneEdit, editFrameDescriptions, editMarkdown, editModes, remixMarkdown, remixStarters, remixViral, type EditMode, type Workflow } from './workflows';

const studio = document.querySelector<HTMLElement>('[data-studio]');

if (studio) {
  const zh = studio.dataset.locale === 'zh';
  const t = ui(zh);
  const starters = remixStarters.map((starter, index) => zh ? { ...starter, ...chineseRemixStarters[index] } : starter);
  const sampleEdit = (mode: EditMode) => zh ? editSamples[mode] : editModes[mode].sample;
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => studio.querySelector<T>(selector)!;
  const all = <T extends HTMLElement = HTMLButtonElement>(selector: string) => Array.from(studio.querySelectorAll<T>(selector));
  const form = find<HTMLFormElement>('#direction-form');
  const idea = find<HTMLTextAreaElement>('#idea');
  const style = find<HTMLSelectElement>('#style');
  const language = find<HTMLSelectElement>('#language');
  const ratio = find<HTMLSelectElement>('#ratio');
  const energy = find<HTMLSelectElement>('#energy');
  const shots = find('.shots');
  const template = find<HTMLTemplateElement>('#shot-template');
  const outline = find<HTMLTextAreaElement>('#remix-outline');
  const topic = find<HTMLTextAreaElement>('#remix-topic');
  const editMode = find<HTMLSelectElement>('#edit-mode');
  const editBrief = find<HTMLTextAreaElement>('#edit-brief');
  const guide = find<HTMLFormElement>('#direction-guide');
  const guideTrigger = find<HTMLButtonElement>('.guide-trigger');
  const guideWorkflow = find<HTMLSelectElement>('#guide-workflow');
  const guideVibe = find<HTMLSelectElement>('#guide-vibe');
  const guideModel = find<HTMLSelectElement>('#guide-model');
  const copyEdit = find<HTMLButtonElement>('[data-copy-edit]');
  const anchor = find('.anchor');
  const anchorChips = find('.anchor-chips');
  const anchorCopy = find<HTMLButtonElement>('[data-export="anchor"]');
  let track = studio.dataset.track as Track;
  let model = studio.dataset.model as Model;
  let workflow = studio.dataset.workflow as Workflow;
  let presetIndex = 0;
  let board: StoryboardDocument = compileStoryboard({ ...defaults(track, model), idea: idea.value, language: language.value });
  let imported = false;
  const launchLink = find<HTMLAnchorElement>('[data-platform-launch]');
  const launchDisclosure = find('[data-platform-disclosure]');
  const dialog = find<HTMLDialogElement>('.import-dialog');
  const importForm = find<HTMLFormElement>('#import-form');
  const importText = find<HTMLTextAreaElement>('#import-markdown');
  const importFile = find<HTMLInputElement>('#import-file');
  const importError = find('#import-error');
  const importOpen = find<HTMLButtonElement>('[data-import-open]');
  const mcpExport = find<HTMLButtonElement>('[data-export="mcp"]');
  let readVersion = 0;
  let remix: { mode: 'viral-remix'; board: StoryboardDocument; deconstruction: ReturnType<typeof remixViral>['deconstruction'] } | undefined;
  const note = find('[data-board-note]');
  function boardNote(message = '') {
    note.textContent = message;
    note.hidden = !message;
  }
  function setImported(value: boolean) {
    imported = value;
    find('.import-state').hidden = !value;
    for (const control of [form, guide, find('.studio-controls'), find('.track-strip')]) control.inert = value;
    mcpExport.hidden = value;
  }
  let edit: ReturnType<typeof compileSceneEdit> | undefined;
  let appliedRemixInput: Record<string, unknown> | undefined;
  let compiled = false;
  let previousEditMode: EditMode = 'prop-product-swap';

  function renderShot(shot: Shot) {
    const fragment = template.content.cloneNode(true) as DocumentFragment;
    const preview = shotPreview(shot, board, workflow === 'viral-remix' && !imported, imported);
    const viewfinder = fragment.querySelector<HTMLElement>('.viewfinder')!;
    viewfinder.dataset.diagram = shot.frame;
    viewfinder.dataset.ratio = board.direction.ratio;
    viewfinder.dataset.shotNumber = shot.id;
    viewfinder.querySelector<HTMLImageElement>('img')!.src = preview.art;
    fragment.querySelector('[data-caption]')!.textContent = preview.caption;
    fragment.querySelector('[data-lens]')!.textContent = preview.lens;
    for (const field of fragment.querySelectorAll<HTMLElement>('[data-field]')) {
      const key = field.dataset.field as keyof Shot;
      field.textContent = key === 'time' ? `${shot.time} · ${zh ? '镜头' : 'SHOT'} ${shot.id}` : String(shot[key]);
    }
    const button = fragment.querySelector<HTMLButtonElement>('[data-shot-copy]')!;
    button.dataset.shotCopy = shot.id;
    button.setAttribute('aria-label', zh ? `复制第 ${shot.id} 镜提示词` : `Copy prompt for shot ${shot.id}`);
    return fragment;
  }

  function renderBoard(chips: string[]) {
    anchorChips.replaceChildren(...chips.map(chip => {
      const item = document.createElement('li');
      item.textContent = chip;
      return item;
    }));
    const references = imported || (remix ? !remixArt(board) : starterIndex(board) < 0);
    find('.output-meta').textContent = shotSummary(zh, board.total, board.shots.length) + (references ? ` · ${zh ? '构图参考' : 'Composition reference'}` : '');
    const launch = resolvePlatformLink(platformLinks[board.direction.model], zh ? 'zh' : 'en');
    find('[data-wan-note]').hidden = board.direction.model !== 'wan';
    launchLink.href = launch.url;
    launchLink.rel = launch.rel;
    find('[data-platform-label]').textContent = launch.label;
    launchDisclosure.textContent = launch.disclosure;
    launchDisclosure.hidden = !launch.disclosure;
    shots.replaceChildren(...board.shots.map(renderShot));
  }

  function compile(feedback = false) {
    if (imported) return;
    boardNote();
    remix = undefined;
    energy.querySelector<HTMLOptionElement>('[value="viral"]')!.disabled = track === 'kids-animation';
    if (track === 'kids-animation' && energy.value === 'viral') energy.value = 'calm';
    try {
      if (workflow === 'scene-edit') {
        edit = compileSceneEdit({ editMode: editMode.value, model, idea: editBrief.value }, zh);
        for (const image of all<HTMLImageElement>('[data-edit-frame]')) {
          image.src = `/scenes/edit-${edit.editMode}-${image.dataset.editFrame}.svg`;
          image.alt = t(image.dataset.editFrame === 'before' ? editFrameDescriptions.before : editFrameDescriptions.after[edit.editMode]);
        }
        for (const field of all<HTMLElement>('[data-edit-value]')) {
          field.textContent = edit[field.dataset.editValue as 'directive' | 'preservationLock' | 'negativeGuard'];
        }
        find('.output-meta').textContent = '';
      } else if (workflow === 'viral-remix') {
        appliedRemixInput = { outline: outline.value, topic: topic.value, track, model, language: language.value, ratio: ratio.value, style: Number(style.value) };
        remix = remixViral(appliedRemixInput);
        board = remix.board;
        if (remix.deconstruction.pacing.includes('default pacing')) boardNote(zh ? '未识别连续三段时间，已应用默认节奏。' : 'Could not read three continuous beats. Default pacing applied.');
        updateHero();
        renderBoard(remixChips(remix.deconstruction, zh));
      } else {
        const values = Object.fromEntries(new FormData(form));
        board = compileStoryboard({ ...values, track, model, shots: Number(values.shots), style: Number(values.style) });
        renderBoard(filmstripAnchor(board, zh));
      }
      compiled = true;
      find('.form-error').textContent = '';
      find('.filmstrip').hidden = workflow === 'scene-edit';
      find('.edit-result').hidden = workflow !== 'scene-edit';
      find('.output-actions').hidden = workflow === 'scene-edit';
      copyEdit.hidden = workflow !== 'scene-edit';
      find('.platform-launch').hidden = workflow === 'scene-edit';
      if (feedback) {
        announce(workflow === 'scene-edit' ? t('Edit prompts ready.') : zh ? `已生成 ${board.shots.length} 个镜头。` : `${board.shots.length} shots ready.`);
        if (window.matchMedia('(max-width: 760px)').matches) {
          const heading = find('#output-title');
          heading.focus({ preventScroll: true });
          heading.scrollIntoView({ block: 'start' });
        }
      }
    } catch (error) {
      compiled = false;
      find('.filmstrip').hidden = true;
      find('.edit-result').hidden = true;
      find('.output-actions').hidden = true;
      copyEdit.hidden = true;
      find('.platform-launch').hidden = true;
      find('.output-meta').textContent = '';
      find('.form-error').textContent = t(error instanceof Error ? error.message : 'Compilation failed.');
    }
  }

  function updatePresets() {
    all('[data-starter]').forEach((button, index) => {
      button.querySelector('[data-starter-label]')!.textContent = starterLabel(track, index, zh);
      button.querySelector<HTMLImageElement>('img')!.src = sceneArt(track, index);
      button.setAttribute('aria-pressed', String(index === presetIndex));
    });
  }

  function applyStarter() {
    const { idea: premise } = tracks[track].starters[presetIndex];
    idea.value = language.value === 'zh' || (zh && language.value === 'both') ? premise.zh : premise.en;
    updatePresets();
  }

  function updateTrack(nextTrack: Track) {
    if (track === nextTrack) return;
    track = nextTrack;
    all('[data-track-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.trackId === track)));
    const next = defaults(track, model);
    if (workflow !== 'viral-remix') ratio.value = next.ratio;
    energy.value = next.energy;
    style.replaceChildren(...tracks[track].styles.map((item, index) => new Option(item[zh ? 'zh' : 'en'], String(index))));
    if (presetIndex !== -1) { presetIndex = 0; applyStarter(); } else updatePresets();
    updateHero();
  }

  function updateModel(nextModel: Model) {
    model = nextModel;
    all('[data-model-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.modelId === model)));
  }

  function updateEditMode() {
    if (!editBrief.value.trim() || editBrief.value === sampleEdit(previousEditMode)) {
      editBrief.value = sampleEdit(editMode.value as EditMode);
    }
    previousEditMode = editMode.value as EditMode;
    updateHero();
  }

  function updateHero() {
    const art = document.querySelector<HTMLImageElement>('[data-hero-art]');
    if (!art) return;
    const starter = starters.find(item => item.topic === topic.value && item.track === track);
    art.src = workflow === 'scene-edit' ? `/scenes/edit-${editMode.value}-after.svg`
      : workflow === 'viral-remix' && starter ? `${starter.art}-2.svg` : heroArt(track);
  }

  function setWorkflow(next: Workflow) {
    workflow = next;
    all('[data-workflow-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.workflowId === workflow)));
    all<HTMLElement>('[data-controls]').forEach(group => { group.hidden = group.dataset.controls !== workflow; });
    find('.track-strip').hidden = workflow === 'scene-edit';
    importOpen.hidden = workflow === 'scene-edit';
    find('.shot-settings').hidden = workflow === 'scene-edit';
    all<HTMLElement>('[data-create-only]').forEach(group => { group.hidden = workflow !== 'create'; });
    const remixed = workflow === 'viral-remix';
    find('#output-title').textContent = t(workflow === 'scene-edit' ? 'Edit preview' : remixed ? 'Remixed storyboard' : 'Storyboard');
    find('[data-compile-label]').textContent = t(workflow === 'scene-edit' ? 'Compile edit' : remixed ? 'Compile remix' : 'Compile storyboard');
    anchor.setAttribute('aria-label', t(remixed ? 'Structural deconstruction' : 'Visual anchor'));
    anchorChips.setAttribute('aria-label', t(remixed ? 'Hook, pacing and camera cadence' : 'Anchor highlights'));
    anchorCopy.setAttribute('aria-label', t(remixed ? 'Copy structure' : 'Copy anchor'));
    anchorCopy.querySelector('span')!.textContent = t(remixed ? 'Copy structure' : 'Copy anchor');
    updateHero();
  }

  function showGuide(open: boolean) {
    guide.hidden = !open;
    guideTrigger.setAttribute('aria-expanded', String(open));
    if (open) {
      const brief = Array.from(workflow === 'scene-edit' ? editBrief.value : workflow === 'viral-remix' ? topic.value : idea.value).slice(0, 600).join('');
      const { direction } = clarifyVideoBrief({ workflow, model, idea: brief });
      guideWorkflow.value = direction.workflow;
      guideVibe.value = direction.vibe;
      guideModel.value = direction.model;
      guideWorkflow.focus();
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    compile(true);
  });
  form.addEventListener('input', event => {
    if (!(event.target instanceof HTMLTextAreaElement)) return;
    compiled = false;
    find('.output-actions').hidden = true;
    find('.platform-launch').hidden = true;
    find('.filmstrip').hidden = true;
    find('.edit-result').hidden = true;
    find('.output-meta').textContent = '';
    find('.form-error').textContent = '';
    copyEdit.hidden = true;
    boardNote(zh ? '内容已更改，请重新生成后再复制或导出。' : 'Changes pending. Compile again to copy or export.');
  });
  idea.addEventListener('input', () => { presetIndex = -1; updatePresets(); });
  for (const input of [outline, topic]) input.addEventListener('input', () => {
    all('[data-remix-starter]').forEach(button => button.setAttribute('aria-pressed', 'false'));
  });
  form.addEventListener('change', event => {
    if (!(event.target instanceof HTMLSelectElement)) return;
    if (event.target === language && presetIndex !== -1) applyStarter();
    if (event.target === editMode) updateEditMode();
    compile();
  });
  all('[data-track-id]').forEach(button => button.addEventListener('click', () => {
    updateTrack(button.dataset.trackId as Track);
    compile();
  }));
  all('[data-workflow-id]').forEach(button => button.addEventListener('click', () => {
    setWorkflow(button.dataset.workflowId as Workflow);
    compile();
  }));
  all('[data-model-id]').forEach(button => button.addEventListener('click', () => {
    updateModel(button.dataset.modelId as Model);
    compile();
  }));
  all('[data-starter]').forEach(button => button.addEventListener('click', () => {
    presetIndex = Number(button.dataset.starter);
    applyStarter();
    compile();
  }));
  all('[data-remix-starter]').forEach(button => button.addEventListener('click', () => {
    const starter = starters[Number(button.dataset.remixStarter)];
    outline.value = starter.outline;
    topic.value = starter.topic;
    all('[data-remix-starter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    updateTrack(starter.track);
    compile();
  }));
  guideTrigger.addEventListener('click', () => showGuide(guide.hidden));
  guide.addEventListener('submit', event => {
    event.preventDefault();
    const nextWorkflow = guideWorkflow.value as Workflow;
    const brief = nextWorkflow === 'scene-edit' && editBrief.value !== sampleEdit(previousEditMode) ? editBrief.value
      : nextWorkflow === 'create' && presetIndex === -1 ? idea.value : '';
    const preserveTrack = studio?.dataset.track !== 'cinematic' || (workflow === 'create' && track !== 'cinematic');
    const { direction } = clarifyVideoBrief({
      idea: Array.from(brief).slice(0, 600).join(''), track: preserveTrack ? track : undefined,
      workflow: nextWorkflow, vibe: guideVibe.value, model: guideModel.value,
    });
    setWorkflow(direction.workflow);
    updateTrack(direction.track);
    updateModel(direction.model);
    energy.value = direction.energy;
    if (direction.workflow === 'scene-edit') {
      editMode.value = direction.editMode;
      updateEditMode();
    }
    showGuide(false);
    guideTrigger.focus();
    compile(true);
  });
  guide.addEventListener('keydown', event => {
    if (event.key === 'Escape') { showGuide(false); guideTrigger.focus(); }
  });

  shots.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-shot-copy]');
    const shot = board.shots.find(item => item.id === button?.dataset.shotCopy);
    if (compiled && shot) void copyText(shot.video, zh ? `已复制第 ${shot.id} 镜提示词。` : `Shot ${shot.id} prompt copied.`);
  });
  copyEdit.addEventListener('click', () => {
    if (compiled && edit) void copyText(editMarkdown(edit), t('Edit prompts copied.'));
  });
  all('[data-export]').forEach(button => button.addEventListener('click', () => {
    if (!compiled) return;
    const activeRemix = remix;
    const markdown = () => activeRemix ? remixMarkdown(activeRemix, zh) : storyboardMarkdown(board);
    const basename = activeRemix ? 'REMIX' : 'STORYBOARD';
    switch (button.dataset.export) {
      case 'anchor':
        void copyText(activeRemix ? (zh ? remixChips(activeRemix.deconstruction, true) : Object.values(activeRemix.deconstruction)).join('\n') : board.anchor, t(activeRemix ? 'Remix structure copied.' : 'Visual anchor copied.'));
        break;
      case 'all': void copyText(markdown(), t('All prompts copied.')); break;
      case 'director': {
        void copyText(directorPrompt(board.direction, board.direction.idea || board.anchor, board.shots, board.workflow), t('Director prompt copied.'));
        break;
      }
      case 'mcp': {
        if (imported) break;
        const call = activeRemix ? { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'deconstruct_and_remix_viral', arguments: appliedRemixInput } } : storyboardCall(parseDirection(board.direction));
        void copyText(JSON.stringify(call, null, 2), t('MCP call copied.'));
        break;
      }
      case 'md': downloadText(`${basename}.md`, markdown(), 'text/markdown;charset=utf-8'); break;
      case 'json': downloadText(`${basename}.json`, JSON.stringify(activeRemix ?? board, null, 2), 'application/json'); break;
    }
  }));

  launchLink.addEventListener('click', event => {
    if (!compiled) return event.preventDefault();
    void copyText(board.shots[0].video, t('First shot prompt copied.'));
  });

  find('[data-return-draft]').addEventListener('click', () => {
    setImported(false);
    setWorkflow(workflow);
    compile(true);
  });
  importOpen.addEventListener('click', () => dialog.showModal());
  find('[data-import-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    readVersion++;
    importFile.value = '';
  });
  importText.addEventListener('input', () => {
    readVersion++;
    importError.textContent = '';
  });
  async function readImport(file: File) {
    const version = ++readVersion;
    importError.textContent = '';
    if (!/\.(?:md|markdown)$/iu.test(file.name) || file.size > storyboardImportLimit) {
      importError.textContent = t('Choose a .md file under 200 KB.');
      return;
    }
    try {
      const markdown = await file.text();
      if (version === readVersion) {
        importText.value = markdown;
        importText.focus();
      }
    } catch {
      if (version === readVersion) importError.textContent = t('Could not read the Markdown file.');
    }
  }
  importFile.addEventListener('change', () => {
    const file = importFile.files?.[0];
    if (file) void readImport(file);
  });
  dialog.addEventListener('dragover', event => {
    if (event.dataTransfer?.types.includes('Files')) event.preventDefault();
  });
  dialog.addEventListener('drop', event => {
    const file = event.dataTransfer?.files[0];
    if (file) { event.preventDefault(); void readImport(file); }
  });
  importForm.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const { warnings, inferredFields, deconstruction, ...parsed } = parseStoryboardMarkdown(importText.value, { track, model, ratio: ratio.value as typeof board.direction.ratio }, zh);
      board = parsed;
      remix = deconstruction ? { mode: 'viral-remix', board, deconstruction } : undefined;
      setImported(true);
      compiled = true;
      find('.output-actions').hidden = false;
      if (inferredFields.length) warnings.push((zh ? '推断字段为 ' : 'Inferred fields: ') + inferredFields.join(', '));
      boardNote(warnings.join(' '));
      find('.export').removeAttribute('open');
      find('.form-error').textContent = '';
      find('.filmstrip').hidden = false;
      find('.platform-launch').hidden = false;
      find('#output-title').textContent = t('Storyboard');
      anchor.setAttribute('aria-label', t('Visual anchor'));
      anchorChips.setAttribute('aria-label', t('Anchor highlights'));
      anchorCopy.setAttribute('aria-label', t('Copy anchor'));
      anchorCopy.querySelector('span')!.textContent = t('Copy anchor');
      if (remix) {
        find('#output-title').textContent = t('Remixed storyboard');
        anchor.setAttribute('aria-label', t('Structural deconstruction'));
        anchorChips.setAttribute('aria-label', t('Hook, pacing and camera cadence'));
        anchorCopy.setAttribute('aria-label', t('Copy structure'));
        anchorCopy.querySelector('span')!.textContent = t('Copy structure');
      }
      renderBoard(remix ? remixChips(remix.deconstruction, zh) : [parsed.anchor.split(/\n| · /u).find(line => line.trim() && !/^(EN|中文)$/u.test(line.trim()))?.slice(0, 90) ?? t('Visual anchor'), parsed.direction.ratio]);
      importError.textContent = '';
      dialog.close();
      find('#output-title').focus();
      announce(zh ? `已导入 ${parsed.shots.length} 个镜头。` : `Imported ${parsed.shots.length} shots.`);
    } catch (error) {
      importError.textContent = error instanceof Error ? importErrorLabel(error.message, zh) : t('Compilation failed.');
    }
  });

  // The static document already shows the selected workflow and its sample.
  if (workflow === 'create') compiled = true;
  else {
    setWorkflow(workflow);
    compile();
  }
}
