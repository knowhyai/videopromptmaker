export type Faq = readonly [question: string, answer: string];
export type Section = readonly [heading: string, ...paragraphs: string[]];
export interface Editorial {
  title: string;
  description: string;
  sections: Section[];
  faq?: Faq[];
}

export const homeFaq: Faq[] = [
  ['Can I turn a single idea into AI video prompts?', 'Choose a creator track, add one sentence or pick a story starter, and compile. The storyboard includes a visual anchor, timed action and audio cues, model-specific video prompts, opening image prompts, and negative guards.'],
  ['Does VideoPromptMaker generate the video?', 'The studio prepares text for a separate video generator. You can bring the prompts, first-frame image references, and editing timecodes to your chosen model.'],
  ['Does the studio upload my idea?', 'The studio compiles locally in your browser. The Agent Skill also runs locally. The remote MCP playground and endpoint send arguments to the server when you call a tool.'],
  ['Can I write my idea in Chinese?', 'Yes. Choose English, Chinese, or both for the generated directions. Built-in stories include both languages, while custom ideas keep your original wording.'],
  ['Can I use the same storyboard with a different model?', 'Yes. Switch models to reformat the shot instructions while keeping timing, visual anchors, framing, and continuity.'],
];

export const faqSchema = (faq: readonly Faq[]) => ({
  '@type': 'FAQPage',
  mainEntity: faq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
});

export const modelEditorial: Record<'seedance' | 'kling' | 'veo', Editorial> = {
  seedance: {
    title: 'Seedance prompt maker',
    description: 'Build continuity-led Seedance prompts with timed shots, a named subject anchor, and audio cues.',
    sections: [
      ['Name one visual anchor', 'Use A1 as your own label for a recurring subject. Describe the starting frame and repeat the same wardrobe, prop finish, and screen direction after each cut. When your interface offers reference attachments, link the actual file there. The exported A1 label is a textual cue.'],
      ['Write motion in timed blocks', 'Use one action and one camera move in each timed block. For a train scene, open on the reflection, cut to the braking train, then end on the doors closing. Use the previous shot’s accepted last frame to position the following shot.'],
      ['Place audio at visible events', 'Describe a braking squeal as the carriage slows and reserve the final half second for the doors to seal. Keep dialogue short enough for the actual generation length. Enable sound in your model interface where available.'],
    ],
    faq: [
      ['Does the A1 label attach an image?', 'A1 is a textual continuity label. Attach the actual reference in your chosen generation interface where references are supported.'],
      ['Can Seedance prompts be bilingual?', 'Choose EN + 中文 to receive both sets of directions. Custom phrases keep their original wording.'],
    ],
  },
  kling: {
    title: 'Kling prompt maker',
    description: 'Direct a Kling sequence with stable identity, readable physical action, camera language, and negative constraints.',
    sections: [
      ['Describe subject, contact, and movement', 'Start with a solid identifier such as a navy canvas satchel and a matte brass clasp. Make one physical event visible. A hand releases the clasp, the strap slackens and the satchel settles onto the wood. Specify where the weight lands.'],
      ['Add camera and texture', 'Keep the camera instruction separate from subject motion. Use a 50mm medium close-up with a short dolly in, then describe a diffused side window and the worn canvas. Preserve screen direction when you cut.'],
      ['Use negative constraints deliberately', 'The separate guard calls out the problems worth inspecting, such as extra fingers, bent hardware, or clothing changing across cuts. If your interface exposes a negative prompt field, use concise, relevant entries and keep the main instruction focused on visible action.'],
    ],
    faq: [
      ['What makes the Kling output different?', 'It groups subject, physical action, framing and camera, lighting and texture, and negative constraints in dedicated blocks.'],
      ['How do I keep motion natural?', 'Name the contact surface, describe the direction of force, and allow time for the subject or object to settle before the next cut.'],
    ],
  },
  veo: {
    title: 'Veo 3 prompt maker',
    description: 'Write Veo director prompts with camera prose and a separate audio, sound effects, and dialogue block.',
    sections: [
      ['Direct a shot in concrete language', 'Put the setup and the action in complete sentences. “A locked overhead camera frames a brass key falling from a blue book onto dark wood” provides a readable subject, point of view, and event. Add the lighting direction once the action is clear.'],
      ['Write an audio cue beside the picture', 'Describe what the audience hears and when. A single faint click should coincide with the key striking wood. Give any spoken line its own sentence, and leave space for speech to end before the cut.'],
      ['Review the starting composition', 'Use the First-frame image prompt to construct the shot immediately before movement. Align the subject and props before generation. If you start from an image, focus the video instruction on changes over time.'],
    ],
    faq: [
      ['Where do I put dialogue for Veo?', 'Use the Audio / SFX / Dialogue block. Name the speaker and put the actual short line in quotation marks.'],
      ['Does this set Veo duration or generate sound?', 'VideoPromptMaker supplies text directions and edit timecodes. Set clip duration and available audio options in your chosen Veo interface.'],
    ],
  },
};
