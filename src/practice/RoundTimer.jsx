import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Timer, Play, Pause, RotateCcw, Save } from 'lucide-react';
import { apiFetch } from '../api';
import { useAuth } from '../auth-context';

const ROUND_OPTIONS = [30, 45, 60, 90, 120];
const REST_OPTIONS = [0, 15, 30, 60];
const MAX_ROUNDS = 10;

const formatTime = (ms) => {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};
const secondsLabel = (s) => (s >= 60 ? `${s / 60} min` : `${s} s`);
const localDate = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

/** A short beep at each round change. Created inside the Start gesture for iOS. */
function useBeep() {
    const ctxRef = useRef(null);
    const prime = useCallback(() => {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!ctxRef.current) ctxRef.current = new Ctx();
        ctxRef.current.resume?.().catch(() => {});
    }, []);
    const beep = useCallback((high = false) => {
        const ctx = ctxRef.current;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = high ? 1320 : 880;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
    }, []);
    useEffect(() => () => { ctxRef.current?.close?.(); }, []);
    return { prime, beep };
}

const emptyNotes = (count) => Array.from({ length: count }, () => ({ before: '', after: '' }));

/**
 * Timer for freestyle rounds, with optional rest between them. Signed-in
 * dancers get a before/after note for each round and can save them to today's
 * journal entry.
 */
export default function RoundTimer({ prompt }) {
    const { user } = useAuth();
    const { prime, beep } = useBeep();
    const [roundSeconds, setRoundSeconds] = useState(60);
    const [restSeconds, setRestSeconds] = useState(15);
    const [rounds, setRounds] = useState(3);
    // phase: idle | round | rest | done
    const [state, setState] = useState({ phase: 'idle', round: 1, remaining: 60000, running: false });
    const [notes, setNotes] = useState(() => emptyNotes(3));
    const [saveState, setSaveState] = useState({ status: 'idle', message: '' });
    const endsAt = useRef(0);

    // Keep the idle display and the notes list in step with the settings.
    useEffect(() => {
        setState(s => (s.phase === 'idle' ? { ...s, remaining: roundSeconds * 1000 } : s));
    }, [roundSeconds]);
    useEffect(() => {
        setNotes(current => Array.from({ length: rounds }, (_, i) => current[i] || { before: '', after: '' }));
    }, [rounds]);

    const stateRef = useRef(state);
    useEffect(() => { stateRef.current = state; }, [state]);

    useEffect(() => {
        if (!state.running) return undefined;
        const id = setInterval(() => {
            const s = stateRef.current;
            const remaining = endsAt.current - Date.now();
            let next;
            if (remaining > 0) {
                next = { ...s, remaining };
            } else if (s.phase === 'round' && s.round >= rounds) {
                beep(true);
                next = { phase: 'done', round: s.round, remaining: 0, running: false };
            } else if (s.phase === 'round' && restSeconds > 0) {
                beep();
                endsAt.current = Date.now() + restSeconds * 1000;
                next = { ...s, phase: 'rest', remaining: restSeconds * 1000 };
            } else {
                beep(true);
                endsAt.current = Date.now() + roundSeconds * 1000;
                next = { ...s, phase: 'round', round: s.round + 1, remaining: roundSeconds * 1000 };
            }
            stateRef.current = next;
            setState(next);
        }, 200);
        return () => clearInterval(id);
    }, [state.running, rounds, restSeconds, roundSeconds, beep]);

    const start = () => {
        prime();
        if (state.phase === 'idle' || state.phase === 'done') {
            beep(true);
            endsAt.current = Date.now() + roundSeconds * 1000;
            setState({ phase: 'round', round: 1, remaining: roundSeconds * 1000, running: true });
            setSaveState({ status: 'idle', message: '' });
            return;
        }
        endsAt.current = Date.now() + state.remaining;
        setState(s => ({ ...s, running: true }));
    };
    const pause = () => setState(s => ({ ...s, running: false, remaining: Math.max(0, endsAt.current - Date.now()) }));
    const reset = () => setState({ phase: 'idle', round: 1, remaining: roundSeconds * 1000, running: false });

    const updateNote = (index, field, value) => {
        setNotes(current => current.map((note, i) => (i === index ? { ...note, [field]: value } : note)));
        setSaveState({ status: 'idle', message: '' });
    };

    const hasNotes = notes.some(note => note.before.trim() || note.after.trim());

    const saveToJournal = async () => {
        setSaveState({ status: 'saving', message: '' });
        const date = localDate();
        const lines = [`Rounds${prompt?.label ? `: ${prompt.label}` : ''} (${rounds} × ${secondsLabel(roundSeconds)})`];
        notes.forEach((note, i) => {
            if (!note.before.trim() && !note.after.trim()) return;
            lines.push(`Round ${i + 1}`);
            if (note.before.trim()) lines.push(`  Before: ${note.before.trim()}`);
            if (note.after.trim()) lines.push(`  After: ${note.after.trim()}`);
        });
        try {
            let existing = null;
            try {
                existing = await apiFetch(`/api/journal/${date}`);
            } catch (error) {
                if (!/no entry/i.test(error.message)) throw error;
            }
            const promptIds = new Set((existing?.prompts || []).map(p => p._id || p));
            if (prompt?.status === 'approved' && prompt._id) promptIds.add(prompt._id);
            const notesText = [existing?.notes?.trim(), lines.join('\n')].filter(Boolean).join('\n\n').slice(0, 5000);
            await apiFetch('/api/journal', {
                body: {
                    date,
                    notes: notesText,
                    prompts: [...promptIds],
                    durationMinutes: existing?.durationMinutes ?? 0,
                    energy: existing?.energy ?? null
                }
            });
            setSaveState({ status: 'saved', message: 'Saved to today’s journal entry.' });
        } catch (error) {
            setSaveState({ status: 'error', message: error.message || 'Couldn’t save your notes.' });
        }
    };

    const activeIndex = state.phase === 'idle' ? 0 : Math.min(state.round, rounds) - 1;
    const phaseLabel = state.phase === 'idle' ? `${rounds} round${rounds === 1 ? '' : 's'} ready`
        : state.phase === 'rest' ? `Rest · next is round ${state.round + 1}`
        : state.phase === 'done' ? 'All rounds done'
        : `Round ${state.round} of ${rounds}`;

    return (
        <section className="rail-box round-timer" aria-labelledby="timer-title">
            <h2 id="timer-title" className="rail-title"><Timer size={18} aria-hidden="true" /> Rounds</h2>

            <div className={`timer-face phase-${state.phase}`}>
                <p className="timer-phase" aria-live="polite">{phaseLabel}</p>
                <p className="timer-clock" role="timer" aria-label={`${formatTime(state.remaining)} remaining`}>{formatTime(state.remaining)}</p>
            </div>

            <div className="timer-actions">
                {state.running
                    ? <button type="button" className="btn btn-primary" onClick={pause}><Pause size={18} aria-hidden="true" /> Pause</button>
                    : <button type="button" className="btn btn-primary" onClick={start}><Play size={18} aria-hidden="true" /> {state.phase === 'idle' || state.phase === 'done' ? 'Start rounds' : 'Resume'}</button>}
                <button type="button" className="btn btn-secondary" onClick={reset} disabled={state.phase === 'idle'}><RotateCcw size={18} aria-hidden="true" /> Reset</button>
            </div>

            <div className="timer-settings">
                <label className="field">Round
                    <select value={roundSeconds} onChange={e => setRoundSeconds(Number(e.target.value))} disabled={state.phase !== 'idle'}>
                        {ROUND_OPTIONS.map(s => <option key={s} value={s}>{secondsLabel(s)}</option>)}
                    </select>
                </label>
                <label className="field">Rest
                    <select value={restSeconds} onChange={e => setRestSeconds(Number(e.target.value))} disabled={state.phase !== 'idle'}>
                        {REST_OPTIONS.map(s => <option key={s} value={s}>{s ? secondsLabel(s) : 'None'}</option>)}
                    </select>
                </label>
                <label className="field">Rounds
                    <select value={rounds} onChange={e => setRounds(Number(e.target.value))} disabled={state.phase !== 'idle'}>
                        {Array.from({ length: MAX_ROUNDS }, (_, i) => i + 1).map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                </label>
            </div>

            {user ? (
                <div className="round-notes">
                    <h3 className="kicker">Round notes</h3>
                    <ol className="round-notes-list">
                        {notes.map((note, i) => (
                            <li key={i} className={i === activeIndex && state.phase !== 'idle' && state.phase !== 'done' ? 'current' : ''}>
                                <details open={i === activeIndex}>
                                    <summary>Round {i + 1}{(note.before.trim() || note.after.trim()) ? ' · noted' : ''}</summary>
                                    <label className="field">Before: what will you focus on?
                                        <textarea rows={2} maxLength={500} value={note.before} onChange={e => updateNote(i, 'before', e.target.value)} />
                                    </label>
                                    <label className="field">After: how did it go?
                                        <textarea rows={2} maxLength={500} value={note.after} onChange={e => updateNote(i, 'after', e.target.value)} />
                                    </label>
                                </details>
                            </li>
                        ))}
                    </ol>
                    <button type="button" className="btn btn-secondary" onClick={saveToJournal} disabled={!hasNotes || saveState.status === 'saving'}>
                        <Save size={18} aria-hidden="true" /> {saveState.status === 'saving' ? 'Saving…' : 'Save notes to journal'}
                    </button>
                    {saveState.message && (
                        <p className={`notice ${saveState.status === 'error' ? 'notice-error' : 'notice-success'}`} role={saveState.status === 'error' ? 'alert' : 'status'}>{saveState.message}</p>
                    )}
                </div>
            ) : (
                <p className="practice-note"><Link to="/login" className="text-link">Log in</Link> to keep before and after notes for each round.</p>
            )}
        </section>
    );
}
