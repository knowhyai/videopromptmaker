import { tracks, type Track } from './catalog';
import type { Shot, Storyboard } from './compiler';
import { remixStarters } from './workflows';

const sceneLabels = {
  cinematic: [['Last train', 'Rust-red coat'], ['Midnight coffee', 'Ivory cup'], ['Desert arrival', 'Sand coupe']],
  'anime-drama': [['Future letter', 'Blue jacket'], ['Lantern duel', 'Slate scarf'], ['Rooftop promise', 'Blue thermos']],
  faceless: [['Forgotten key', 'Brass key'], ['Slow morning', 'Brass tray'], ['Ice test', 'Ice cubes']],
  'shorts-script': [['Desk light', 'Red mug'], ['Paper loop', 'Paper stand'], ['Cable rescue', 'White cable']],
  'stick-figure': [['Stubborn door', 'Round head'], ['Paper airplane', 'Paper plane'], ['Missing line', 'Chalk bridge']],
  'kids-animation': [['Moon seed', 'Peach rabbit'], ['Counting clouds', 'Cream bear'], ['Leaf umbrella', 'Felt hedgehog']],
  'pov-first-person': [['Wake up in 1348', 'Flax cuffs'], ['Orbital repair', 'Silver tether'], ['Rooftop cat', 'White paw']],
  'talking-pets': [['Snack audit', 'Tabby & corgi'], ['Window meeting', 'White toe'], ['Laundry coach', 'Plum bow']],
  'mystery-horror': [['Room 13 rings', 'Red bell cord'], ['Missing minute', 'Brass clocks'], ['Lantern rule', 'Amber lantern']],
  'product-ad': [['Cobalt bottle', 'Cobalt finish'], ['Pocket speaker', 'Amber dial'], ['Trail shoe', 'Orange laces']],
} as const;
const lighting = {
  cinematic: '45° side key', 'anime-drama': 'Rim light', faceless: 'Raking light',
  'shorts-script': 'Even key', 'stick-figure': 'Flat light', 'kids-animation': 'Pastel fill',
  'pov-first-person': 'Eye-level light', 'talking-pets': 'Soft key', 'mystery-horror': 'Cool rim', 'product-ad': 'Macro key',
};

const legacyScenes = new Set<Track>(['cinematic', 'anime-drama', 'faceless', 'shorts-script', 'stick-figure', 'kids-animation']);

export function sceneArt(track: Track, scene = 0, beat = 0) {
  const suffix = (scene === 0 || !legacyScenes.has(track)) && beat ? `-${beat}` : '';
  return `/scenes/${track}-${scene + 1}${suffix}.svg`;
}

export function heroArt(track: Track) {
  return legacyScenes.has(track) ? sceneArt(track) : `/scenes/${track}-hero.svg`;
}

export function starterLabel(track: Track, index: number) {
  return sceneLabels[track][index][0];
}

function starterIndex({ direction }: Storyboard) {
  return tracks[direction.track].starters.findIndex(({ idea }) => idea.en === direction.idea || idea.zh === direction.idea);
}

export function filmstripAnchor(board: Storyboard) {
  const { direction } = board;
  const { track, style, ratio, language } = direction;
  const selected = tracks[track];
  const starter = starterIndex(board);
  return [
    starter < 0 ? 'Subject lock' : sceneLabels[track][starter][1],
    selected.styles[style][language === 'zh' ? 'zh' : 'en'],
    lighting[track],
    ratio,
  ];
}

const cameraLabels: Record<string, string> = {
  'measured dolly in': 'Dolly in',
  'controlled lateral dolly': 'Lateral dolly',
  'slow reveal pullback': 'Pullback',
  'locked frame': 'Locked',
  'slow lateral pan': 'Slow pan',
  'gentle pullback': 'Pullback',
  'short push-in': 'Push in',
  'lateral tracking move': 'Tracking',
  'settled pullback': 'Pullback',
  'quick push-in and settle': 'Quick push',
  'brief tracking move': 'Tracking',
  'locked payoff hold': 'Locked',
};

const words = new Intl.Segmenter(undefined, { granularity: 'word' });
const defaultCaptions: Partial<Record<Track, readonly string[]>> = {
  cinematic: ['Amber train lights ripple in a puddle.', 'The traveler reaches the platform as the train brakes.', 'Warm light crosses the red coat as the doors close.'],
  'anime-drama': ['The courier recognizes her own handwriting.', 'She breaks the seal and reads her future self’s words.', 'She grips the letter and looks back.'],
  faceless: ['A brass key falls from a secondhand book.', 'A pale mark shows where the key rested.', 'The key opens a box beside the book.'],
  'shorts-script': ['Glare hides part of the mug.', 'A hand pivots the desk lamp.', 'The mug is clear in the original frame.'],
  'stick-figure': ['The stick figure pulls with both arms.', 'One tentative push.', 'The door swings open.'],
  'kids-animation': ['The rabbit holds a seed above the pot.', 'Two leaves unfold.', 'A tiny paper moon opens above the leaves.'],
};

function shortBeat(text: string) {
  let count = 0;
  for (const part of words.segment(text)) {
    if (part.isWordLike && ++count === 13) return text.slice(0, part.index).trimEnd().replace(/[,:;，：；]$/u, '') + '…';
  }
  return text;
}

export function remixArt(board: Storyboard) {
  return remixStarters.find(starter => starter.track === board.direction.track && starter.topic === board.direction.idea)?.art;
}

export function shotPreview(shot: Shot, board: Storyboard, remixed = false) {
  const { direction } = board;
  const { track, idea, language } = direction;
  const starter = remixed ? -1 : starterIndex(board);
  const locale = language === 'zh' ? 'zh' : 'en';
  const scenes = tracks[track].starters[starter]?.scenes;
  const indexedBeat = scenes?.findIndex(scene => shot.action.includes(scene[locale])) ?? -1;
  const beat = indexedBeat < 0 ? Math.round(2 * (Number(shot.id) - 1) / (board.shots.length - 1)) : indexedBeat;
  const caption = (starter === 0 && locale === 'en' ? defaultCaptions[track]?.[beat] : undefined) ??
    scenes?.[beat]?.[locale] ?? shot.action.match(/“([^”]+)”/u)?.[1] ?? idea;
  const [, lens, motion] = shot.framing.split(' · ');
  return {
    art: (remixed && remixArt(board) ? `${remixArt(board)}-${beat}.svg` : sceneArt(track, Math.max(starter, 0), beat)),
    caption: shortBeat(caption),
    lens: `${lens} · ${cameraLabels[motion] ?? motion}`,
  };
}
