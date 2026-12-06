import { useCallback, useEffect, useRef, useState } from 'react';
import { LISTEN_SECONDS, estimateTempo, foldToRange } from './tempo-detect';

const IDLE = { status: 'idle', progress: 0, bpm: null, message: '', source: null };

/**
 * Desktop Chrome and Edge can share a tab's own audio, which includes the
 * SoundCloud or YouTube player inside it. That is far more reliable than the
 * microphone, which hears nothing through headphones and is often filtered by
 * the operating system's own noise suppression. Safari, Firefox and phones
 * can't share tab audio, so they use the microphone.
 */
export function canListenToTab() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getDisplayMedia) return false;
    const brands = navigator.userAgentData?.brands || [];
    const chromium = brands.some(({ brand }) => /Chromium|Google Chrome|Microsoft Edge/.test(brand));
    return chromium && !navigator.userAgentData.mobile;
}

/** Processing that suits voices and flattens music: all off. */
const RAW_AUDIO = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };

async function openTabAudio() {
    const stream = await navigator.mediaDevices.getDisplayMedia({
        // Chrome only offers tab audio alongside a video track; it is dropped at once.
        video: true,
        audio: { ...RAW_AUDIO, suppressLocalAudioPlayback: false },
        preferCurrentTab: true,
        selfBrowserSurface: 'include',
        surfaceSwitching: 'exclude',
        systemAudio: 'include',
        monitorTypeSurfaces: 'exclude'
    });
    stream.getVideoTracks().forEach(track => track.stop());
    if (!stream.getAudioTracks().length) {
        stream.getTracks().forEach(track => track.stop());
        const error = new Error('no tab audio');
        error.name = 'NoTabAudio';
        throw error;
    }
    return stream;
}

const failure = (source, error) => {
    if (error?.name === 'NoTabAudio') {
        return 'No audio came through. Choose this tab and switch on “Also share tab audio”, or use the microphone.';
    }
    if (error?.name === 'NotAllowedError') {
        return source === 'tab'
            ? 'Sharing was cancelled. Match music again and choose this tab, or use the microphone.'
            : 'Microphone access is blocked. Allow it for this site to match the music.';
    }
    return source === 'tab' ? 'Couldn’t share this tab’s audio. Try the microphone.' : 'Couldn’t open the microphone.';
};

/**
 * Listen to the music for a few seconds and find its tempo, its beats and
 * its "1".
 *
 * `onMatch({ bpm, downbeatPerf })` gets the tempo folded into the style's
 * range, and the performance.now() time at which a "1" was heard. Times are
 * mapped from the capture to what the ear hears: tab audio is taken before
 * it reaches the speakers, so it is shifted later by the output latency; the
 * microphone hears it after, so it is shifted earlier by the input latency.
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
     * @param {{source: 'tab'|'mic', range?: {min:number,max:number}, onMatch: Function}} options
     */
    const listen = useCallback(async ({ source, range, onMatch }) => {
        if (attemptRef.current) return;
        if (source === 'mic' && !navigator.mediaDevices?.getUserMedia) {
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
        setState({ ...IDLE, status: source === 'tab' ? 'choosing' : 'listening', source });

        // Created inside the click, before any await, so iOS lets it run.
        const ctx = new Ctx();
        let stream;
        try {
            stream = source === 'tab'
                ? await openTabAudio()
                : await navigator.mediaDevices.getUserMedia({ audio: RAW_AUDIO });
        } catch (error) {
            ctx.close().catch(() => {});
            settle({ ...IDLE, status: 'error', source, message: failure(source, error) });
            return;
        }
        if (attemptRef.current !== attempt) {
            stream.getTracks().forEach(track => track.stop());
            ctx.close().catch(() => {});
            return;
        }
        setState(current => ({ ...current, status: 'listening' }));

        const track = stream.getAudioTracks()[0];
        const sourceNode = ctx.createMediaStreamSource(stream);
        // ScriptProcessorNode is deprecated but runs in every browser that has
        // a capture API, Safari included, and needs no separate module file.
        const processor = ctx.createScriptProcessor(4096, 1, 1);
        // Route through silence so the processor keeps running without
        // playing the capture back through the speakers.
        const silence = ctx.createGain();
        silence.gain.value = 0;
        sourceNode.connect(processor);
        processor.connect(silence);
        silence.connect(ctx.destination);

        const target = Math.round(ctx.sampleRate * LISTEN_SECONDS);
        const buffer = new Float32Array(target);
        let filled = 0;
        // performance.now() of the first captured sample. Each chunk arrives
        // a little after its samples were captured; the smallest such delay
        // over all chunks is the closest estimate.
        let startPerf = Infinity;
        let finish;
        const captured = new Promise(resolve => { finish = resolve; });

        let stopped = false;
        const stop = () => {
            if (stopped) return;
            stopped = true;
            processor.onaudioprocess = null;
            sourceNode.disconnect();
            processor.disconnect();
            silence.disconnect();
            stream.getTracks().forEach(t => t.stop());
            ctx.close().catch(() => {});
            stopRef.current = null;
            finish(false);
        };
        stopRef.current = stop;
        // Ending the share from the browser's own "Stop sharing" bar.
        track?.addEventListener('ended', () => {
            if (!stopped && filled < target) {
                stop();
                settle({ ...IDLE, status: 'error', source, message: 'Sharing stopped before the music was matched.' });
            }
        });

        let lastShown = 0;
        processor.onaudioprocess = (event) => {
            const arrived = performance.now();
            const input = event.inputBuffer.getChannelData(0);
            const count = Math.min(input.length, target - filled);
            buffer.set(input.subarray(0, count), filled);
            filled += count;
            startPerf = Math.min(startPerf, arrived - (filled / ctx.sampleRate) * 1000);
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
        const outputLatency = ctx.outputLatency || ctx.baseLatency || 0;
        const inputLatency = track?.getSettings?.().latency || 0.01;
        stop();
        if (!complete || attemptRef.current !== attempt) return;   // cancelled

        const result = estimateTempo(buffer, sampleRate);
        if (!result) {
            settle({
                ...IDLE,
                status: 'error',
                source,
                message: source === 'tab'
                    ? 'Couldn’t find a steady beat in this tab’s audio. Make sure the music is playing, then try again, or use Tap.'
                    : 'Couldn’t hear a steady beat. Play the music out loud (not through headphones), turn it up, and try again, or use Tap.'
            });
            return;
        }

        const bpm = Math.round(foldToRange(result.bpm, range) * 10) / 10;
        const heardShift = source === 'tab' ? outputLatency : -inputLatency;
        const downbeatPerf = startPerf + (result.firstDownbeat + heardShift) * 1000;
        onMatch({ bpm, downbeatPerf });
        settle({ ...IDLE, status: 'done', source, bpm, message: `Counting with the music at ${bpm} bpm. Off by a beat? Tap the 1.` });
    }, []);

    return { ...state, listen, cancel };
}
