import type { Editorial } from './editorial';

export const trackEditorial: Record<string, Editorial> = {
  'anime-drama': {
    title: 'Anime & comic drama studio',
    description: 'Turn one premise into an anime or motion-comic storyboard with locked character details, framing, and dialogue cues.',
    sections: [
      ['Start with the instant something changes',
        'A good motion-comic opening gives viewers something to read before they hear an explanation. Pick the instant a familiar object becomes suspicious, a character notices an impossible detail, or two people realize they remember an event differently. In the courier starter, the closed envelope and the courier’s expression carry the setup. The audience can see that the handwriting matters before the character says anything about it.',
        'Put the smallest version of that change into the idea field: “A courier recognizes her own handwriting on a letter from tomorrow.” Choose a 15-second cut if there is only enough material for the setup, discovery, and reaction. A 30-second cut lets you establish where she is, add an insert of the seal, and spend a little more time on the choice she makes after reading.'],
      ['Build a character reference you can repeat',
        'Identify details a viewer could recognize at thumbnail size. A short angular fringe, a jacket with a block of blue across its shoulders, and a satchel with a brass clasp are easier to check than a long list of adjectives. Save the approved opening frame and keep those details in the Character & visual bible. Give recurring characters visibly different silhouettes or color blocks, especially if both wear dark clothing.',
        'When you generate later angles, line up the same collar height, sleeve shape, and clasp orientation. A model may preserve the color but move an accessory or reverse the part in the hair. Check individual frames around blinks and profile turns, where continuity can drift briefly. Use the same reference image for every angle where your generator supports it.'],
      ['Give each cut a reason',
        'Start on an expression or a telling object, cut wider only when the audience needs to see where something came from, then move closer when the relationship between a look and an object becomes important. An over-the-shoulder frame lets viewers see the envelope over the courier’s jacket while preserving her point of view. A close-up at the end makes the reaction the closing information.',
        'Draw a line between two characters if they share a scene. Keep the camera on one side of the line for matching eyelines. If you need to cross, show an obvious movement across the space or insert a neutral shot straight down the line. When you go from wide to close, keep the person or object the audience was watching near the same part of the frame.'],
      ['Use dialogue rhythm and panel motion',
        'Speak each proposed line at a comfortable speed and leave a tiny gap before and after it. The emotional shift often lives in that gap. In an edit, put a short phrase such as “That’s my signature” over one stable shot and let the next angle carry the physical response. Use the storyboard’s narration and dialogue cues to plan timing, then add your own final words.',
        'Choose cel animation for large, stable shadow shapes. In a 2.5D webtoon scene, move the foreground and background in different amounts while keeping eyes and mouths on the same character plane. For ink panels, test the fastest move and confirm thin lines remain readable. Let a visual reveal or a reaction carry the end of the scene while the recent spoken line is still fresh.'],
      ['Check the edit before expanding the episode',
        'Watch the first assembly silently and look for a clear setup, discovery, and consequence. If the middle is hard to follow, replace one wide with the detail the character sees. If the performance feels rushed, trim the establishing moment and extend the pause after the discovery. Export Markdown as your revision sheet and keep accepted starting and ending frames alongside the shot identifiers.']
    ],
    faq: [
      ['Which style fits a motion comic?', 'Start with 2.5D Webtoon for layered panel motion or Ink Manga Panels for a high-contrast illustrated look.'],
      ['How do I keep a character consistent?', 'Repeat the visual bible and attach the same approved reference where supported. Check eyes, silhouette, clothing seams, and accessories at each cut.'],
    ],
  },
  faceless: {
    title: 'Faceless video studio',
    description: 'Plan a vertical, no-face short with a three-second pattern interrupt, atmospheric B-roll, and voiceover beats.',
    sections: [
      ['Open with the evidence',
        'Choose one object, texture, or unusual movement a viewer can understand quickly on a small screen. A key dropping out of a closed book is legible before the viewer knows who owned it. A wide view of shelving leaves the viewer searching for the story. Keep the key in the central region of the vertical frame, then use the sound of it landing as a second cue.',
        'The Faceless track sets the first cut at three seconds for 15-, 30-, and 60-second plans. Use those three seconds for a visible question. Try the opening with the volume muted. If nothing in the first second gives the viewer a reason to stay, move the strongest frame earlier or crop more closely around the actual action.'],
      ['Find a visual thread across the B-roll',
        'Choose a recurring prop and keep its important identifiers stable. The forgotten-key starter uses a small brass key and a blue clothbound book. The key should look and move the same from its drop to its turn in the lock. A viewer should be able to recognize it during an insert of teeth or a partial side view, which makes even a short sequence feel connected.',
        'Plan two useful angles on a simple setup. An overhead shot explains the layout of a table, while a low side angle emphasizes contact and texture. Match the direction of motion across the cut. When a hand moves left to right in one shot, continue into the next shot from the same side or give the viewer a wide frame to reset orientation.'],
      ['Write the voiceover to picture',
        'Use one line to establish the question and one line to connect evidence with the result. “I bought this for the cover” works as the book appears. “Something had been pressed inside it” lands when the insert shows the mark. Hold the answer until there is a matching visual. Read aloud and mark anywhere there is no time to breathe before the next cue.',
        'If the voiceover explains a process, choose verbs viewers can map to what they see. Say “Slide the clip to the edge” as the hand slides it. For a narrative, allow silence after a useful sound such as the key clicking. Apply captions during editing so you can time and place each line precisely. Check the live caption-safe area on the platform where you intend to publish.'],
      ['Keep the camera genuinely faceless',
        'Check the full frame for faces and identifying information before approving a still. Reflective appliances, glazed windows, or a dark phone screen can reveal a person even if the main angle only shows hands. If an important prop has a reflective finish, change the angle so it reflects a wall or light source. Review moving material for the same issue around pans and object turns.',
        'Keep hands, clothing edges, and props visually consistent. Tell the generator which hand enters and where it goes. If the model invents a person when asked for a scene about someone, rewrite the shot around the object’s observable motion. Start it with the blue book already on the table or the cable dangling at the desk edge.'],
      ['Deliver the answer without a long outro',
        'Make the last shot pay off what the opening promised. The tiny key should meet an actual lock and show enough of the contents to resolve the question. Leave a short hold for captions or a reaction, then finish on a clean edit point. Export the plan and place the video, first-frame, and guard text beside the matching clip names so revisions stay tied to the right shots.']
    ],
    faq: [
      ['Can I make the whole short without showing a face?', 'Yes. Use hands, props, point-of-view shots, and environment details. Check mirrors, screens, and windows as well as the main subject.'],
      ['Where does the three-second hook go?', 'The first shot is timed from 00:00 to 00:03. Put the first visible change or pattern interrupt inside that shot.'],
    ],
  },
  'shorts-script': {
    title: 'Shorts & Reels script studio',
    description: 'Build a vertical beat sheet with a clear hook, actionable middle, satisfying payoff, and caption timing.',
    sections: [
      ['State one promise in the first shot',
        'Choose a result you can demonstrate before you write the script. A small promise such as “make a mug readable on camera with one lamp adjustment” gives you a controlled before-and-after and an obvious place to cut. Viewers will understand the problem if they can see a clipped bright glare on the mug before they hear how to fix it. Start there.',
        'Write the idea as an action with a visible consequence. An input such as “A hand turns a desk lamp until the glare disappears from a red mug” carries enough information to build a short. Keep the frame tight enough that the much smaller phone preview still shows the problem. Hold the opening briefly so the viewer has time to see it.'],
      ['Assign the middle to value or a twist',
        'Use the space after the three-second hook for evidence. In a 30-second tutorial, the segment from about 3 to 20 seconds should contain the adjustment, the relevant detail, and a view showing that it worked. In a short anecdote, this segment is where expectations change. You can omit a second example and use a pause to emphasize the change already on screen.',
        'Give every shot one job. An overhead makes hand placement and geometry legible, an insert shows contact, and a medium frame shows enough surrounding space to reproduce the step. If you need two motion commands in one shot, consider two clips. Check that the movement across the first ends where the movement across the second starts.'],
      ['Keep captions and speech in sync',
        'Write one thought per caption. Put the first meaningful word on screen as the action starts and leave time to read it after the movement settles. A phrase such as “Turn the lamp away” has a clear relationship to the movement. Align your caption edits with actual clip timecodes, allowing for any differences between planned and generated durations.',
        'For the vertical frame, keep hands, the important prop, and the speaker’s mouth away from areas covered by the platform controls. Leave enough negative space for captions at small sizes. Inspect a phone preview with a longer caption or translated text; the second or third line may cover something viewers need to see. The clean first frame gives you space to adjust text in the editor.'],
      ['Make the payoff visible before the CTA',
        'Return to the original camera height and lens where you can. If the first shot shows the mug at the center of a desk, putting the finished mug closer to the lens makes it hard to tell how much the lamp adjustment helped. Use the same position and exposure if those variables are part of the comparison. Hold the new state for a clean before-and-after edit.',
        'Put the call to action after the viewer has seen the payoff. For a tutorial, saving the steps can be a natural next action. For a two-part narrative, ask something specific about the interpretation. Keep a single call to action so the final caption and voiceover are easy to follow. Trim the last hold if the audience can read it comfortably with fewer frames.'],
      ['Use the beat sheet to revise the cut',
        'Play the edit once without captions and once without sound. The first pass checks whether action and direction are visually clear. The second shows whether the captions deliver enough context. Use Markdown to mark where the hook, value beat, and payoff actually landed, then adjust the timings in your editor. When another model handles the same footage, keep the approved comparison frame and reformat the motion prompt. Export a second version before changing the approved order, so the editor can compare the two cuts against the original promise.']
    ],
    faq: [
      ['Can I export the script for an editor?', 'Download STORYBOARD.md for timecodes and narration cues, or export JSON for structured editing workflows.'],
      ['Does the studio put captions into the AI-generated clip?', 'The studio provides caption timing cues and clean opening frames. Add final captions in your editing tool.'],
    ],
  },
  'stick-figure': {
    title: 'Stick figure animation studio',
    description: 'Storyboard expressive black-marker motion with simple staging, consistent joints, and clean first frames.',
    sections: [
      ['Draw a readable setup',
        'A stick figure can carry a whole joke with a clear relationship to one prop. Show the round head, two arms, two legs, and the object on a quiet background. In the stubborn-door starter, the door is a rectangle, the figure leans away, and both arms pull in one direction. The audience can read the mistake without seeing a detailed facial expression.',
        'Use a wide frame when the body shape is the action. Frame close when a contact point needs attention, such as fingers on a handle or a paper plane hitting an open palm. Keep the return to a wider shot deliberate. Re-use the same baseline on the paper so the figure feels grounded after an insert.'],
      ['Animate anticipation, contact, and recovery',
        'Choose three key poses for a physical gag. First lean or fold the figure to show where force is about to go. Then put the hands or feet into a readable contact pose. Finish on a stable shape that conveys the result. For a launch, a tucked elbow and a sharp arc tell more than a cloud of short motion lines.',
        'Keep the starting pose still long enough for viewers to see the silhouette. The contact can be fast if the beginning and end are clear. In a 15-second cut, split the time across setup, the attempt, and a hold on the outcome. In a longer cut, add a reaction or a closer look at an important object while preserving the rhythm of the action.'],
      ['Lock the skeleton and the line weight',
        'Give the model a stable structural rule. Use a single round head, two arms, two legs, and the same line thickness from frame to frame. Put the unique shape of a prop into the anchor separately from the body. A triangle can represent a paper plane and should maintain its shape as it turns. Check that nobody gains a new elbow, finger detail, or disconnected line.',
        'Use a static frame for hard-to-generate poses. In a drawing-and-crossing sequence, an approved first frame can clearly establish which arm is extended and whether the bridge already exists. Ask for one shape change at a time and check the arm/prop overlap. When a hand crosses the doorframe or bridge line, the contrast still needs to show where the hand is.'],
      ['Keep the surface simple',
        'Black Marker makes silhouettes emphasized and gives you a bright surface to check for stray ink. Chalkboard introduces soft texture, so use a strong figure and keep stray speckles subtle. Graph Paper can show a measured path, especially when an object moves through the top half of the frame. Set a stable background and keep it consistent from shot to shot.',
        'A small camera move can reveal a prop, but the body remains the main source of motion. Use a locked wide view for a gag that involves sideways travel. If a cut moves from overhead to side, keep enough recognizable information to re-establish the surface. Add a little breathing room around long limbs so the most expressive pose never clips the frame.'],
      ['Check the silhouette at playback speed',
        'Review at a small size and focus on the start and end shapes. If you cannot tell which hand touched the door, try a close insert or a cleaner silhouette with less overlap. If the final pose looks static too early, trim the pause before contact or time a single marker sound to the movement. Keep the approved poses and the storyboard together so another shot can start from the same form. For a looping animation, compare the last and first frames and let the final pose settle into the opening silhouette.']
    ],
    faq: [
      ['Which style makes stick figures easiest to read?', 'Black Marker produces a strong dark silhouette on a simple light surface. Use Chalkboard or Graph Paper when the background has a purpose.'],
      ['How does the tool address extra limbs?', 'The visual bible fixes limb count, head shape, and line weight. The negative guard names common anatomy drift, which you can check during playback.'],
    ],
  },
  'kids-animation': {
    title: 'Kids story & nursery studio',
    description: 'Plan a gentle preschool animation with friendly characters, uncomplicated actions, and child-safe visual guards.',
    sections: [
      ['Choose one small learning moment',
        'Plan something a preschool viewer can name or predict. Counting three cloud shapes, sharing a leaf umbrella, or waiting for a seed to grow all give you a visible action and a warm resolution. Put one situation into the idea field so there is time to look at the object, understand the action, and notice how the ending changes it.',
        'Use simple words and make the pictures carry meaning. In the moon-seed starter, the rabbit holds the seed over one blue pot, plants it, and watches a small moon open. A younger viewer can track one character and one object. For a counting story, space the shapes clearly so a narrator can point to them one at a time.'],
      ['Design friendly shapes that stay recognizable',
        'Pick a rounded silhouette, one principal color, and a small accessory. The clay rabbit has a peach body and a teal scarf, which remain identifiable from behind, from the side, or in a close-up. Preserve colors and size relations when you reframe. If you introduce a second character, give each a different, clear silhouette and enough physical space to be seen.',
        'Pastel Clay emphasizes rounded volume and soft highlights. Watercolor suits a still scene with slow drifting movement and gentle edges. Felt characters benefit from a consistent stitched surface and simple hinges at the arms. Choose one material language for the whole scene, and save an accepted reference frame that shows lighting and texture. Carry it into later shots when your generator accepts references.'],
      ['Let the camera wait for the child',
        'Start with a stable view around the character’s eye level. A slow pan can reveal the next object after the viewer has looked at the first. In a wide shot, leave some open space around the subject to let small gestures read. Use a closer shot to point out one detail, such as a leaf moving or a hand offering the umbrella.',
        'Read the narration slowly and test whether a child would have time to answer a question before you explain it. Avoid covering a gentle reveal with a loud music cue. Place a little silence before the answer, then use a restrained sound matched to the movement. Play the entire short at ordinary listening volume and check that cuts do not introduce sudden jumps in level.'],
      ['Review the material and the negative guard',
        'The track’s guard covers frightening faces, violence, flashing imagery, sharp hazards, and unsafe imitable behavior. Use it to guide both prompting and review. Check the opening frame, moving footage, and sound individually. Watch for a sudden face morph halfway through a smile, repeated exposure flicker, an accessory becoming sharp, or a cut that feels alarming in context.',
        'Describe safe actions visibly in your positive prompt. A frog can sit beneath a broad leaf on dry ground while small ripples spread at a distance. A child viewer should see where characters stand and what they are doing. Keep the situation simple enough for a warm ending that can be followed without resolving a distracting threat.'],
      ['End with a moment to repeat the idea',
        'Leave a stable pause on the last image. Repeat the learning word once, count the objects again, or show both characters sharing the same frame. A gentle fade after the pause allows the narration to finish and the viewer to register the resolution. Save the storyboard with approved frames and mark any generation that needs a replacement, so revisions can target the specific image, motion, or sound. If the story includes counting, use the review pass to check each spoken number against the object currently highlighted on screen.']
    ],
    faq: [
      ['Does this track include a child-safe negative guard?', 'Yes. It includes specific exclusions for frightening imagery, flashing, violence, sudden loud sound, and unsafe imitable behavior. Review generated footage and audio before publishing.'],
      ['What camera energy works for preschool stories?', 'Start with Calm for locked frames, gentle pans, and slow pullbacks. Leave pauses around learning moments.'],
    ],
  },
};
