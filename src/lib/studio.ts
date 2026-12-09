import { announce, copyText, downloadText } from './browser-ui';
import { tracks, type Model, type Track } from './catalog';
import { compileStoryboard, defaults, storyboardCall, storyboardMarkdown, type Shot } from './compiler';
import { filmstripAnchor, heroArt, remixArt, sceneArt, shotPreview, starterLabel } from './filmstrip';
import { clarifyVideoBrief, compileSceneEdit, editFrameDescriptions, editMarkdown, editModes, remixMarkdown, remixStarters, remixViral, type EditMode, type Workflow } from './workflows';

const studio = document.querySelector<HTMLElement>('[data-studio]');

if (studio) {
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
  let board = compileStoryboard({ ...defaults(track, model) });
  let remix: ReturnType<typeof remixViral> | undefined;
  let edit: ReturnType<typeof compileSceneEdit> | undefined;
  let appliedRemixInput: Record<string, unknown> | undefined;
  let compiled = false;
  let previousEditMode: EditMode = 'prop-product-swap';

  function renderShot(shot: Shot) {
    const fragment = template.content.cloneNode(true) as DocumentFragment;
    const preview = shotPreview(shot, board, workflow === 'viral-remix');
    const viewfinder = fragment.querySelector<HTMLElement>('.viewfinder')!;
    viewfinder.dataset.diagram = shot.frame;
    viewfinder.dataset.ratio = board.direction.ratio;
    viewfinder.dataset.shotNumber = shot.id;
    viewfinder.querySelector<HTMLImageElement>('img')!.src = preview.art;
    fragment.querySelector('[data-caption]')!.textContent = preview.caption;
    fragment.querySelector('[data-lens]')!.textContent = preview.lens;
    for (const field of fragment.querySelectorAll<HTMLElement>('[data-field]')) {
      const key = field.dataset.field as keyof Shot;
      field.textContent = key === 'time' ? `${shot.time} · SHOT ${shot.id}` : String(shot[key]);
    }
    const button = fragment.querySelector<HTMLButtonElement>('[data-shot-copy]')!;
    button.dataset.shotCopy = shot.id;
    button.setAttribute('aria-label', `Copy prompt for shot ${shot.id}`);
    return fragment;
  }

  function renderBoard(chips: string[]) {
    anchorChips.replaceChildren(...chips.map(chip => {
      const item = document.createElement('li');
      item.textContent = chip;
      return item;
    }));
    find('.output-meta').textContent = `${board.total}s · ${board.shots.length} shots${workflow === 'viral-remix' && !remixArt(board) ? ' · Framing refs' : ''}`;
    shots.replaceChildren(...board.shots.map(renderShot));
  }

  function compile(feedback = false) {
    try {
      if (workflow === 'scene-edit') {
        edit = compileSceneEdit({ editMode: editMode.value, model, idea: editBrief.value });
        for (const image of all<HTMLImageElement>('[data-edit-frame]')) {
          image.src = `/scenes/edit-${edit.editMode}-${image.dataset.editFrame}.svg`;
          image.alt = image.dataset.editFrame === 'before' ? editFrameDescriptions.before : editFrameDescriptions.after[edit.editMode];
        }
        for (const field of all<HTMLElement>('[data-edit-value]')) {
          field.textContent = edit[field.dataset.editValue as 'directive' | 'preservationLock' | 'negativeGuard'];
        }
        find('.output-meta').textContent = '';
      } else if (workflow === 'viral-remix') {
        appliedRemixInput = { outline: outline.value, topic: topic.value, track, model };
        remix = remixViral(appliedRemixInput);
        board = remix.board;
        updateHero();
        renderBoard([`0–3s · ${remix.deconstruction.hook}`, remix.deconstruction.pacing, remix.deconstruction.cadence]);
      } else {
        const values = Object.fromEntries(new FormData(form));
        board = compileStoryboard({ ...values, track, model, shots: Number(values.shots), style: Number(values.style) });
        renderBoard(filmstripAnchor(board));
      }
      compiled = true;
      find('.form-error').textContent = '';
      find('.filmstrip').hidden = workflow === 'scene-edit';
      find('.edit-result').hidden = workflow !== 'scene-edit';
      find('.export').hidden = workflow === 'scene-edit';
      copyEdit.hidden = workflow !== 'scene-edit';
      if (feedback) {
        announce(workflow === 'scene-edit' ? 'Edit prompts ready.' : `${board.shots.length} shots ready.`);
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
      find('.export').hidden = true;
      copyEdit.hidden = true;
      find('.output-meta').textContent = '';
      find('.form-error').textContent = error instanceof Error ? error.message : 'Compilation failed.';
    }
  }

  function updatePresets() {
    all('[data-starter]').forEach((button, index) => {
      button.querySelector('[data-starter-label]')!.textContent = starterLabel(track, index);
      button.querySelector<HTMLImageElement>('img')!.src = sceneArt(track, index);
      button.setAttribute('aria-pressed', String(index === presetIndex));
    });
  }

  function applyStarter() {
    const { idea: premise } = tracks[track].starters[presetIndex];
    idea.value = language.value === 'zh' ? premise.zh : premise.en;
    updatePresets();
  }

  function updateTrack(nextTrack: Track) {
    if (track === nextTrack) return;
    track = nextTrack;
    all('[data-track-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.trackId === track)));
    const next = defaults(track, model);
    ratio.value = next.ratio;
    energy.value = next.energy;
    style.replaceChildren(...tracks[track].styles.map((item, index) => new Option(item.en, String(index))));
    if (presetIndex !== -1) { presetIndex = 0; applyStarter(); } else updatePresets();
    updateHero();
  }

  function updateModel(nextModel: Model) {
    model = nextModel;
    all('[data-model-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.modelId === model)));
  }

  function updateEditMode() {
    if (!editBrief.value.trim() || editBrief.value === editModes[previousEditMode].sample) {
      editBrief.value = editModes[editMode.value as EditMode].sample;
    }
    previousEditMode = editMode.value as EditMode;
    updateHero();
  }

  function updateHero() {
    const art = document.querySelector<HTMLImageElement>('[data-hero-art]');
    if (!art) return;
    const starter = remixStarters.find(item => item.topic === topic.value && item.track === track);
    art.src = workflow === 'scene-edit' ? `/scenes/edit-${editMode.value}-after.svg`
      : workflow === 'viral-remix' && starter ? `${starter.art}-2.svg` : heroArt(track);
  }

  function setWorkflow(next: Workflow) {
    workflow = next;
    all('[data-workflow-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.workflowId === workflow)));
    all<HTMLElement>('[data-controls]').forEach(group => { group.hidden = group.dataset.controls !== workflow; });
    find('.track-strip').hidden = workflow === 'scene-edit';
    find('.shot-settings').hidden = workflow !== 'create';
    const remixed = workflow === 'viral-remix';
    find('#output-title').textContent = workflow === 'scene-edit' ? 'Edit preview' : remixed ? 'Remixed storyboard' : 'Storyboard';
    find('[data-compile-label]').textContent = workflow === 'scene-edit' ? 'Compile edit' : remixed ? 'Compile remix' : 'Compile storyboard';
    anchor.setAttribute('aria-label', remixed ? 'Structural deconstruction' : 'Visual anchor');
    anchorChips.setAttribute('aria-label', remixed ? 'Hook, pacing and camera cadence' : 'Anchor highlights');
    anchorCopy.setAttribute('aria-label', remixed ? 'Copy structure' : 'Copy anchor');
    anchorCopy.querySelector('span')!.textContent = remixed ? 'Copy structure' : 'Copy anchor';
    updateHero();
  }

  function showGuide(open: boolean) {
    guide.hidden = !open;
    guideTrigger.setAttribute('aria-expanded', String(open));
    if (open) {
      const brief = (workflow === 'scene-edit' ? editBrief.value : workflow === 'viral-remix' ? topic.value : idea.value).slice(0, 600);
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
    const starter = remixStarters[Number(button.dataset.remixStarter)];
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
    const brief = nextWorkflow === 'scene-edit' && editBrief.value !== editModes[previousEditMode].sample ? editBrief.value
      : nextWorkflow === 'create' && presetIndex === -1 ? idea.value : '';
    const { direction } = clarifyVideoBrief({ idea: brief.slice(0, 600), workflow: nextWorkflow, vibe: guideVibe.value, model: guideModel.value });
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
    if (compiled && shot) void copyText(shot.video, `Shot ${shot.id} prompt copied.`);
  });
  copyEdit.addEventListener('click', () => {
    if (compiled && edit) void copyText(editMarkdown(edit), 'Edit prompts copied.');
  });
  all('[data-export]').forEach(button => button.addEventListener('click', () => {
    if (!compiled) return;
    const activeRemix = workflow === 'viral-remix' ? remix : undefined;
    const markdown = () => activeRemix ? remixMarkdown(activeRemix) : storyboardMarkdown(board);
    const basename = activeRemix ? 'REMIX' : 'STORYBOARD';
    switch (button.dataset.export) {
      case 'anchor':
        void copyText(activeRemix ? Object.values(activeRemix.deconstruction).join('\n') : board.anchor, activeRemix ? 'Remix structure copied.' : 'Visual anchor copied.');
        break;
      case 'all': void copyText(markdown(), 'All prompts copied.'); break;
      case 'mcp': {
        const call = activeRemix ? { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'deconstruct_and_remix_viral', arguments: appliedRemixInput } } : storyboardCall(board.direction);
        void copyText(JSON.stringify(call, null, 2), 'MCP call copied.');
        break;
      }
      case 'md': downloadText(`${basename}.md`, markdown(), 'text/markdown;charset=utf-8'); break;
      case 'json': downloadText(`${basename}.json`, JSON.stringify(activeRemix ?? board, null, 2), 'application/json'); break;
    }
  }));

  // The static document already shows the selected workflow and its sample.
  if (workflow === 'create') compiled = true;
  else {
    setWorkflow(workflow);
    compile();
  }
}
