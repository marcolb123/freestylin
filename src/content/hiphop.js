// These are particular teaching versions, not a universal hip-hop syllabus.
// Keep written-source review separate from visual demonstration verification.
const reviewedAt = '2026-11-28';

const lessonSource = (id, name, author, slug) => ({
  id,
  title: `How To Do ${name}`,
  url: `https://www.steezy.co/posts/${slug}`,
  credit: `${author} / STEEZY`,
  note: 'Opened and checked the publisher’s written movement breakdown. This supports the teaching version below, not an inventor or lineage claim.',
});

const pendingVideo = (id, move) => ({
  status: 'pending',
  url: `https://www.youtube.com/watch?v=${id}`,
  title: `${move} — video linked by STEEZY`,
  credit: 'STEEZY',
  note: 'The official written lesson links this exact-move candidate. Playback and the actual video title/content have not been visually verified. Video pending.',
});

const verification = {
  status: 'source-reviewed',
  checkedAt: reviewedAt,
  note: 'The named publisher’s written lesson was opened and its mechanics checked. This is one teaching version; no creator or precise origin date is asserted. Video verification is recorded separately.',
};

export const hiphop = {
  id: 'hip-hop',
  name: 'Hip-Hop',
  tagline: 'Social steps. Individual groove.',
  description: 'Learn recognizable hip-hop social dances through specific, credited teaching versions. Explore their party context without treating breaking, popping, locking or other distinct styles as interchangeable.',
  historyReview: {
    checkedAt: reviewedAt,
    note: 'Checked the Smithsonian block-party account, Bronx Historical Society exhibit, Johnson article, Dimitriadis public extract, RHASDA history, and ISTD teaching specification. The older Smithsonian Folklife URL could not be retrieved; its citation is retained as an archive lead. The Bronx newsletter PDF loaded but its contents were not re-read. Naming and sole-inventor claims are deliberately avoided.',
    sources: [
      { title: 'Smithsonian: the Campbell party and community context', url: 'https://www.smithsonianmag.com/smithsonian-institution/how-the-block-party-became-an-urban-phenomenon-180980560/' },
      { title: 'Imani Kai Johnson: Battling in the Bronx', url: 'https://www.cambridge.org/core/journals/dance-research-journal/article/battling-in-the-bronx-social-choreography-and-outlaw-culture-among-early-hiphop-streetdancers-in-new-york-city/E1B586CE744B4D0EDF17E2B71BF47CAF' },
      { title: 'Rennie Harris American Street Dance Archive', url: 'https://rennieharrisamericanstreetdancearchive.org/street-dance-history/' },
      { title: 'ISTD Street Dance specification: one teaching framework', url: 'https://www.istd.org/documents/street-dance-medal-tests-specification/istd-s450-street-dance-medal-tests-specification-v.5-1-.pdf' },
    ],
  },
  moves: [
    {
      id: 'running-man',
      name: 'Running Man',
      type: 'move',
      category: 'Social dance / sliding footwork',
      aliases: [],
      description: 'Alternating knee lifts and backward foot slides make the dancer look as though they are running in place, with a continuing down bounce.',
      mechanics: [
        { label: 'Start and groove', text: 'Begin upright with soft knees. Establish a down bounce; practise the feet slowly before adding arm pumps.', sourceIds: ['running-man-lesson'] },
        { label: 'Prepare the weight', text: 'On the pickup before a beat, support yourself on the left foot and lift the right knee.', sourceIds: ['running-man-lesson'] },
        { label: 'Slide and change support', text: 'On the beat, place the right foot down as the left foot slides backward. Keep the action underneath you rather than travelling forward.', sourceIds: ['running-man-lesson'] },
        { label: 'Repeat with the other leg', text: 'Lift the left knee on the next pickup and slide the right foot back as the left lands. Alternate continuously; add the lesson’s upward arm pumps on the landings.', sourceIds: ['running-man-lesson'] },
      ],
      cues: ['Lift, then slide.', 'Keep the knees responsive.', 'Check the illusion from the side.'],
      mistakes: ['Planting the supporting foot heavily makes the slide and leg change difficult.'],
      music: 'Practise slowly against a clear hip-hop beat, then build speed while retaining the bounce.',
      sourceIds: ['running-man-lesson'],
      sources: [lessonSource('running-man-lesson', 'The Running Man', 'Nilcia Lieuw-Renfurm', 'how-to-do-the-running-man')],
      verification: { ...verification },
      video: pendingVideo('MExsCVLBH-g', 'Running Man'),
    },
    {
      id: 'roger-rabbit',
      name: 'Roger Rabbit',
      type: 'move',
      category: 'Social dance / rocking footwork',
      aliases: [],
      description: 'A skipping foot exchange with kicks, a forward-and-back chest rock, and arms that open and close playfully.',
      mechanics: [
        { label: 'Start and body action', text: 'Find a gentle backward-and-forward torso rock with bent knees. This is the base of the STEEZY version.', sourceIds: ['roger-rabbit-lesson'] },
        { label: 'Prepare', text: 'On the pickup, kick the right foot behind, supported on the left. Open the arms as the chest rocks back.', sourceIds: ['roger-rabbit-lesson'] },
        { label: 'Exchange support', text: 'On the beat, replace the left foot with the right and send the left foot forward. Bring the chest forward and close the arms.', sourceIds: ['roger-rabbit-lesson'] },
        { label: 'Cycle to the other side', text: 'Circle the left foot behind on the next pickup, reopening the arms. Exchange the supporting legs on the next beat. Repeat with light skips rather than heavy jumps.', sourceIds: ['roger-rabbit-lesson'] },
      ],
      cues: ['Open on the pickup; close on the beat.', 'Let the torso rock.', 'Keep the foot exchanges light.'],
      mistakes: ['Moving only the feet loses the coordinated chest-and-arm rock.'],
      music: 'The lesson suggests playful 1980s/1990s hip-hop tracks; begin below full tempo.',
      sourceIds: ['roger-rabbit-lesson'],
      sources: [lessonSource('roger-rabbit-lesson', 'The Roger Rabbit', 'Charise Roberts', 'how-to-do-the-roger-rabbit')],
      verification: { ...verification },
      video: pendingVideo('yk7OZ7Rijf0', 'Roger Rabbit'),
    },
    {
      id: 'bart-simpson',
      name: 'Bart Simpson',
      type: 'move',
      category: 'Social dance / travelling step',
      aliases: [],
      description: 'A bouncing side-to-side step and trailing-foot slide, with the arms sweeping opposite the direction of travel.',
      mechanics: [
        { label: 'Starting position', text: 'Face forward, soften the knees, and establish a relaxed side-to-side two-step.', sourceIds: ['bart-simpson-lesson'] },
        { label: 'Travel and transfer', text: 'Step onto the right foot to the right. Draw the left foot along the floor toward it rather than taking a separate lifted step.', sourceIds: ['bart-simpson-lesson'] },
        { label: 'Add the pathway', text: 'Turn the body toward the travelling side, then face front as the feet come together. Sweep the arms left while looking right.', sourceIds: ['bart-simpson-lesson'] },
        { label: 'Reverse and repeat', text: 'Step onto the left foot and trail the right foot inward. Look left while the arms sweep right. Alternate to the beat, retaining the knee bounce.', sourceIds: ['bart-simpson-lesson'] },
      ],
      cues: ['Step, then draw the trailing foot.', 'Arms oppose travel.', 'Keep the bounce visible.'],
      mistakes: ['Sending the arms with the travelling foot removes this version’s opposing-body action.'],
      music: 'Use a clear beat for the alternating sides; the source teaches slowly before increasing tempo.',
      sourceIds: ['bart-simpson-lesson'],
      sources: [lessonSource('bart-simpson-lesson', 'The Bart Simpson', 'Charise Roberts', 'how-to-do-the-bart-simpson')],
      verification: { ...verification },
      video: pendingVideo('M8mUineKCIk', 'Bart Simpson'),
    },
    {
      id: 'fila',
      name: 'Fila',
      type: 'move',
      category: 'Social dance / rock and clap',
      aliases: [],
      description: 'This forward-and-back teaching version combines a shoulder-led rock with a small hop and overhead clap. The source also describes a side-to-side version.',
      mechanics: [
        { label: 'Starting position', text: 'Place the left foot ahead of the right. Establish a stepping and tapping rock between the two feet.', sourceIds: ['fila-lesson'] },
        { label: 'Rock forward', text: 'Transfer onto the left foot while taking the right shoulder forward and down. Let the right arm follow that shoulder swing.', sourceIds: ['fila-lesson'] },
        { label: 'Rock back and clap', text: 'Step back onto the right foot, then make a small hop from it while bringing the hands together overhead.', sourceIds: ['fila-lesson'] },
        { label: 'Finish and repeat', text: 'Return to the forward rock and continue the forward-and-clap rhythm. Learn this version before exploring the source’s separate side-to-side variation.', sourceIds: ['fila-lesson'] },
      ],
      cues: ['Let the shoulder lead.', 'Transfer weight before hopping.', 'Keep the hop small.'],
      mistakes: ['Adding the clap without the forward-and-back weight change flattens the groove.'],
      music: 'Use a steady beat for the rock and clap; the source does not prescribe a mandatory track or BPM.',
      sourceIds: ['fila-lesson'],
      sources: [lessonSource('fila-lesson', 'The Fila', 'Charise Roberts', 'how-to-do-the-fila')],
      verification: { ...verification },
      video: pendingVideo('dKbu8j1qYhE', 'Fila'),
      classLink: { url: 'https://app.steezy.co/class/1845', title: 'Class linked from STEEZY’s Fila lesson', credit: 'STEEZY — access may require an account; class content not checked' },
    },
  ],
};
