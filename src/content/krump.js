const checkedAt = '2026-11-29';
const pbs = {
  id: 'prissy-pbs',
  title: 'Outside the Lyrics — Krump with Miss Prissy',
  url: 'https://www.pbs.org/video/how-this-west-coast-dance-style-took-over-america-wu2db2/',
  credit: 'Marquisa “Miss Prissy” Gardner / Dr. Taj Frazier / PBS',
  note: 'Published transcript checked for practitioner context and chest, arm and stomp foundations. This contextual programme is not presented as a verified exact-move demonstration.'
};
const syllabus = {
  id: 'istd-krump',
  title: 'Street Dance specification — Krump',
  url: 'https://www.istd.org/documents/street-dance-medal-tests-specification/istd-s450-street-dance-medal-tests-specification-v.5-1-.pdf',
  credit: 'Imperial Society of Teachers of Dancing',
  note: 'The Krump section names stomps, jabs, chest pops, jumps and arm swings. This library begins with four mechanisms; it does not claim an exhaustive universal syllabus.'
};
const lesson = (id, number, slug, title, credit = 'Gino Fort / Howcast') => ({
  id, title, credit,
  url: `https://howcast.com/videos/${number}-${slug}/`,
  note: 'Original publisher transcript opened and reviewed for the written breakdown. Spoken or automatic-transcript ambiguities are not filled with invented physical details.'
});
const pending = (url, title, credit) => ({
  status: 'pending', url, title, credit,
  note: 'Video pending. Exact lesson link and publisher title located, but playback and visible movement content have not been checked. Transcript review is not visual verification.'
});
const classLink = {
  title: 'Tight Eyez / KRUMP INC — tutorials and classes',
  url: 'https://krumpinc.com/',
  credit: 'KRUMP INC — official practitioner programme; purchase or enrolment may be required'
};
const music = 'Choose an audible beat or accent and make the arrival intentional. The lesson does not impose one BPM or a fixed duration for every execution.';

export const krump = {
  id: 'krump', name: 'Krump',
  tagline: 'Grounded rhythm. Clear intent. Full expression.',
  description: 'Learn four foundational mechanisms through credited teaching versions, alongside the South Los Angeles community context. They are building blocks for expression, not a complete dance or a scored routine.',
  historyReview: {
    checkedAt,
    note: 'Checked Miss Prissy’s first-person PBS transcript, the McKnight Tight Eyez biography, PBS SoCal’s account of the 818 Session and original Howcast lesson transcripts. ISTD’s indexed Krump section was checked; direct retrieval of the full PDF timed out during this review. Sources disagree on an exact founding year and emphasize different contributors, so dates and founder attributions are qualified. No historical film or lesson video was visually reviewed.',
    sources: [
      { title: 'Miss Prissy — PBS interview and transcript', url: pbs.url },
      { title: 'Tight Eyez — McKnight biography', url: 'https://www.mcknightdancechoreo.org/solo-2018/tight-eyez/' },
      { title: 'PBS SoCal — Getting Back to The Essence of Krump', url: 'https://www.pbssocal.org/history-society/getting-back-to-the-essence-of-krump' },
      { title: 'ISTD teaching framework', url: syllabus.url }
    ]
  },
  moves: [
    {
      id: 'stomp', name: 'Stomp', style: 'Krump', type: 'technique', category: 'Footwork foundations', aliases: [],
      description: 'A deliberate foot accent that punctuates the rhythm and establishes a grounded arrival. Precision matters more than making the floor loud.',
      mechanics: [
        { label: 'Starting position', text: 'Begin in a settled dance stance. Fort’s example starts lowered rather than rushing around the floor.', sourceIds: ['fort-stomp'] },
        { label: 'Support and movement path', text: 'Let one leg support you while the other prepares the foot accent. The transcript describes heel and toe finishes, not one mandatory landing surface or weight distribution.', sourceIds: ['fort-stomp'] },
        { label: 'Arrival', text: 'Place the foot accent with a clear stop. Fort asks for a defined effect that leaves the dancer ready for another movement, rather than uncontrolled heavy stamping.', sourceIds: ['fort-stomp'] },
        { label: 'Timing', text: 'Place the arrival against a chosen beat. Miss Prissy describes the stomp as a rhythmic part of the dance, not a loudness contest.', sourceIds: ['fort-stomp', 'prissy-pbs'] },
        { label: 'Repeat or continue', text: 'Practice adaptation: pause in a settled base before another accent, then connect to chest movement or armwork. This isolates Fort’s controlled finish rather than reproducing his routine.', sourceIds: ['fort-stomp'] }
      ],
      cues: ['Make the arrival precise.', 'Stay ready for the movement after the stomp.', 'Let the rhythm define the accent, not the volume.'],
      mistakes: ['Striking as hard as possible and losing control of the finish.'],
      music,
      context: 'Stomp names a family of foundational actions. This introductory study does not claim to teach every scoop, kick-back or gallop variation.',
      sourceIds: ['fort-stomp', 'prissy-pbs', 'istd-krump'],
      sources: [lesson('fort-stomp', '511768', 'how-to-do-krumping-stomps-street-dance', 'How to Do Krumping Stomps'), pbs, syllabus],
      verification: { status: 'source-reviewed', checkedAt, note: 'Publisher transcript checked for lowered setup, precision, heel/toe alternatives and controlled finish. Exact weight placement is not fully specified in that text and is not invented. Video content remains unchecked.' },
      video: pending('https://www.youtube.com/watch?v=0aL2DvozMSQ', 'How to Do Krumping Stomps | Street Dance', 'Gino Fort / Howcast'),
      classLink
    },
    {
      id: 'jab', name: 'Jab', style: 'Krump', type: 'technique', category: 'Arm foundations', aliases: [],
      description: 'A quick, sharply directed arm action with a clear endpoint, more compact than an arm swing.',
      mechanics: [
        { label: 'Starting position', text: 'Use a dance stance rather than copying a boxing guard. Fort deliberately leaves its exact formation open to the dancer.', sourceIds: ['fort-jab'] },
        { label: 'Arm pathway', text: 'In his introductory example, take the left hand down and then out; repeat with the right. Keep each action direct instead of drawing a large swing.', sourceIds: ['fort-jab'] },
        { label: 'Body and support', text: 'The torso may support or amplify the action. The written lesson does not require a travelling step or a specific change of supporting foot.', sourceIds: ['fort-jab'] },
        { label: 'Timing and finish', text: 'Arrive quickly and make the stop readable before redirecting. The teacher’s sample rhythm is practice material, not a universal jab count.', sourceIds: ['fort-jab'] },
        { label: 'Repeat', text: 'Change hands or direction while preserving a clear endpoint for each jab. Add body movement without turning it into an uncontrolled swing.', sourceIds: ['fort-jab'] }
      ],
      cues: ['Direct the arm to a clear endpoint.', 'Keep the action compact and quick.', 'Stay in the dance rather than freezing into a boxing pose.'],
      mistakes: ['Making a broad, loose swing when trying to produce a precise jab.'],
      music,
      context: 'The boxing comparison describes speed and direction; it does not make the dance a contact activity or define its cultural meaning.',
      sourceIds: ['fort-jab', 'prissy-pbs', 'istd-krump'],
      sources: [lesson('fort-jab', '511767', 'how-to-do-krumping-jabs-street-dance', 'How to Do Krumping Jabs'), pbs, syllabus],
      verification: { status: 'source-reviewed', checkedAt, note: 'Original transcript checked for the down/out example, distinction from swings, flexible dance stance and sharp finishes. The publisher spells the instructor Gino in this transcript and Jino in other entries. No exact video imagery checked.' },
      video: pending('https://www.youtube.com/watch?v=FrWA2l049YA', 'How to Do Krumping Jabs | Street Dance', 'Gino Fort / Howcast'),
      classLink
    },
    {
      id: 'chest-pop', name: 'Chest Pop', style: 'Krump', type: 'technique', category: 'Torso foundations', aliases: [],
      description: 'The chest projects outward and returns, creating a visible torso accent connected to breath and musical intention.',
      mechanics: [
        { label: 'Starting position', text: 'Jamal Cumberbatch begins with a wide, settled base. Keep that base while studying the chest action first.', sourceIds: ['jamal-chest'] },
        { label: 'Body and path', text: 'Send the chest outward, then bring it back inward or down. The transcript does not prescribe a 45-degree angle.', sourceIds: ['jamal-chest'] },
        { label: 'Breath', text: 'His teaching pairs expansion with an inhale and the return with an exhale. Start with an easy motion rather than immediately chasing a large snap.', sourceIds: ['jamal-chest'] },
        { label: 'Weight and timing', text: 'Keep the standing foundation; a travelling weight transfer is not required by this lesson. Once the in/out action is clear, make its arrival a sharper musical accent.', sourceIds: ['jamal-chest'] },
        { label: 'Repeat or connect', text: 'Return to the base before another expansion. Add arm actions later without losing the chest’s readable outward-and-return pathway.', sourceIds: ['jamal-chest'] }
      ],
      cues: ['Keep the base settled.', 'Let the chest action and breath connect.', 'Make both the projection and return clear.'],
      mistakes: ['Holding the breath or adding arm gestures until the chest action disappears.'],
      music,
      context: 'Miss Prissy emphasizes the chest as central to her teaching. This lesson is Cumberbatch’s introductory breathing version, not every chest snap or variation.',
      sourceIds: ['jamal-chest', 'prissy-pbs', 'istd-krump'],
      sources: [lesson('jamal-chest', '469529', 'how-to-do-chest-pops-krumping', 'How to Do Chest Pops in Krumping', 'Jamal Cumberbatch / Eternity Dance Academy / Howcast'), pbs, syllabus],
      verification: { status: 'source-reviewed', checkedAt, note: 'Original publisher transcript checked for wide base, outward/return action and inhale/exhale pairing. This is a breath-led teaching version; no fixed chest angle is verified. Video remains visually unverified.' },
      video: pending('https://www.youtube.com/watch?v=uIRuSj_R3bo', 'How to Do Chest Pops | Krumping', 'Jamal Cumberbatch / HowcastArtsRec'),
      classLink
    },
    {
      id: 'arm-swing', name: 'Arm Swing', style: 'Krump', type: 'technique', category: 'Arm foundations', aliases: [],
      description: 'A larger arm throw or swinging action with a deliberate stop, supported by the legs and body rather than flailing independently.',
      mechanics: [
        { label: 'Starting position', text: 'Practice setup: begin from a stable dance base. Fort’s introductory example starts with the left arm and lets the left foot move with it.', sourceIds: ['fort-swing'] },
        { label: 'Arm and body pathway', text: 'Project the arm outward in a larger action than a jab. Fort offers a bent L-shaped arm as one character choice, not a mandatory shape.', sourceIds: ['fort-swing'] },
        { label: 'Weight and support', text: 'Coordinate the accompanying foot movement with the arm so the body participates. His written lesson does not fully specify the supporting-foot path or exact weight distribution.', sourceIds: ['fort-swing'] },
        { label: 'Timing and finish', text: 'Make the outward arrival controlled and readable. Practise slowly before speeding up; clarity is part of the action.', sourceIds: ['fort-swing'] },
        { label: 'Repeat', text: 'Practice adaptation: pause in a supported base before another swing or a different foundation. The teacher’s routine is not a required sequence for the movement.', sourceIds: ['fort-swing'] }
      ],
      cues: ['Let the legs support the arm action.', 'Give the swing a deliberate endpoint.', 'Keep the same clarity when you increase speed.'],
      mistakes: ['Throwing the arm loosely without controlling the arrival or maintaining the base.'],
      music,
      context: 'This is an introductory mechanism. Names such as snatch, smash or whip are not treated here as interchangeable synonyms or as variations with automatic inherited timing.',
      sourceIds: ['fort-swing', 'prissy-pbs', 'istd-krump'],
      sources: [lesson('fort-swing', '511766', 'how-to-do-krumping-arm-swings-street-dance', 'How to Do Krumping Arm Swings'), pbs, syllabus],
      verification: { status: 'source-reviewed', checkedAt, note: 'Original transcript checked for the left-arm/left-foot example, optional L shape, outward throws, controlled stops and slow practice. The text does not fully describe the three-dimensional arc, so no universal arc is invented. Video imagery unchecked.' },
      video: pending('https://www.youtube.com/watch?v=2md72C7hPOk', 'How to Do Krumping Arm Swings | Street Dance', 'Gino Fort / Howcast'),
      classLink
    }
  ]
};
