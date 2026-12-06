import { describe, it, expect } from 'vitest';
import { estimateTempo, foldToRange, LISTEN_SECONDS } from './tempo-detect';

const SR = 22050;

/** Deterministic noise so a failure can be reproduced. */
function rng(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 2 ** 32 * 2 - 1;
    };
}

/** Mix drum hits into a buffer. `hits` lists [timeSeconds, kind]. */
function render(hits, seconds, { noise = 0.01, seed = 1, sr = SR, pad = 0 } = {}) {
    const out = new Float32Array(Math.round(seconds * sr));
    const random = rng(seed);
    for (let i = 0; i < out.length; i++) {
        const time = i / sr;
        // A sustained minor chord with a slow swell and slight vibrato, like a
        // synth pad. (Perfectly locked sine tones beat against each other in
        // an envelope that repeats exactly, which no real pad does.)
        const wobble = (rate, depth) => depth * Math.sin(2 * Math.PI * rate * time) / (2 * Math.PI * rate);
        const chord = pad * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.15 * time))
            * (Math.sin(2 * Math.PI * (220 * time + wobble(4.7, 1.2)))
                + Math.sin(2 * Math.PI * (261.6 * time + wobble(5.3, 1.5)))
                + Math.sin(2 * Math.PI * (329.6 * time + wobble(4.1, 1.8)))) / 3;
        out[i] = noise * random() + chord;
    }
    for (const [t, kind] of hits) {
        const start = Math.round(t * sr);
        const length = Math.round((kind === 'kick' ? 0.15 : kind === 'snare' ? 0.12 : kind === 'hat' ? 0.03 : kind === 'bass' ? 0.3 : 0.02) * sr);
        for (let i = 0; i < length && start + i < out.length; i++) {
            const time = i / sr;
            let v;
            if (kind === 'kick') v = Math.sin(2 * Math.PI * (55 + 60 * Math.exp(-time * 40)) * time) * Math.exp(-time * 25);
            else if (kind === 'snare') v = (0.6 * random() + 0.4 * Math.sin(2 * Math.PI * 190 * time)) * Math.exp(-time * 30);
            else if (kind === 'hat') v = 0.35 * random() * Math.exp(-time * 120);
            else if (kind === 'bass') v = 0.6 * Math.sin(2 * Math.PI * 49 * time) * Math.min(1, time * 200) * Math.exp(-time * 6);
            else v = Math.sin(2 * Math.PI * 1000 * time) * Math.exp(-time * 200);   // click
            out[start + i] += 0.8 * v;
        }
    }
    return out;
}

/** Beat times for a pattern repeated over `seconds`. Steps are in beats. */
function pattern(bpm, seconds, steps, offset = 0.13) {
    const beat = 60 / bpm;
    const hits = [];
    for (let bar = 0; offset + bar * 4 * beat < seconds; bar++) {
        for (const [step, kind] of steps) hits.push([offset + (bar * 4 + step) * beat, kind]);
    }
    return hits;
}

/** Distance between two times, ignoring whole cycles of `cycle` seconds. */
const offBy = (a, b, cycle) => {
    const d = (((a - b) % cycle) + cycle) % cycle;
    return Math.min(d, cycle - d);
};

const near = (result, bpm, tolerance = 1) => {
    expect(result).not.toBeNull();
    expect(Math.abs(result.bpm - bpm)).toBeLessThanOrEqual(tolerance);
};

describe('estimateTempo', () => {
    it('finds a plain click track', () => {
        const hits = pattern(100, LISTEN_SECONDS, [[0, 'click'], [1, 'click'], [2, 'click'], [3, 'click']]);
        near(estimateTempo(render(hits, LISTEN_SECONDS), SR), 100);
    });

    it('finds a four-on-the-floor house groove', () => {
        const steps = [
            [0, 'kick'], [1, 'kick'], [2, 'kick'], [3, 'kick'],
            [0.5, 'hat'], [1.5, 'hat'], [2.5, 'hat'], [3.5, 'hat'],
            [1, 'snare'], [3, 'snare'],
        ];
        near(estimateTempo(render(pattern(124, LISTEN_SECONDS, steps), LISTEN_SECONDS, { seed: 2 }), SR), 124);
    });

    it('finds a boom-bap hip-hop groove', () => {
        const steps = [
            [0, 'kick'], [1.5, 'kick'], [2.5, 'kick'],
            [1, 'snare'], [3, 'snare'],
            ...[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map(s => [s, 'hat']),
        ];
        near(estimateTempo(render(pattern(92, LISTEN_SECONDS, steps), LISTEN_SECONDS, { seed: 3 }), SR), 92);
    });

    it('finds a slow, heavy krump groove', () => {
        const steps = [[0, 'kick'], [1, 'snare'], [2, 'kick'], [2.75, 'kick'], [3, 'snare'], [0.5, 'hat'], [1.5, 'hat'], [2.5, 'hat'], [3.5, 'hat']];
        const result = estimateTempo(render(pattern(85, LISTEN_SECONDS, steps), LISTEN_SECONDS, { seed: 4 }), SR);
        expect(result).not.toBeNull();
        // Folding into the krump range settles any half/double-time reading.
        expect(Math.abs(foldToRange(result.bpm, { min: 70, max: 100 }) - 85)).toBeLessThanOrEqual(1);
    });

    it('copes with a swung groove and loud background noise', () => {
        const steps = [
            [0, 'kick'], [1, 'snare'], [2, 'kick'], [3, 'snare'],
            [0.66, 'hat'], [1.66, 'hat'], [2.66, 'hat'], [3.66, 'hat'],
        ];
        near(estimateTempo(render(pattern(118, LISTEN_SECONDS, steps), LISTEN_SECONDS, { noise: 0.08, seed: 5 }), SR), 118);
    });

    it('gives the same answer at a 44.1 kHz sample rate', () => {
        const steps = [[0, 'kick'], [1, 'kick'], [2, 'kick'], [3, 'kick'], [0.5, 'hat'], [1.5, 'hat'], [2.5, 'hat'], [3.5, 'hat']];
        const result = estimateTempo(render(pattern(126, LISTEN_SECONDS, steps), LISTEN_SECONDS, { seed: 7, sr: 44100 }), 44100);
        near(result, 126, 0.5);
    });

    it('finds the beats and the 1 in a groove with bass and a chord pad', () => {
        const bpm = 96;
        const steps = [
            [0, 'kick'], [0, 'bass'], [1.5, 'kick'], [2.5, 'kick'], [2.5, 'bass'],
            [1, 'snare'], [3, 'snare'],
            ...[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map(s => [s, 'hat']),
        ];
        const offset = 0.41;
        const result = estimateTempo(render(pattern(bpm, LISTEN_SECONDS, steps, offset), LISTEN_SECONDS, { seed: 8, pad: 0.25 }), SR);
        near(result, bpm, 0.5);
        const beat = 60 / bpm;
        expect(offBy(result.firstBeat, offset, beat)).toBeLessThan(0.025);
        expect(offBy(result.firstDownbeat, offset, 4 * beat)).toBeLessThan(0.025);
    });

    it('places house beats precisely enough not to drift over a minute', () => {
        const bpm = 123.5;
        const steps = [[0, 'kick'], [1, 'kick'], [2, 'kick'], [3, 'kick'], [0.5, 'hat'], [1.5, 'hat'], [2.5, 'hat'], [3.5, 'hat'], [0, 'bass'], [2.5, 'bass']];
        const offset = 0.27;
        const result = estimateTempo(render(pattern(bpm, LISTEN_SECONDS, steps, offset), LISTEN_SECONDS, { seed: 9, sr: 44100, pad: 0.2 }), 44100);
        near(result, bpm, 0.15);
        expect(offBy(result.firstBeat, offset, 60 / bpm)).toBeLessThan(0.02);
        // The bass on the 1 marks the bar.
        expect(offBy(result.firstDownbeat, offset, 240 / bpm)).toBeLessThan(0.02);
    });

    it('returns null for a pad with no beat', () => {
        expect(estimateTempo(render([], LISTEN_SECONDS, { seed: 10, pad: 0.4 }), SR)).toBeNull();
    });

    it('returns null for silence', () => {
        expect(estimateTempo(new Float32Array(SR * LISTEN_SECONDS), SR)).toBeNull();
    });

    it('returns null for noise with no beat', () => {
        expect(estimateTempo(render([], LISTEN_SECONDS, { noise: 0.2, seed: 6 }), SR)).toBeNull();
    });

    it('returns null when there is too little audio', () => {
        const hits = pattern(120, 2, [[0, 'click'], [1, 'click'], [2, 'click'], [3, 'click']]);
        expect(estimateTempo(render(hits, 2), SR)).toBeNull();
    });
});

describe('foldToRange', () => {
    it('doubles a half-time reading into the range', () => {
        expect(foldToRange(62, { min: 120, max: 130 })).toBe(124);
    });

    it('halves a double-time reading into the range', () => {
        expect(foldToRange(170, { min: 70, max: 100 })).toBe(85);
    });

    it('keeps a reading already in range', () => {
        expect(foldToRange(92, { min: 85, max: 100 })).toBe(92);
    });

    it('picks the closest reading when none is in range', () => {
        expect(foldToRange(140, { min: 85, max: 100 })).toBe(70);
        expect(foldToRange(105, { min: 85, max: 100 })).toBe(105);
    });

    it('passes the reading through without a range', () => {
        expect(foldToRange(123.4)).toBe(123.4);
    });
});
