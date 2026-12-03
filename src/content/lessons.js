// What a move page shows in this iteration: short how-to steps and one
// demonstration video. Steps are plain-language summaries of the sourced
// mechanics kept in each style file. Videos are the ones the site owner has
// watched and confirmed; a move without a confirmed link shows no video.
const confirmedAt = '2026-12-03';

const confirmed = (url, title) => ({
    status: 'verified',
    url,
    title,
    note: 'Demonstration confirmed by the site owner.',
    visualCheck: { checkedAt: confirmedAt, note: 'Watched and confirmed by the site owner as a demonstration of this move.' },
});

const awaitingLink = { status: 'pending', note: 'A confirmed demonstration has been named for this move, but its link has not been added yet.' };

export const lessons = {
    waacking: {
        posing: {
            steps: [
                'Pick one pose and refine it: fingers, focus and facial expression all count.',
                'Know which foot holds you up, so you can hit the same pose every time.',
                'Arrive in the pose on a beat you choose, hold it, then reset to neutral.',
                'Learn a second pose and travel between the two, landing each one on the music.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=AG74EpfwVuE', 'Online Tutorial Series: Waacking Dance - Poses'),
        },
        lines: {
            steps: [
                'Stand comfortably in place and work one arm at a time.',
                'Reach the arm down, out to the side, then overhead.',
                'Come back through the side before lowering, keeping the arm long and straight.',
                'Make each position clear before speeding up, then try both arms together.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=lTZm0GVg6as', 'Online Tutorial Series: Waacking Dance - Lines & Twirls'),
        },
        overheads: {
            steps: [
                'Start with your hands close to your collarbones.',
                'Send the hands up and back toward the back of your neck.',
                'Let the chest respond as the arms pass back, without forcing a backbend.',
                'Return to the start and repeat, slowly at first, then at different speeds.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=XXI5YCKAbMA', 'OVERHEADS- Whacking Dance Tutorial'),
        },
        rolls: {
            steps: [
                'Start with one arm lowered by your side.',
                'Roll the arm around the front of your chest.',
                'Carry a second roll up toward the back of your neck, using wrist, elbow and shoulder together.',
                'Return to the side, then learn the other arm before rolling both together.',
            ],
            video: awaitingLink,
        },
    },
    'hip-hop': {
        'running-man': {
            steps: [
                'Stand tall with soft knees and find a down bounce.',
                'Stand on the left foot and lift the right knee.',
                'Put the right foot down as the left foot slides back underneath you.',
                'Lift the left knee and switch, sliding the right foot back. Add arm pumps once the feet flow.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=6nE45fr_B7s', 'Hip Hop Dance Tutorial - Running Man'),
        },
        'roger-rabbit': {
            steps: [
                'Bend your knees and rock your chest gently back and forward.',
                'Kick the right foot behind you and open the arms as the chest rocks back.',
                'Swap feet: land on the right, send the left foot forward, and close the arms.',
                'Circle the left foot behind and repeat on the other side with light skips.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=35sk_G8Vf9o', 'Hip Hop Dance Tutorial - THE ROGER RABBIT'),
        },
        'bart-simpson': {
            steps: [
                'Face forward with soft knees and a relaxed side-to-side bounce.',
                'Step right and drag the left foot along the floor to meet it.',
                'Turn toward the right as you travel; sweep the arms left and look right.',
                'Step left, drag the right foot in, look left and sweep the arms right.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=WLKdcddVyAA', 'Hip Hop Dance Tutorial - Bart Simpson'),
        },
        'steve-martin': {
            steps: [
                'Bounce loosely to the beat and rock your chest forward and back.',
                'Turn to one side. Kick one foot back toward you, then step back onto it.',
                'On the next bounce, lift the other knee up to about hip height.',
                'Step, kick back and swivel to face the other side, letting the arms swing as you turn.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=4stV96W6G-I', 'Hip Hop Dance Tutorial - Steve Martin'),
        },
    },
    house: {
        jack: {
            steps: [
                'Start in place with soft knees.',
                'Let a wave rise from the knees through the hips and chest, moving the torso forward and back.',
                'Go slowly at first, over two or four beats, then match the pulse of the record.',
                'Keep the jack going and add simple footwork only once it feels steady.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=UPZVAe8pKhI', 'House Dance Tutorial - Basic Jack'),
        },
        'loose-legs': {
            steps: [
                'Step the left foot out about shoulder width.',
                'Step onto the right foot in place or slightly behind.',
                'Tap the left heel to the floor without putting weight on it, then bring the foot back.',
                'Mirror it to the right. Keep the knees loose and the groove going.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=1ZP4rd_oHmw', 'House Dance Tutorial - Loose Legs'),
        },
        'pas-de-bourree': {
            steps: [
                'Leave a little space between your feet.',
                'Cross the left foot behind the right and step onto it.',
                'Step onto the right foot, then step the left foot back out to the side.',
                'Mirror it to the other side, staying light on the balls of the feet.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=vDs3WOdqM_Q', 'House Dance Tutorial - Pas De Bourree'),
        },
        shuffle: {
            steps: [
                'Stay upright with your weight over the balls of your feet.',
                'Kick the left lower leg out on a diagonal as the right foot springs slightly left.',
                'Land on the left, kick the right leg out, then pull it back in with a sharper accent.',
                'Reverse and travel right. Keep the kicks low and the bounce small.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=7-Ly3ICovLE', 'House Dance Tutorial - Shuffle'),
        },
        'heel-step': {
            steps: [
                'Start with your feet close together.',
                'Bring the right foot forward and touch its heel to the floor, keeping your weight on the left.',
                'Draw the right foot back beside the left.',
                'Switch to the left heel and keep alternating, with the groove in your knees and chest.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=NGSFhejNm4I', 'House Dance Tutorial - Heel Step'),
        },
    },
    krump: {
        stomp: {
            steps: [
                'Settle into a low, grounded stance.',
                'Stand on one leg while the other gets ready.',
                'Bring the foot down with a sharp, clean stop, heel or toe.',
                'Land it on the beat, pause, then go into another stomp or into chest and arm work.',
            ],
            video: awaitingLink,
        },
        jab: {
            steps: [
                'Find a dance stance, not a boxing guard.',
                'Take the left hand down, then out in a short, direct line.',
                'Hit a clear stop at the end before you redirect.',
                'Repeat with the right hand, keeping each jab compact.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=8zv76-Mj7Cc', 'HOW TO KRUMP JABS'),
        },
        'chest-pop': {
            steps: [
                'Set a wide, steady base.',
                'Push the chest out as you breathe in.',
                'Bring it back in as you breathe out.',
                'Once it is smooth, make the pop sharper and land it on the music.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=dXa1MoiLV1E', 'KRUMP DRILLS (CHEST POPS) | BY TIGHTEYEX | Bvck University | Krump Inc.'),
        },
        'arm-swing': {
            steps: [
                'Start from a stable stance.',
                'Throw the left arm outward, bigger than a jab, and let the left foot move with it.',
                'Finish with a controlled stop so the shape reads clearly.',
                'Pause, reset, then swing again or switch sides. Start slow before speeding up.',
            ],
            video: confirmed('https://www.youtube.com/watch?v=cPNKqc12u2I', 'Tighteyex Shares his favorite KRUMP DRILLS | ARM SWING TUTORIAL | Bvck University | Krump Inc.'),
        },
    },
};
