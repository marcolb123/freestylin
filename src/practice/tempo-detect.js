// ═══════════════════════════════════════════════════════════
// 🎧 TEMPO DETECTION
// ═══════════════════════════════════════════════════════════
// Estimates the BPM of music from raw audio samples, so the metronome can
// match whatever is playing in the room.
//
// Why from the microphone rather than the player: the music plays inside a
// third-party iframe (SoundCloud, YouTube, Spotify), and the browser does not
// let this page read another origin's audio. Listening through the mic works
// for any source, including a phone or speaker that isn't this page at all.
//
// The method is the classic one for dance music:
//   1. Turn the audio into an onset-strength envelope: how sharply the energy
//      rises, frame by frame. Kicks, snares and hats all show up as peaks.
//   2. Autocorrelate the envelope. A steady beat repeats every N frames, so
//      the autocorrelation peaks at that lag.
//   3. Prefer tempos near 120 BPM to avoid half/double-time errors, then let
//      the caller fold the result into the style's usual range.
//
// Pure functions, no Web Audio, so they run (and are tested) in Node.

/** How long to listen. Long enough for a stable estimate, short enough to wait for. */
export const LISTEN_SECONDS = 10;

/** Onset envelope frames per second. 5 ms frames give ~1 BPM lag steps at 120 BPM. */
const FRAME_RATE = 200;

/** Below this RMS the input is effectively silence. */
const SILENCE_RMS = 1e-4;

/** Normalised autocorrelation below this means there is no steady beat to lock onto. */
const MIN_CONFIDENCE = 0.12;

/**
 * Onset strength per frame. Two bands: a low-passed signal that follows the
 * kick and bass, and the full signal that catches snares, claps and hats.
 */
export function onsetEnvelope(samples, sampleRate) {
    const hop = Math.max(1, Math.round(sampleRate / FRAME_RATE));
    const frames = Math.floor(samples.length / hop);
    const low = new Float64Array(frames);
    const full = new Float64Array(frames);

    // One-pole low-pass at ~180 Hz.
    const a = Math.exp((-2 * Math.PI * 180) / sampleRate);
    let lp = 0;
    for (let f = 0; f < frames; f++) {
        let eLow = 0;
        let eFull = 0;
        const start = f * hop;
        for (let i = start; i < start + hop; i++) {
            const x = samples[i];
            lp = (1 - a) * x + a * lp;
            eLow += lp * lp;
            eFull += x * x;
        }
        low[f] = eLow / hop;
        full[f] = eFull / hop;
    }

    // Log-compress relative to the average level, so a quiet room and a loud
    // one give the same shape.
    const compress = (band) => {
        let mean = 0;
        for (let f = 0; f < frames; f++) mean += band[f];
        mean = mean / frames || 1;
        for (let f = 0; f < frames; f++) band[f] = Math.log1p((10 * band[f]) / mean);
    };
    compress(low);
    compress(full);

    // Rising energy only: a hit, not its decay.
    const onset = new Float64Array(frames);
    for (let f = 1; f < frames; f++) {
        onset[f] = Math.max(0, low[f] - low[f - 1]) + Math.max(0, full[f] - full[f - 1]);
    }

    // Subtract a moving average (~0.25 s) so slow swells don't read as beats.
    const half = Math.round(FRAME_RATE * 0.125);
    const prefix = new Float64Array(frames + 1);
    for (let f = 0; f < frames; f++) prefix[f + 1] = prefix[f] + onset[f];
    const envelope = new Float64Array(frames);
    for (let f = 0; f < frames; f++) {
        const lo = Math.max(0, f - half);
        const hi = Math.min(frames, f + half + 1);
        const localMean = (prefix[hi] - prefix[lo]) / (hi - lo);
        envelope[f] = Math.max(0, onset[f] - localMean);
    }

    // Blur each hit over ~25 ms. Raw onsets are one frame wide, so a beat
    // that falls between two frame lags would otherwise score far below one
    // that happens to land on a whole frame.
    const kernel = [1, 2, 3, 2, 1];
    const smoothed = new Float64Array(frames);
    for (let f = 0; f < frames; f++) {
        let sum = 0;
        let weight = 0;
        for (let k = -2; k <= 2; k++) {
            const i = f + k;
            if (i < 0 || i >= frames) continue;
            sum += envelope[i] * kernel[k + 2];
            weight += kernel[k + 2];
        }
        smoothed[f] = sum / weight;
    }
    return smoothed;
}

/** Weight that prefers tempos near 120 BPM: a log-Gaussian, one octave wide. */
const tempoPrior = (bpm) => Math.exp(-0.5 * Math.log2(bpm / 120) ** 2);

/**
 * Estimate the tempo of `samples` (mono, -1..1).
 *
 * @returns {{bpm: number, confidence: number}|null} null when the audio is
 *          silent or has no steady beat. `bpm` is unrounded.
 */
export function estimateTempo(samples, sampleRate, { minBpm = 70, maxBpm = 180 } = {}) {
    if (!samples?.length || !sampleRate) return null;

    let sumSquares = 0;
    for (let i = 0; i < samples.length; i++) sumSquares += samples[i] * samples[i];
    if (Math.sqrt(sumSquares / samples.length) < SILENCE_RMS) return null;

    const env = onsetEnvelope(samples, sampleRate);
    const n = env.length;
    // The real frame rate, since the hop is rounded to whole samples.
    const frameRate = sampleRate / Math.max(1, Math.round(sampleRate / FRAME_RATE));
    if (n < frameRate * 4) return null;   // under ~4 s is too short to trust

    let mean = 0;
    for (let i = 0; i < n; i++) mean += env[i];
    mean /= n;
    const centred = env.map(v => v - mean);

    const minLag = Math.floor((60 * frameRate) / maxBpm);
    const maxLag = Math.ceil((60 * frameRate) / minBpm);
    const topLag = Math.min(n - 1, maxLag * 4 + 1);

    const acf = new Float64Array(topLag + 1);
    for (let lag = 0; lag <= topLag; lag++) {
        let sum = 0;
        for (let i = 0; i + lag < n; i++) sum += centred[i] * centred[i + lag];
        acf[lag] = sum / (n - lag);
    }
    if (acf[0] <= 0) return null;

    // Score each candidate beat length by how well the music repeats at 1, 2,
    // 3 and 4 beats. A real beat lines up at every one of them; a dotted
    // pattern (a kick every 1.5 beats, say) lines up at only some, which is
    // what stops a 92 BPM groove reading as 123.
    let bestLag = -1;
    let bestScore = -Infinity;
    for (let lag = Math.max(2, minLag); lag <= Math.min(maxLag, topLag - 1); lag++) {
        let comb = 0;
        for (let k = 1; k <= 4 && k * lag <= topLag; k++) comb += acf[k * lag];
        const score = comb * tempoPrior((60 * frameRate) / lag);
        if (score > bestScore) {
            bestScore = score;
            bestLag = lag;
        }
    }
    if (bestLag < 0) return null;

    const confidence = acf[bestLag] / acf[0];
    if (!(confidence >= MIN_CONFIDENCE)) return null;

    // Parabolic interpolation around the peak for sub-frame precision.
    const y0 = acf[bestLag - 1];
    const y1 = acf[bestLag];
    const y2 = acf[bestLag + 1];
    const denom = y0 - 2 * y1 + y2;
    const shift = denom < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (y0 - y2)) / denom)) : 0;

    return { bpm: (60 * frameRate) / (bestLag + shift), confidence };
}

/**
 * Pick the half-, normal- or double-time reading that sits in the style's
 * usual range. Detection can't tell 85 from 170; the style can.
 */
export function foldToRange(bpm, range) {
    if (!range) return bpm;
    const candidates = [bpm / 2, bpm, bpm * 2];
    const inRange = candidates.filter(c => c >= range.min && c <= range.max);
    if (inRange.length) {
        return inRange.reduce((best, c) => (Math.abs(c - bpm) < Math.abs(best - bpm) ? c : best));
    }
    const distance = (c) => (c < range.min ? range.min - c : c - range.max);
    return candidates.reduce((best, c) => (distance(c) < distance(best) ? c : best));
}
