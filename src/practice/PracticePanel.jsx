import { useRef, useState } from 'react';
import { Play, Square, Volume2, VolumeX, Hand, ChevronDown, Ear, X } from 'lucide-react';
import { usePractice } from './practice-context';
import { MIN_BPM, MAX_BPM, SUBDIVISIONS } from './scheduler';
import CountDisplay from './CountDisplay';
import { useTempoListener } from './useTempoListener';
import { styleTempo } from '../../styles.js';

const SUBDIVISION_LABELS = {
    1: 'Counts',
    2: 'Counts + and',
    4: '16ths'
};

/**
 * The metronome, minimised: counts, start/stop, tempo and a subdivision
 * dropdown stay visible; the slider, tap tempo and sound live behind "Tempo".
 * "Match music" listens through the mic and sets the tempo to the music.
 */
export default function PracticePanel({ style }) {
    const {
        isRunning, bpm, subdivision, muted,
        toggle, setBpm, setSubdivision, setMuted, tapTempo
    } = usePractice();
    const [tapHint, setTapHint] = useState(null);
    const [open, setOpen] = useState(false);
    const listener = useTempoListener();
    const wasMuted = useRef(null);

    // The metronome's own clicks would be heard as the beat, so silence them
    // while listening and restore the dancer's setting afterwards.
    const restoreSound = () => {
        if (wasMuted.current !== null) setMuted(wasMuted.current);
        wasMuted.current = null;
    };
    const matchMusic = () => {
        wasMuted.current = muted;
        if (isRunning) setMuted(true);
        listener.listen({
            range: style ? styleTempo(style) : undefined,
            onTempo: (next) => setBpm(next)
        }).finally(restoreSound);
    };
    const cancelMatch = () => {
        listener.cancel();
        restoreSound();
    };
    const listening = listener.status === 'listening';

    const handleTap = () => {
        const next = tapTempo();
        setTapHint(next ? `${next} bpm` : 'keep tapping…');
    };

    return (
        <section className="rail-box practice-panel" aria-labelledby="count-title">
            <h2 id="count-title" className="rail-title"><Hand size={18} aria-hidden="true" /> Count &amp; tempo</h2>

            <CountDisplay />

            <div className="metronome-row">
                <button
                    type="button"
                    className={`btn ${isRunning ? 'btn-secondary active' : 'btn-primary'}`}
                    onClick={toggle}
                    aria-pressed={isRunning}
                >
                    {isRunning ? <><Square size={18} aria-hidden="true" /> Stop</> : <><Play size={18} aria-hidden="true" /> Start</>}
                </button>
                <span className="bpm-value" aria-live="polite">{bpm}<small> bpm</small></span>
                <label className="subdivision-select">
                    <span className="visually-hidden">Count subdivision</span>
                    <select value={subdivision} onChange={(e) => setSubdivision(Number(e.target.value))}>
                        {SUBDIVISIONS.map((s) => <option key={s} value={s}>{SUBDIVISION_LABELS[s]}</option>)}
                    </select>
                </label>
                <button
                    type="button"
                    className={`btn btn-secondary btn-icon ${open ? 'active' : ''}`}
                    aria-expanded={open}
                    aria-controls="tempo-controls"
                    onClick={() => setOpen(value => !value)}
                >
                    Tempo <ChevronDown size={16} aria-hidden="true" className="chevron" />
                </button>
            </div>

            <div className="match-row">
                {listening ? (
                    <button type="button" className="btn btn-secondary active" onClick={cancelMatch}>
                        <X size={18} aria-hidden="true" /> Stop listening
                    </button>
                ) : (
                    <button type="button" className="btn btn-secondary" onClick={matchMusic}>
                        <Ear size={18} aria-hidden="true" /> Match music
                    </button>
                )}
                {listening && (
                    <span className="match-progress" role="progressbar" aria-label="Listening to the music" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(listener.progress * 100)}>
                        <span style={{ width: `${Math.round(listener.progress * 100)}%` }} />
                    </span>
                )}
            </div>
            <p className={`match-status ${listener.status === 'error' ? 'is-error' : ''}`} aria-live="polite">
                {listening ? 'Listening through your microphone… keep the music playing out loud.' : listener.message}
            </p>

            {open && (
                <div id="tempo-controls" className="tempo-controls">
                    <input
                        type="range"
                        min={MIN_BPM}
                        max={MAX_BPM}
                        value={bpm}
                        onChange={(e) => setBpm(Number(e.target.value))}
                        aria-label="Tempo in beats per minute"
                    />
                    <div className="practice-controls">
                        <button type="button" className="btn btn-secondary" onClick={handleTap} title="Tap four times to set the tempo">
                            <Hand size={16} aria-hidden="true" /> Tap {tapHint && <span className="tap-hint">{tapHint}</span>}
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setMuted(!muted)}
                            aria-pressed={muted}
                            title={muted ? 'Sound off — counts still show' : 'Sound on'}
                        >
                            {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
                            {muted ? ' Silent' : ' Sound'}
                        </button>
                    </div>
                    {muted && <p className="practice-note">Silent mode: the counts still run, for a loud room.</p>}
                </div>
            )}
        </section>
    );
}
