import { useCallback, useEffect, useRef, useState } from 'react';
import { LISTEN_SECONDS, estimateTempo, foldToRange } from './tempo-detect';

const IDLE = { status: 'idle', progress: 0, bpm: null, message: '' };

/**
 * Listen to the room through the microphone for a few seconds and estimate
 * the tempo of whatever music is playing.
 *
 * Echo cancellation, noise suppression and auto gain are switched off: they
 * are built for voices and treat steady music as noise to remove, which would
 * flatten exactly the beat we are listening for.
 */
export function useTempoListener() {
    const [state, setState] = useState(IDLE);
    const stopRef = useRef(null);
    // Identifies the current attempt, so a cancel during the permission
    // prompt still wins once the prompt is answered.
    const attemptRef = useRef(null);

    useEffect(() => () => stopRef.current?.(), []);

    const cancel = useCallback(() => {
        attemptRef.current = null;
        stopRef.current?.();
        setState(IDLE);
    }, []);

    /**
     * @param {{range?: {min:number,max:number}, onTempo: (bpm:number) => void}} options
     */
    const listen = useCallback(async ({ range, onTempo }) => {
        if (attemptRef.current) return;
        if (!navigator.mediaDevices?.getUserMedia) {
            setState({ ...IDLE, status: 'error', message: 'This browser can’t use the microphone. Use Tap instead.' });
            return;
        }
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) {
            setState({ ...IDLE, status: 'error', message: 'This browser can’t analyse audio. Use Tap instead.' });
            return;
        }

        const attempt = {};
        attemptRef.current = attempt;
        const settle = (next) => {
            if (attemptRef.current !== attempt) return;
            attemptRef.current = null;
            setState(next);
        };
        setState({ ...IDLE, status: 'listening' });
        // Created inside the click, before any await, so iOS lets it run.
        const ctx = new Ctx();
        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
            });
        } catch (error) {
            ctx.close().catch(() => {});
            settle({
                ...IDLE,
                status: 'error',
                message: error?.name === 'NotAllowedError'
                    ? 'Microphone access is blocked. Allow it for this site to match the music.'
                    : 'Couldn’t open the microphone.'
            });
            return;
        }

        if (attemptRef.current !== attempt) {
            stream.getTracks().forEach(track => track.stop());
            ctx.close().catch(() => {});
            return;
        }

        const source = ctx.createMediaStreamSource(stream);
        // ScriptProcessorNode is deprecated but runs in every browser that has
        // a microphone API, Safari included, and needs no separate module file.
        const processor = ctx.createScriptProcessor(4096, 1, 1);
        // Route through silence so the processor keeps running without
        // playing the microphone back through the speakers.
        const silence = ctx.createGain();
        silence.gain.value = 0;
        source.connect(processor);
        processor.connect(silence);
        silence.connect(ctx.destination);

        const target = Math.round(ctx.sampleRate * LISTEN_SECONDS);
        const buffer = new Float32Array(target);
        let filled = 0;
        let finish;
        const captured = new Promise(resolve => { finish = resolve; });

        let stopped = false;
        const stop = () => {
            if (stopped) return;
            stopped = true;
            processor.onaudioprocess = null;
            source.disconnect();
            processor.disconnect();
            silence.disconnect();
            stream.getTracks().forEach(track => track.stop());
            ctx.close().catch(() => {});
            stopRef.current = null;
            finish(false);
        };
        stopRef.current = stop;

        let lastShown = 0;
        processor.onaudioprocess = (event) => {
            const input = event.inputBuffer.getChannelData(0);
            const count = Math.min(input.length, target - filled);
            buffer.set(input.subarray(0, count), filled);
            filled += count;
            const progress = filled / target;
            if (progress - lastShown >= 0.05 || filled >= target) {
                lastShown = progress;
                setState(current => (current.status === 'listening' ? { ...current, progress } : current));
            }
            if (filled >= target) finish(true);
        };

        try {
            await ctx.resume();
        } catch {
            // Some browsers resume on their own once the stream starts.
        }

        const complete = await captured;
        const sampleRate = ctx.sampleRate;
        stop();
        if (!complete) return;   // cancelled

        const result = estimateTempo(buffer, sampleRate);
        if (!result) {
            settle({
                ...IDLE,
                status: 'error',
                message: 'Couldn’t hear a steady beat. Play the music out loud (not through headphones), turn it up, and try again, or use Tap.'
            });
            return;
        }
        if (attemptRef.current !== attempt) return;
        const bpm = Math.round(foldToRange(result.bpm, range));
        onTempo(bpm);
        settle({ ...IDLE, status: 'done', bpm, message: `Matched the music: ${bpm} bpm.` });
    }, []);

    return { ...state, listen, cancel };
}
