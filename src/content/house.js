const reviewed = '2026-11-28';
const archive = {
  id: 'jardy-index',
  title: 'Individual House movement tutorials',
  url: 'https://www.house-dance.com/2024/07/24/35691/',
  credit: 'Jardy Santiago / house-dance.com',
  note: 'Original teacher index checked for movement names and individual tutorial destinations. The compilation itself is not used as an exact demonstration.'
};
const syllabus = {
  id: 'istd-house',
  title: 'Street Dance specification — House Dance',
  url: 'https://www.istd.org/documents/street-dance-medal-tests-specification/istd-s450-street-dance-medal-tests-specification-v.5-1-.pdf',
  credit: 'Imperial Society of Teachers of Dancing',
  note: 'Page 6 describes jack, footwork and lofting as one teaching framework, including a variable knees/hips/torso groove. Its simplified origin account is not treated as definitive dance history.'
};
const course = {
  title: 'House Dance course information',
  url: 'https://www.house-dance.com/faqs/',
  credit: 'Jardy Santiago'
};
const pending = (url, title, credit) => ({
  status: 'pending', url, title, credit,
  note: 'Video pending. A direct individual tutorial was located, but playback and visible movement content were not inspected. This is a candidate resource, not a verified demonstration.'
});

export const house = {
  id: 'house',
  name: 'House',
  tagline: 'Find the groove. Let the feet follow.',
  description: 'Explore the jack and named footwork in a social, music-led club dance. These are credited teaching versions, not a universal syllabus or a claim that one city invented every step.',
  historyReview: {
    checkedAt: reviewed,
    note: 'Chicago music history was compared with Frankie Knuckles’ first-person interview and Media Burn’s archive; the Chicago/New York dance distinction and social/queer context were checked against UC Riverside and Virginia Tech. Existing citations are retained. Choose Chicago blocked direct fetch (its indexed description agreed). Pentacle’s indexed class excerpt was checked, but its full PDF could not be fetched. Resident Advisor’s official film page and credits were checked; the film was not watched. No video is represented as visually verified. No move creators or eras are assigned.',
    sources: [
      { title: 'Frankie Knuckles, 1995 interview', url: 'https://daily.redbullmusicacademy.com/2018/02/frankie-knuckles-1995-interview/' },
      { title: 'Media Burn — House Music in Chicago', url: 'https://mediaburn.org/videos/house-music-in-chicago/' },
      { title: 'UC Riverside — House is a Feeling', url: 'https://gluckprogram.ucr.edu/sites/default/files/2018-11/D49_HouseMusic.pdf' },
      { title: 'Virginia Tech — Ephrat Asherie study guide', url: 'https://artscenter.vt.edu/content/dam/artscenter_vt_edu/2021-experiences/ephrat-asherie-gallery/Styleguide_Ephrat_Final2.pdf' }
    ]
  },
  moves: [
    {
      id: 'jack', name: 'Jack', style: 'House', type: 'technique', category: 'Foundational groove',
      aliases: ['Jacking'],
      description: 'A repeating torso groove, often appearing as a wave through the knees, hips and chest. It can continue while the dancer changes footwork.',
      mechanics: [
        { label: 'Starting position', text: 'Practise in place first, before adding a step. Let the knees and hips participate rather than isolating the chest.', sourceIds: ['istd-house'] },
        { label: 'Body and weight', text: 'Keep a supported standing base while the knees, hips and torso organize the pulse; travelling is not required for this first version.', sourceIds: ['istd-house', '331-jack'] },
        { label: 'Movement path', text: 'In 331’s teaching version, let the torso move forward and back as a wave seems to rise from the knees. Other teachers may emphasize a different direction or quality.', sourceIds: ['331-jack', 'istd-house'] },
        { label: 'Timing', text: 'Begin slowly over two or four beats, as 331 recommends, before repeating the motion at the record’s pulse.', sourceIds: ['331-jack'] },
        { label: 'Repeat', text: 'Keep the torso groove continuous as you repeat; add a simple foot pattern only after the in-place rhythm feels clear.', sourceIds: ['331-jack', 'istd-house'] }
      ],
      cues: ['Let the groove connect knees, hips and torso.', 'Start slower than the track if the repetition becomes tense.', 'Keep the groove when the feet change.'],
      mistakes: ['Moving only the chest while the rest of the body stays rigid.'],
      music: 'Follow the pulse of a house record. A slower practice rate is a learning choice, not a rule that every jack has a fixed duration.',
      context: 'A foundational mechanism rather than one finite named step. The two sources explicitly allow variation in the jack’s appearance.',
      sourceIds: ['331-jack', 'istd-house'],
      sources: [
        { id: '331-jack', title: 'Jack — written tutorial', url: 'https://www.331.cz/jack-house-dance-tutorial/', credit: 'Kej, Fuffy and Leňa / 331 Dance Studio', note: 'Original Czech teaching article opened and reviewed for the forward/back torso pathway and slow practice advice. English paraphrase; its broad historical claims are not adopted.' },
        syllabus
      ],
      verification: { status: 'source-reviewed', checkedAt: reviewed, note: 'Written mechanism compared between the original 331 lesson and ISTD page 6. Video imagery not checked; the text describes a teaching version, not a universal execution standard.' },
      video: pending('https://www.youtube.com/watch?v=UPZVAe8pKhI', 'House Dance Tutorial - Basic Jack', 'Jardy Santiago'),
      classLink: course
    },
    {
      id: 'loose-legs', name: 'Loose Legs', style: 'House', type: 'move', category: 'Footwork', aliases: [],
      description: 'Alternating ball-of-foot steps and light heel presentations make the legs look loose while the body keeps dancing.',
      mechanics: [
        { label: 'Starting position', text: 'Use a small standing base with room to step to either side. This is BANRI’s side-to-side teaching version.', sourceIds: ['banri-loose'] },
        { label: 'First weight change', text: 'Step the left foot out about shoulder width, then step onto the right foot in place or slightly behind.', sourceIds: ['banri-loose'] },
        { label: 'Heel pathway', text: 'Present the left heel to the floor without loading it, then bring that foot back beside the other.', sourceIds: ['banri-loose'] },
        { label: 'Timing and body', text: 'BANRI counts the first side as 1-and-2-and. Keep the supporting knee responsive and the torso groove alive.', sourceIds: ['banri-loose', 'istd-house'] },
        { label: 'Repeat', text: 'Mirror the pattern to the right on 3-and-4-and; bring each heel back promptly so the next side can begin.', sourceIds: ['banri-loose'] }
      ],
      cues: ['The presented heel stays light.', 'Bring the heel back on the “and”.', 'Keep the torso involved, not just the feet.'],
      mistakes: ['Putting weight into the presented heel, or sitting so deeply into the supporting knee that the return becomes slow.'],
      music: 'BANRI uses beat-and subdivisions for learning the foot pattern. Keep that rhythm connected to the house groove rather than treating the feet as a separate exercise.',
      context: 'Naming is corroborated by Jardy Santiago’s own index. The written pattern follows BANRI; no sole-creator attribution is asserted.',
      sourceIds: ['banri-loose', 'jardy-index', 'istd-house'],
      sources: [
        { id: 'banri-loose', title: 'Loose Legs — rhythm, steps and common problems', url: 'https://housedance-mania.com/2019/03/27/how-to-looseleg/', credit: 'BANRI / House Dance Mania', note: 'Original Japanese teacher article opened: eight-step rhythm, unloaded heel, supporting-knee advice and quick return checked. English paraphrase. Its creator attribution is omitted because it was not independently corroborated.' },
        archive, syllabus
      ],
      verification: { status: 'source-reviewed', checkedAt: reviewed, note: 'Written mechanics checked in BANRI’s original lesson; movement name checked in Jardy’s index. Candidate video is a different teacher’s version and has not been visually compared.' },
      video: pending('https://www.youtube.com/watch?v=6z095kKq_68', 'House Dance Tutorial - Loose Legs [FULL VERSION]', 'Jardy Santiago'),
      classLink: course
    },
    {
      id: 'pas-de-bourree', name: 'Pas de Bourrée', style: 'House', type: 'move', category: 'Footwork',
      aliases: ['Pas De Bourree'],
      description: 'Three small weight changes cross one foot behind, replace the other foot, then step out again, with a continuing house groove.',
      mechanics: [
        { label: 'Starting position', text: 'Leave enough space between the feet for a small crossing step. This entry follows the 331 Dance Studio version.', sourceIds: ['331-bourree'] },
        { label: 'Cross and transfer', text: 'To begin the rightward crossing action, take the left foot behind the right and transfer weight onto it.', sourceIds: ['331-bourree'] },
        { label: 'Replace and open', text: 'Step onto the right foot, then step the left foot back out to its original side. Each step takes weight.', sourceIds: ['331-bourree'] },
        { label: 'Body and timing', text: '331 counts these three actions 1-and-2. Work lightly through the forefeet and let the jack accompany the stepping.', sourceIds: ['331-bourree'] },
        { label: 'Repeat', text: 'Mirror the crossing and opening sequence to the other side. Keep the steps small enough to change support clearly.', sourceIds: ['331-bourree'] }
      ],
      cues: ['Three steps mean three clear changes of support.', 'Keep the crossing step small.', 'Keep the jack through the foot pattern.'],
      mistakes: ['Crossing without transferring weight, then having to scramble to free the next foot.'],
      music: 'The 1-and-2 rhythm is this lesson’s learning pattern. It can sit inside a house groove; it is not an obligatory duration for every variation.',
      context: 'The same name is used in other dance forms. Here the instruction is explicitly a House version, not a ballet exercise or a claim about who introduced it to house clubs.',
      sourceIds: ['331-bourree', 'jardy-index'],
      sources: [
        { id: '331-bourree', title: 'Pas de Bourrée — written House tutorial', url: 'https://www.331.cz/pas-de-bourree-house-dance-tutorial/', credit: 'Leňa and Fuffy / 331 Dance Studio', note: 'Original Czech lesson opened and reviewed for its crossing/replacement/opening sequence, rhythm, forefoot instruction and jack. Historical etymology and inventor claims are not imported.' },
        archive
      ],
      verification: { status: 'source-reviewed', checkedAt: reviewed, note: 'Original written teacher breakdown checked; name and individual Jardy tutorial destination checked. Visible demonstration and cross-teacher differences remain unchecked.' },
      video: pending('https://www.youtube.com/watch?v=vDs3WOdqM_Q', 'House Dance Tutorial - Pas De Bourree', 'Jardy Santiago'),
      classLink: course
    },
    {
      id: 'shuffle', name: 'Shuffle', style: 'House', type: 'move', category: 'Footwork', aliases: [],
      description: 'Low diagonal kicks switch legs over quick changes of support, travelling side to side with a light rebound.',
      mechanics: [
        { label: 'Starting position', text: 'Keep the torso upright and weight responsive over the forefeet. Use BANRI’s small side-to-side version below.', sourceIds: ['banri-shuffle'] },
        { label: 'Kick and transfer', text: 'Kick the left lower leg diagonally forward while the right foot rebounds slightly left. Land on the left and send the right lower leg diagonally forward.', sourceIds: ['banri-shuffle'] },
        { label: 'Pull back', text: 'Draw the right foot back as the left supporting foot makes another small rebound left.', sourceIds: ['banri-shuffle'] },
        { label: 'Timing', text: 'BANRI organizes that side as 1-and-2. Make the last pull more accented than the first two actions.', sourceIds: ['banri-shuffle'] },
        { label: 'Repeat', text: 'Reverse the feet and travel right on 3-and-4. Keep kicks below the knee and the rebounds low.', sourceIds: ['banri-shuffle'] }
      ],
      cues: ['Stay low; do not jump straight up.', 'Aim the kicks diagonally, not directly sideways.', 'Let the lower leg kick without throwing the torso.'],
      mistakes: ['Large upward jumps or sideways torso tilts that make the weight changes late.'],
      music: 'Practise the beat-and-beat rhythm within a house pulse. BANRI teaches a stronger final action rather than making every action equally heavy.',
      context: 'This is House Shuffle, not the separate Melbourne Shuffle style. Teachers’ naming and versions differ; no universal synonym or creator is assigned.',
      sourceIds: ['banri-shuffle', 'jardy-index'],
      sources: [
        { id: 'banri-shuffle', title: 'House Shuffle — pathway, rhythm and corrections', url: 'https://housedance-mania.com/2019/04/04/how-to-shuffle/', credit: 'BANRI / House Dance Mania', note: 'Original Japanese article opened and checked for the six-action alternating pattern, forefoot support, low rebound, diagonal lower-leg kick and stronger final action. English paraphrase.' },
        archive
      ],
      verification: { status: 'source-reviewed', checkedAt: reviewed, note: 'Written mechanics and the linked exact tutorial destination were checked on BANRI’s own page. Video playback and visible content remain unverified.' },
      video: pending('https://www.youtube.com/watch?v=O3JgJqS7PoM', 'House Shuffle tutorial linked from BANRI’s written lesson', 'BANRI Jackin / House Dance Mania'),
      classLink: course
    },
    {
      id: 'heel-step', name: 'Heel Step', style: 'House', type: 'move', category: 'Footwork', aliases: [],
      description: 'A foot presents its heel forward and returns under the body, alternating sides while the supporting leg carries the weight.',
      mechanics: [
        { label: 'Starting position', text: 'Begin with the feet near each other and make space for a short forward heel presentation.', sourceIds: ['banri-heel'] },
        { label: 'Present the heel', text: 'Bring the right foot forward and lightly place its heel on the floor. Keep the weight on the supporting foot, not on that heel.', sourceIds: ['banri-heel', 'banri-weight'] },
        { label: 'Return and transfer', text: 'Draw the right foot back beside the left, making it available to support the next side.', sourceIds: ['banri-heel'] },
        { label: 'Body and timing', text: 'In BANRI’s introductory pattern, present on the beat and return on the “and”. Let the knees and torso retain the house groove.', sourceIds: ['banri-rhythm', 'istd-house'] },
        { label: 'Repeat', text: 'Alternate to the left heel, then return again. Keep the pathway compact before connecting it to other footwork.', sourceIds: ['banri-heel'] }
      ],
      cues: ['Touch the heel; do not sit on it.', 'Return underneath yourself before changing sides.', 'Keep the supporting leg responsive.'],
      mistakes: ['Loading the forward heel, which makes the return and next weight change slow.'],
      music: 'Use the on-beat presentation and off-beat return as a learning rhythm. BANRI describes the step as useful for connecting other footwork.',
      context: 'Some teachers use Heel Toe for related versions. This entry keeps BANRI’s Heel Step label; it does not merge every heel-toe pivot pattern into this move.',
      sourceIds: ['banri-heel', 'banri-weight', 'banri-rhythm', 'jardy-index', 'istd-house'],
      sources: [
        { id: 'banri-heel', title: 'Heel Step — written lesson', url: 'https://housedance-mania.com/2019/04/05/how-to-heel-step/', credit: 'BANRI / House Dance Mania', note: 'Original Japanese teacher article opened: forward heel, return, alternate sides and use as a connecting step checked.' },
        { id: 'banri-weight', title: 'Beginner House steps — Heel Step weight advice', url: 'https://housedance-mania.com/2023/05/23/house-dance-beginner-friendly-video-learn-basic-step-practice-method/', credit: 'BANRI / House Dance Mania', note: 'Original article explicitly says not to put weight on the presented heel.' },
        { id: 'banri-rhythm', title: 'Twelve foundation steps — Heel Step rhythm', url: 'https://housedance-mania.com/2019/04/05/housedance-recommend/', credit: 'BANRI / House Dance Mania', note: 'The Heel Step section specifies presentation on 1 and return on the and.' },
        archive, syllabus
      ],
      verification: { status: 'source-reviewed', checkedAt: reviewed, note: 'Mechanics, unloaded heel and rhythm checked in BANRI’s written pages. Original exact-video destination located; playback and visible execution were not checked.' },
      video: pending('https://www.youtube.com/watch?v=x3GjIP51Dsg', 'Heel Step tutorial linked from BANRI’s written lesson', 'BANRI Jackin / House Dance Mania'),
      classLink: course
    }
  ]
};
