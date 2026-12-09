import type { Editorial } from './editorial';

export const newTrackEditorial = {
  'pov-first-person': {
    title: 'POV First-Person Video Studio',
    description: 'Build an immersive first-person video with an eye-level camera, consistent hands or paws, and a three-shot reveal.',
    sections: [
      ['Direct through the subject’s eyes', 'Choose a starter or describe what the viewpoint character notices, touches, and discovers. Repeat cuffs, gloves or paws across every shot so a change in framing preserves the point of view.'],
    ],
    faq: [['What makes a shot first-person?', 'Frame at the viewpoint subject’s eye height and motivate every camera move with their attention or physical movement.']],
  },
  'talking-pets': {
    title: 'Talking Pets Video Studio',
    description: 'Plan an original talking-pet skit with consistent fur markings, short dialogue beats, and a held reaction.',
    sections: [
      ['Give each pet a repeatable look', 'Choose a breed, marking, collar and voice for each character. Give the lead one short setup line, the second pet a reply, and the final reaction enough time to read.'],
    ],
    faq: [['How do I keep the pets consistent between shots?', 'Reuse their visual reference and fur, ear and collar anchors. Assign every line to one speaking pet and keep the listener’s mouth closed.']],
  },
  'mystery-horror': {
    title: 'Mystery & Horror Video Studio',
    description: 'Write suspense storyboards with clear clues, moody rim light, and a controlled final reveal.',
    sections: [
      ['Repeat the clue before revealing the consequence', 'Open on an anomaly viewers can see or hear. Bring the same clue back under a changed condition, then resolve it with a shot that preserves the room’s geography and key-light direction.'],
    ],
    faq: [['How can I build tension in three shots?', 'Introduce one anomaly, repeat it with one meaningful change, then reveal its consequence in the space the viewer already knows.']],
  },
  'product-ad': {
    title: 'Product Ad Video Studio',
    description: 'Plan a three-shot product commercial with tactile macro lighting, a verified feature, and a clean hero reveal.',
    sections: [
      ['Light the material and prove the feature', 'Start close enough to read a finish or texture. Use a single action to demonstrate a real feature, then hold a clean product angle for graphics you add in editing.'],
    ],
    faq: [['What should stay consistent in a product video?', 'Reuse the original product reference for geometry, finish, color, and label placement across every frame.']],
  },
} satisfies Record<string, Editorial>;

export const workflowEditorial = {
  'viral-remix': {
    title: 'Viral Remix',
    description: 'Extract the hook, timing, and camera cadence from a reference outline, then direct three original shots for a new topic.',
    sections: [
      ['Work from a beat outline', 'Describe the opening, turn, and payoff or include rough timestamps. Add your own topic with visible actions in the order you want them to appear, then pick the closest track and video model.'],
    ],
    faq: [['What does the remix carry forward?', 'The compiler uses timing and camera cues from the outline to direct a new sequence. The subject and actions come from your new topic.']],
  },
  'scene-edit': {
    title: 'Subject & Scene Edit',
    description: 'Write controlled prop swaps, wardrobe and video restyles, background relighting, or gestures for an original virtual presenter.',
    sections: [
      ['Describe the visible change', 'Choose an edit mode, identify the original reference object or scene, and describe the desired replacement or motion. Use the preservation lock with your source frame to keep the rest of the shot coherent.'],
    ],
    faq: [['What do the before and after frames show?', 'The illustrations demonstrate the selected edit mode on a sample frame. The prompt directs the change you describe for your own source.']],
  },
} satisfies Record<string, Editorial>;
