// ═══════════════════════════════════════════════════════════
// 🎧 TEMPO DETECTION
// ═══════════════════════════════════════════════════════════
// Estimates the BPM of music from raw audio samples, plus where its beats
// and its "1" fall, so the metronome can count along with whatever is playing.
//
// The audio comes from the browser tab itself where the browser allows it
// (desktop Chrome and Edge share tab audio, iframe players included), and
// from the microphone everywhere else. See useTempoListener.js.
//
// The method is the classic one for dance music:
//   1. Turn the audio into an onset-strength envelope: how sharply the energy
//      rises, frame by frame. Kicks, snares and hats all show up as peaks.
//   2. Autocorrelate the envelope. A steady beat repeats every N frames, so
//      the autocorrelation peaks at that lag.
//   3. Prefer tempos near 120 BPM to avoid half/double-time errors, then let
//      the caller fold the result into the style's usual range.
//   4. Slide a comb of that period over the envelope to find where the beats
//      sit, refine the period by fitting a line through the actual hits, and
//      take the beat with the heaviest low end (kick, bass) as the "1".
//
// Pure functions, no Web Audio, so they run (and are tested) in Node.

/** How long to listen. Long enough for a stable estimate, short enough to wait for. */
export const LISTEN_SECONDS = 10;

/** Onset envelope frames per second. 5 ms frames give ~1 BPM lag steps at 120 BPM. */
const FRAME_RATE = 200;

/** Below this RMS the input is effectively silence. */
const SILENCE_RMS = 1e-4;

/** Normalised autocorrelation below this means there is no steady beat to lock onto. */
const MIN_CONFIDENCE = 0.1;

/**
 * Average onset strength at the detected beats below this means the
 * "pattern" is ripple, not hits. Onsets are level-relative, so this holds
 * for quiet and loud input alike: drums score around 1, a held chord or
 * room noise under 0.1.
 */
const MIN_HIT_STRENGTH = 0.25;

/** Triangular moving average over `taps` frames (odd). */
function smooth(values, taps) {
    const half = (taps - 1) / 2;
    const out = new Float64Array(values.length);
    for (let f = 0; f < values.length; f++) {
        let sum = 0;
        let weight = 0;
        for (let k = -half; k <= half; k++) {
            const i = f + k;
            if (i < 0 || i >= values.length) continue;
            const w = half + 1 - Math.abs(k);
            sum += values[i] * w;
            weight += w;
        }
        out[f] = sum / weight;
    }
    return out;
}

/** Rising energy, minus slow swells, blurred over ~25 ms. */
function toOnset(rawBand, frameRate) {
    // Average the energy over ~30 ms first. Rhythm lives well below 20 Hz;
    // faster wobble, such as two held notes beating against each other at
    // 40 to 110 Hz, would otherwise read as a stream of tiny hits.
    const band = smooth(rawBand, 7);
    const frames = band.length;

    // Log-compress relative to the average level, so a quiet room and a loud
    // one give the same shape.
    let mean = 0;
    for (let f = 0; f < frames; f++) mean += band[f];
    mean = mean / frames || 1;
    const level = band.map(e => Math.log1p((10 * e) / mean));

    // Rising energy only: a hit, not its decay.
    const onset = new Float64Array(frames);
    for (let f = 1; f < frames; f++) onset[f] = Math.max(0, level[f] - level[f - 1]);

    // Subtract a moving average (~0.25 s) so slow swells don't read as beats.
    const half = Math.round(frameRate * 0.125);
    const prefix = new Float64Array(frames + 1);
    for (let f = 0; f < frames; f++) prefix[f + 1] = prefix[f] + onset[f];
    const peaks = new Float64Array(frames);
    for (let f = 0; f < frames; f++) {
        const lo = Math.max(0, f - half);
        const hi = Math.min(frames, f + half + 1);
        peaks[f] = Math.max(0, onset[f] - (prefix[hi] - prefix[lo]) / (hi - lo));
    }

    // Blur each hit over ~25 ms. Raw onsets are one frame wide, so a beat
    // that falls between two frame lags would otherwise score far below one
    // that happens to land on a whole frame.
    return smooth(peaks, 5);
}

/**
 * Onset envelopes for three bands: low (kick, bass), the full signal, and
 * high (snare, clap, hats). Summing them is a cheap stand-in for multi-band
 * spectral flux: a snare's noise counts in the full and high bands, so the
 * backbeat on 2 and 4 weighs as much as a kick, and syncopated kicks on the
 * off-beats can't pull the beat grid onto the "and".
 */
function onsetBands(samples, sampleRate) {
    const hop = Math.max(1, Math.round(sampleRate / FRAME_RATE));
    const frameRate = sampleRate / hop;   // exact, since the hop is whole samples
    const frames = Math.floor(samples.length / hop);
    const low = new Float64Array(frames);
    const full = new Float64Array(frames);
    const high = new Float64Array(frames);

    // One-pole low-pass at ~180 Hz for the low band; the signal minus a
    // ~1.5 kHz low-pass for the high band.
    const aLow = Math.exp((-2 * Math.PI * 180) / sampleRate);
    const aMid = Math.exp((-2 * Math.PI * 1500) / sampleRate);
    let lp = 0;
    let mp = 0;
    for (let f = 0; f < frames; f++) {
        let eLow = 0;
        let eFull = 0;
        let eHigh = 0;
        const start = f * hop;
        for (let i = start; i < start + hop; i++) {
            const x = samples[i];
            lp = (1 - aLow) * x + aLow * lp;
            mp = (1 - aMid) * x + aMid * mp;
            const hp = x - mp;
            eLow += lp * lp;
            eFull += x * x;
            eHigh += hp * hp;
        }
        low[f] = eLow / hop;
        full[f] = eFull / hop;
        high[f] = eHigh / hop;
    }

    const lowOnset = toOnset(low, frameRate);
    const fullOnset = toOnset(full, frameRate);
    const highOnset = toOnset(high, frameRate);
    const combined = lowOnset.map((v, f) => v + fullOnset[f] + highOnset[f]);
    return { envelope: combined, low: lowOnset, frameRate };
}

/** Combined onset strength per frame. */
export function onsetEnvelope(samples, sampleRate) {
    return onsetBands(samples, sampleRate).envelope;
}

/** Linear interpolation into a frame array; 0 outside it. */
const sampleAt = (array, position) => {
    const i = Math.floor(position);
    if (i < 0 || i + 1 >= array.length) return 0;
    const t = position - i;
    return array[i] * (1 - t) + array[i + 1] * t;
};

/** Weight that prefers tempos near 120 BPM: a log-Gaussian, one octave wide. */
const tempoPrior = (bpm) => Math.exp(-0.5 * Math.log2(bpm / 120) ** 2);

/** Beat period (in frames) from the autocorrelation, or null with no steady beat. */
function findPeriod(env, frameRate, minBpm, maxBpm) {
    const n = env.length;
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
    return { period: bestLag + shift, confidence };
}

/**
 * Where the beats sit: the comb offset that collects the most onset energy,
 * then a straight-line fit through the actual hits near each predicted beat,
 * which corrects small period errors that would drift over a minute.
 */
function findBeats(env, period) {
    const n = env.length;
    let bestPhase = 0;
    let bestScore = -Infinity;
    // Squared, so the big hits (kick, snare) decide where the beat is rather
    // than a run of quiet hats on the off-beats.
    for (let phase = 0; phase < period; phase += 0.5) {
        let score = 0;
        for (let p = phase; p < n; p += period) score += sampleAt(env, p) ** 2;
        if (score > bestScore) {
            bestScore = score;
            bestPhase = phase;
        }
    }

    // Centre of mass of the envelope within ±12% of each predicted beat.
    const window = Math.max(2, Math.round(period * 0.12));
    let max = 0;
    for (let i = 0; i < n; i++) max = Math.max(max, env[i]);
    const points = [];
    for (let k = 0; bestPhase + k * period < n; k++) {
        const centre = Math.round(bestPhase + k * period);
        let sum = 0;
        let weighted = 0;
        for (let i = Math.max(0, centre - window); i <= Math.min(n - 1, centre + window); i++) {
            sum += env[i];
            weighted += env[i] * i;
        }
        if (sum > 0 && sum / (2 * window + 1) > max * 0.02) points.push([k, weighted / sum]);
    }

    let phase = bestPhase;
    let refined = period;
    if (points.length >= 6) {
        const count = points.length;
        const meanK = points.reduce((s, [k]) => s + k, 0) / count;
        const meanP = points.reduce((s, [, p]) => s + p, 0) / count;
        let cov = 0;
        let varK = 0;
        for (const [k, p] of points) {
            cov += (k - meanK) * (p - meanP);
            varK += (k - meanK) ** 2;
        }
        const slope = cov / varK;
        // Only trust the fit when it agrees with the autocorrelation.
        if (Math.abs(slope - period) / period < 0.03) {
            refined = slope;
            phase = meanP - slope * meanK;
            while (phase < 0) phase += refined;
            while (phase >= refined) phase -= refined;
        }
    }
    return { phase, period: refined };
}

/**
 * Estimate the tempo of `samples` (mono, -1..1).
 *
 * @returns {{bpm: number, confidence: number, firstBeat: number, firstDownbeat: number}|null}
 *          null when the audio is silent or has no steady beat. `bpm` is
 *          unrounded. `firstBeat` and `firstDownbeat` are seconds from the
 *          start of `samples`; the "1" is a best guess from where the low end
 *          (kick, bass) hits hardest across the bar.
 */
export function estimateTempo(samples, sampleRate, { minBpm = 70, maxBpm = 180 } = {}) {
    if (!samples?.length || !sampleRate) return null;

    let sumSquares = 0;
    for (let i = 0; i < samples.length; i++) sumSquares += samples[i] * samples[i];
    if (Math.sqrt(sumSquares / samples.length) < SILENCE_RMS) return null;

    const { envelope, low, frameRate } = onsetBands(samples, sampleRate);
    if (envelope.length < frameRate * 4) return null;   // under ~4 s is too short to trust

    const found = findPeriod(envelope, frameRate, minBpm, maxBpm);
    if (!found) return null;
    const { phase, period } = findBeats(envelope, found.period);

    let hits = 0;
    let beats = 0;
    for (let p = phase; p < envelope.length; p += period) {
        let peak = 0;
        for (let d = -3; d <= 3; d++) peak = Math.max(peak, sampleAt(envelope, p + d));
        hits += peak;
        beats++;
    }
    if (!beats || hits / beats < MIN_HIT_STRENGTH) return null;

    // The "1": of the four beats in a bar, the one with the heaviest low end.
    let downbeat = 0;
    let heaviest = -Infinity;
    for (let b = 0; b < 4; b++) {
        let weight = 0;
        for (let p = phase + b * period; p < low.length; p += 4 * period) {
            weight += sampleAt(low, p) + 0.25 * sampleAt(envelope, p);
        }
        if (weight > heaviest) {
            heaviest = weight;
            downbeat = b;
        }
    }

    // A frame's onset marks energy rising within it; its centre is the best
    // single estimate of when the hit landed.
    const toSeconds = (frame) => (frame + 0.5) / frameRate;
    return {
        bpm: (60 * frameRate) / period,
        confidence: found.confidence,
        firstBeat: toSeconds(phase),
        firstDownbeat: toSeconds(phase + downbeat * period)
    };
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
