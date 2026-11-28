const checkedAt = '2026-11-28';

const steezy = {
  id: 'lorena-basics',
  title: '3 Easy Waacking / Whacking Moves For Beginners',
  url: 'https://www.steezy.co/posts/3-easy-waacking-whacking-moves-that-beginner-whackers-should-start-with',
  credit: 'STEEZY / Charise Roberts, drawing on Lorena Valenzuela’s Beginner Whacking Program',
  note: 'Written arm pathways for Lines, Overhead and Rolls. A brief lesson, not a universal syllabus.'
};

const princess = {
  id: 'princess-syllabus',
  title: 'Waacking Basics — official class syllabus',
  url: 'https://www.waackingclass.com/learn',
  credit: 'Princess Lockerooo / WAACKINGCLASS',
  note: 'Corroborates named techniques, posture, arm placement, slow/fast practice and line exercises. Full instruction is a paid course.'
};

const moov = {
  id: 'moov-glossary',
  title: 'MOOV Waacking Dance Workshop — study guide',
  url: 'https://www.masconline.ca/downloads/Study%20Guides/en/MOOV%20_Waacking%20Dance%20Workshop%20_Study%20Guide.pdf',
  credit: 'MOOV / MASC',
  note: 'Page 10 distinguishes straight lines, overhead pathways, circular rolls and expressive poses; the workshop also emphasizes posture and control.'
};

const music = 'Proctor’s early-club account specifically names disco. Start slowly enough to hear the pulse; later answer accents and phrases. No fixed BPM or compulsory count length is implied.';
const musicSource = {
  id: 'proctor-interview',
  title: 'Interview of Tyrone Proctor — May 2010',
  url: 'https://ns1.barcelona-dance.com/reportajes/Waacking-TyroneProctor-Eng1.php',
  credit: 'Tyrone Proctor / Barcelona Dance',
  note: 'First-generation account of disco, Hollywood imagery and community roots. His terminology is one participant’s account, not a settled naming chronology.'
};

const classLink = {
  title: 'Waacking Basics with Princess Lockerooo',
  url: 'https://www.waackingclass.com/learn',
  credit: 'Princess Lockerooo — official course, purchase may be required'
};

const armSetup = 'For this isolated arm study, use a comfortable stationary stance. The cited written lessons do not prescribe a foot pattern or mandatory weight transfer; add travelling only after the arm route is clear.';

export const waacking = {
  id: 'waacking',
  name: 'Waacking',
  tagline: 'Arm pathways. Clear shapes. Your own expression.',
  description: 'Explore specific arm techniques and posing while keeping the dance’s Los Angeles queer club roots in view. These are teacher-attributed foundations, not an exhaustive or universal system.',
  historyReview: {
    checkedAt,
    note: 'Rechecked Proctor’s interview, Manoel’s interview, Columbia’s event archive, UW Bothell’s Bragin research page, Document Journal’s practitioner interview and the journal publisher record. Corrected the Nordic Journal article author to Alyssa Briteramos. The old PDF endpoint and LA planning report could not be retrieved; those limits are recorded in the history source list. Contemporary syllabuses are not used to settle disputed origins.',
    sources: [
      { title: 'Tyrone Proctor interview', url: musicSource.url },
      { title: 'Alyssa Briteramos — publisher record and abstract', url: 'https://reference-global.com/article/10.2478/njd-2023-0017' },
      { title: 'Viktor Manoel interview', url: 'https://danseinfo.no/nyheter/interview-viktor-manoel-is-keeping-punking-alive/' },
      { title: 'Naomi Macalalad Bragin research — UW Bothell', url: 'https://www.uwb.edu/ias/news/2022/04/12/waacking' },
      { title: 'History of Waacking — Columbia / NYPL event', url: 'https://artsinitiative.columbia.edu/event/works-process-history-of-waacking-with-princess-lockerooo/' }
    ]
  },
  moves: [
    {
      id: 'lines', name: 'Lines', style: 'Waacking', type: 'technique',
      category: 'Arm foundations', aliases: [],
      description: 'Straight arm shapes placed in clear directions, in contrast to the rounded routes of rolls.',
      mechanics: [
        { label: 'Start and support', text: armSetup, sourceIds: ['lorena-basics', 'princess-syllabus'] },
        { label: 'Arm pathway', text: 'In Lorena Valenzuela’s introductory pattern, reach one arm down, sideways, then overhead. Revisit the side before lowering.', sourceIds: ['lorena-basics'] },
        { label: 'Body parts and shape', text: 'Make the shoulder-to-hand direction readable. Princess Lockerooo’s syllabus treats length and sustained linear positions as separate practice from circular rolls.', sourceIds: ['princess-syllabus', 'moov-glossary'] },
        { label: 'Timing and repeat', text: 'Learn one side before the other, then coordinate both. Practise clear arrivals slowly before changing speed; the pattern is an exercise rather than a fixed dance phrase.', sourceIds: ['lorena-basics', 'princess-syllabus'] }
      ],
      cues: ['Give each direction a clear endpoint.', 'Keep the arm long without forcing the joint.', 'Separate a straight shape from the pathway that reaches it.'],
      mistakes: ['Rushing the transitions until every direction becomes one indistinct circle.'],
      music,
      sourceIds: ['lorena-basics', 'princess-syllabus', 'moov-glossary', 'proctor-interview'],
      sources: [steezy, princess, moov, musicSource],
      verification: { status: 'source-reviewed', checkedAt, note: 'Names and written pathway checked against STEEZY/Lorena, the official WAACKINGCLASS syllabus and MOOV’s glossary. Stationary setup is a limited practice adaptation, not a claimed canonical stance. The linked video’s visible movement has not yet been independently checked.' },
      video: { status: 'pending', url: 'https://www.youtube.com/watch?v=lTZm0GVg6as', title: 'Online Tutorial Series: Waacking Dance - Lines & Twirls', credit: 'Rachel Lee (Racheezels / ScRach MarcS), published by *SCAPE Singapore', note: 'Video pending: indexed title and publisher identify a Lines and Twirls lesson, but visible Lines instruction still needs inspection. Twirls are not treated as an alternate name for Lines.' },
      classLink
    },
    {
      id: 'overheads', name: 'Overheads', style: 'Waacking', type: 'technique',
      category: 'Arm foundations', aliases: ['Overhead'],
      description: 'A raised arm pathway that passes from the upper chest toward and behind the head.',
      mechanics: [
        { label: 'Start and support', text: armSetup, sourceIds: ['lorena-basics', 'princess-syllabus'] },
        { label: 'Starting position', text: 'Begin with hands close to the collarbones in the introductory version described by STEEZY.', sourceIds: ['lorena-basics'] },
        { label: 'Movement path', text: 'Send the hands upward and toward the back of the neck. The chest may respond as the arms pass back; do not substitute a forced backbend.', sourceIds: ['lorena-basics', 'moov-glossary'] },
        { label: 'Timing and repeat', text: 'Follow the route slowly and reset to the starting position before repeating. The official syllabus develops overheads at different speeds; no one duration defines the technique.', sourceIds: ['princess-syllabus'] }
      ],
      cues: ['Let the arms pass the head rather than moving the head out of their way.', 'Stay within a comfortable shoulder range.', 'Make the pathway clear before speeding up.'],
      mistakes: ['Forcing the hands farther behind the head by arching the back or straining the shoulders.'],
      music,
      context: 'DanceWithAbby’s candidate tutorial calls its version “Overhead” or “Bolo.” Other teachers use Bolo for related rolling actions, so Bolo is not asserted here as an exact universal synonym.',
      sourceIds: ['lorena-basics', 'princess-syllabus', 'moov-glossary', 'proctor-interview'],
      sources: [steezy, princess, moov, musicSource],
      verification: { status: 'source-reviewed', checkedAt, note: 'Written name and chest-to-behind-head route checked against Lorena’s introductory lesson and MOOV’s glossary; Princess Lockerooo’s syllabus corroborates the technique and slow/fast practice. No fixed footwork or lineage claim is supplied. Candidate tutorial title/description checked; visible execution still pending.' },
      video: { status: 'pending', url: 'https://www.youtube.com/watch?v=MlbFf0nWwQY', title: 'Waacking Tutorial For Beginners | How To Waack - Part 2 | DanceWithAbby', credit: 'Abhilasha Jain / DanceWithAbby', note: 'Video pending: the publisher’s description specifically names Overhead/Bolo; visible content and playback must still be checked.' },
      classLink
    },
    {
      id: 'rolls', name: 'Rolls', style: 'Waacking', type: 'technique',
      category: 'Arm foundations', aliases: ['Arm rolls'],
      description: 'Rounded arm movements that wrap around the upper body and head instead of stopping at straight lines.',
      mechanics: [
        { label: 'Start and support', text: armSetup, sourceIds: ['lorena-basics', 'princess-syllabus'] },
        { label: 'Starting position', text: 'Begin with one arm lowered beside the body.', sourceIds: ['lorena-basics'] },
        { label: 'Movement path', text: 'Lorena’s introductory two-roll version first brings the arm around the chest, then carries a second roll toward the back of the neck.', sourceIds: ['lorena-basics'] },
        { label: 'Body parts and repeat', text: 'Coordinate wrist, elbow and shoulder rather than treating the action as a hand-only circle. Learn both sides individually before working together; return to the side to reset.', sourceIds: ['lorena-basics', 'princess-syllabus', 'moov-glossary'] },
        { label: 'Timing', text: 'Begin with an unhurried continuous pathway. Slow and faster drills in the official syllabus develop coordination without assigning a compulsory count to every roll.', sourceIds: ['princess-syllabus'] }
      ],
      cues: ['Follow the whole arm’s route, not only the hand.', 'Keep the circle controlled before adding speed.', 'Distinguish the chest-level route from the route behind the head.'],
      mistakes: ['Moving only the wrist while losing the arm’s larger circular pathway.'],
      music,
      context: '“Rolls” covers a family of techniques. This entry identifies the cited beginner two-roll pathway; it does not claim every teacher’s roll is identical.',
      sourceIds: ['lorena-basics', 'princess-syllabus', 'moov-glossary', 'proctor-interview'],
      sources: [steezy, princess, moov, musicSource],
      verification: { status: 'source-reviewed', checkedAt, note: 'The beginner route and name were checked against Lorena’s written lesson, Princess Lockerooo’s named arm techniques and MOOV’s definitions. This is not a visually verified transcription of the candidate video or a claim that wrist rolls and every arm-roll variation are interchangeable.' },
      video: { status: 'pending', url: 'https://www.youtube.com/watch?v=QeFBpG2XTkk', title: 'Waacking Tutorial | The Rolls', credit: 'Sandra / Tuiwok Talento', note: 'Video pending: exact Rolls title and publisher metadata checked; playback and the demonstrated variation still require visible-content inspection.' },
      classLink
    },
    {
      id: 'posing', name: 'Posing', style: 'Waacking', type: 'technique',
      category: 'Presentation foundations', aliases: [],
      description: 'An intentional full-body shape, with gaze, hands and expression helping a musical moment read clearly.',
      mechanics: [
        { label: 'Start', text: 'In Princess Lockerooo’s posing drill, first choose a pose and refine the fingers, focus and facial expression. Return to a neutral stance.', sourceIds: ['princess-posing'] },
        { label: 'Support and shape', text: 'Decide which foot supports the pose and keep that support repeatable. The drill leaves the particular stance to the dancer rather than prescribing one universal pose.', sourceIds: ['princess-posing', 'moov-glossary'] },
        { label: 'Arrive on the music', text: 'Practise entering the shape on a chosen recurring beat, then reset. Make the entrance as intentional as the held image.', sourceIds: ['princess-posing'] },
        { label: 'Repeat and connect', text: 'Learn another distinct pose, then travel between the two. Later, put arm movement between the poses while preserving their musical arrival points.', sourceIds: ['princess-posing'] }
      ],
      cues: ['Include the eyes and fingers in the shape.', 'Choose an intention you can express.', 'Keep the arrival recognizable when you connect poses.'],
      mistakes: ['Copying an outline while leaving the gaze, hands and intention undecided.'],
      music: 'In the cited drill the pose lands on a recurring musical point. That is a practice choice: freestyle posing can respond to vocals, breaks or other accents instead of following one compulsory count.',
      context: 'This is a broad expressive technique, not a single named step. Princess Lockerooo attributes imagery in her practice to classic film-star poses; that does not establish an inventor for every pose.',
      sourceIds: ['princess-posing', 'moov-glossary'],
      sources: [
        { id: 'princess-posing', title: 'Princess Lockerooo’s Lesson Plan on Waacking', url: 'https://dance-teacher.com/princess-lockerooos-lesson-plan-on-waacking/', credit: 'Princess Lockerooo, interviewed by Kathryn Holmes / Dance Teacher', note: 'Named practitioner’s step-by-step posing exercise. Indexed article text was readable; direct page retrieval returned 403. An embedded video was not inspected.' },
        moov
      ],
      verification: { status: 'limited', checkedAt, note: 'The teacher-attributed posing drill was checked in the indexed article text and corroborated by MOOV’s glossary. Direct article access was blocked (403), so this is marked limited. No demonstration is claimed verified.' },
      video: { status: 'pending', note: 'Video pending: no exact, accessible posing demonstration was visually verified. The written lesson remains credited above.' },
      classLink
    }
  ]
};
