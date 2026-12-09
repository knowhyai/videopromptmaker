import type { Editorial } from './editorial';

export const guides: Record<string, Editorial> = {
  'camera-movements-cheat-sheet': {
    title: 'Camera movements cheat sheet',
    description: 'Pick one camera move per shot, describe its path, and give it a clear end frame.',
    sections: [
      ['Locked frame · make the subject move', 'Set the camera at a consistent height and distance, then give the subject something observable to do. “Locked overhead; a key slides from the book and settles on the table” makes the motion unambiguous. Use locked framing for comparison footage, product demonstrations, and moments where a subtle gesture carries the scene.'],
      ['Pan and tilt · reveal what is just outside the frame', 'A pan turns left or right from a fixed camera position. A tilt turns up or down. Name where it starts, where it ends, and what it reveals. For example: “Slow pan right from the open satchel to the letter on the bench; stop with the wax seal centered.” Give the end frame enough time to read.'],
      ['Dolly and track · let perspective change', 'A dolly moves the camera through space. A forward dolly increases the distance between foreground and background objects in the image as perspective changes. A lateral track can hold a walking subject at a constant size while the background slides behind. Tell the generator whether it moves alongside the subject or approaches a stationary object.'],
      ['Push-in and pullback · make the change earn the move', 'Use a small push-in to bring a decisive expression or detail forward. Use a pullback to show context that was hidden from the first composition. A usable direction names a distance or an end composition: “Move from a chest-up frame to the courier’s eyes, then hold.” A zoom changes the field of view from a fixed camera position, while a dolly changes perspective.'],
      ['A quick first-frame check', 'Create the beginning frame before testing motion. Leave room in the direction of travel, place the horizon where it can stay, and keep the subject away from the edge it would cross too early. If the shot jitters between competing motions, keep one camera instruction and run a separate take for the other move.'],
    ],
  },
  'character-consistency-ai-video': {
    title: 'Character consistency in AI video',
    description: 'Build an identity anchor and carry approved reference images across changes in camera angle.',
    sections: [
      ['Write features you can inspect', 'Choose a silhouette, a color block, and one physical reference detail. “Angular fringe, blue courier jacket with flat collar, brass satchel clasp on the left” gives a reviewer specific features to compare. Give each recurring character one feature visible at a distance and one that reads in a close-up.'],
      ['Save an approved image before animating it', 'Render a neutral pose in the visual style you want and keep it beside the written anchor. If your video model accepts images, use the actual reference attachment control. A character name or text label in the prompt acts as shorthand, while the attachment provides real pixels. Keep the reference free of titles or lettering.'],
      ['Carry the final state through the cut', 'Write the opening pose and prop position for every shot. When the courier finishes a shot with the envelope open in her right hand, use that pose at the beginning of the next angle. Preserve the background light direction and the eyeline. An alternate viewpoint can still preserve which side of the screen the subject is moving toward.'],
      ['Inspect motion, then correct one thing', 'Scrub at the contact point where a hand grips a prop or a face turns into profile. That is where a stable still may start to drift. Keep the approved footage and adjust a single shot with a smaller action, steadier view, or simpler background. Re-run only the shot where the mismatch appears.'],
    ],
  },
  'seedance-vs-kling-vs-veo-prompts': {
    title: 'Seedance vs. Kling vs. Veo prompts',
    description: 'Translate one physical shot across three prompt formats while preserving the same visual test.',
    sections: [
      ['Start with a fixed action and reference', 'Use a tiny brass key sliding out of a blue clothbound book. Keep framing at overhead, hold a warm sidelight, and finish with the key stopping near the lower corner. Reuse the accepted first frame and the same editing target length wherever the generator allows it. Compare how each output preserves the same action.'],
      ['Seedance · emphasize timed motion and continuity', 'Write a timed shot block with a recurring subject label. Start with the book identified, describe the key’s motion, then mark the click at contact and the next shot’s starting position. Repeat the same identity words at the cut. Attach actual reference files through the interface when that option is available.'],
      ['Kling · emphasize material and contact', 'Separate the subject’s appearance from the action and camera. Give the key weight: it slips past the cover, strikes the wood, rotates, and settles. Put in a locked overhead view and warm grazing light. Use the guard to identify failure conditions like bending teeth or a book that changes thickness.'],
      ['Veo · give sound its own sentences', 'Describe the camera, subject, and action as a short continuous direction. Give audio its own block: one soft rustle from the book followed by a single metal-on-wood click; quiet room tone under both. Inspect whether the audible contact lines up with the physical event.'],
      ['Use the board as a comparison sheet', 'Keep the original idea, ratio, shot count, and style while switching the model in the studio. Export the versions side by side as Markdown. The wrappers are practical prose conventions. Check actual clip limits, references, sound, and other generation controls in the model interface where you run the prompt.'],
    ],
  },
  'faceless-3-second-hook-formula': {
    title: 'The faceless three-second hook',
    description: 'Show a concrete change, turn it into a question, and answer it with matching B-roll.',
    sections: [
      ['First second · lead with a change', 'Put the essential object in the frame before the first cut. A tiny brass key falls from a secondhand book. The audience can see the pitch of the fall, hear the click, and understand that something surprising happened. Frame wide enough for the key to land and close enough for the object to remain identifiable.'],
      ['By second three · make the question specific', 'Use a line about the actual image. “Why was a key taped inside this book?” gives the viewer a reason to watch the result. Place the caption away from the motion and avoid obscuring the key. If the spoken line takes too long, let the first impact land and move the question into a short caption.'],
      ['Keep the middle on the clue', 'Show a rectangular mark in the paper, then a box with a lock. Both shots advance the same story. Use the same surfaces and the same direction of light, and watch for anyone visible in reflections. Use overhead to connect the props and an insert to show contact.'],
      ['End on proof of the answer', 'Use a clear shot of the key turning, the box lid lifting, and a glimpse of the folded paper. Hold the visual answer before the cut. Watch the sequence on a phone with the sound muted. If the sequence still makes sense, use your voiceover to add timing and context.'],
    ],
  },
};
