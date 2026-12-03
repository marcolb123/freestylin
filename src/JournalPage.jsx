import { useState, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import {
    BookOpen, Flame, Clock, CalendarDays, Trash2, Save, Pencil, X, Music, Target
} from "lucide-react";
import { apiFetch, fetchPages, toLocalISODate, formatISODate } from "./api";
import { styleColor } from "../styles.js";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";

const EMPTY_FORM = { date: toLocalISODate(), prompts: [], notes: "", durationMinutes: "", energy: null };

const ENERGY_LABELS = ["Drained", "Low", "Steady", "Good", "On fire"];

export default function JournalPage() {
    const location = useLocation();

    const [entries, setEntries] = useState([]);
    const [stats, setStats] = useState(null);
    const [prompts, setPrompts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);

    // A prompt id can be handed over from the "Log this session" button on the
    // main page, so the dancer lands here with what they just trained selected.
    const [form, setForm] = useState(() => ({
        ...EMPTY_FORM,
        date: toLocalISODate(),
        prompts: location.state?.promptId ? [location.state.promptId] : []
    }));

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const results = await Promise.allSettled([
                fetchPages("/api/journal", { cursor: "date" }).then(setEntries),
                apiFetch(`/api/journal/stats?today=${toLocalISODate()}`).then(setStats),
                fetchPages("/api/prompts?fields=summary").then(setPrompts)
            ]);
            const failure = results.find(result => result.status === "rejected");
            if (failure) setError(failure.reason.message || "Could not load all journal data.");
        } catch (err) {
            setError(err.message || "Could not load your journal.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const togglePrompt = (id) => {
        setForm(f => ({
            ...f,
            prompts: f.prompts.includes(id)
                ? f.prompts.filter(p => p !== id)
                : [...f.prompts, id]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        setError(null);

        if (!form.notes.trim() && form.prompts.length === 0) {
            setError("Add a note or pick at least one prompt you trained.");
            return;
        }

        // Captured before the reload, since `entries` is what decides whether
        // this save created a new entry or overwrote an existing day.
        const wasUpdate = editingExisting;

        try {
            setSaving(true);
            await apiFetch("/api/journal", {
                body: {
                    date: form.date,
                    prompts: form.prompts,
                    notes: form.notes,
                    durationMinutes: form.durationMinutes === "" ? 0 : Number(form.durationMinutes),
                    energy: form.energy
                }
            });
            setForm({ ...EMPTY_FORM, date: toLocalISODate() });
            setMessage(wasUpdate ? "Entry updated!" : "Session logged!");
            await load();
        } catch (err) {
            setError(err.message || "Could not save that entry.");
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (entry) => {
        setForm({
            date: entry.date,
            prompts: entry.prompts.map(p => p._id),
            notes: entry.notes || "",
            durationMinutes: entry.durationMinutes || "",
            energy: entry.energy ?? null
        });
        setMessage(null);
        setError(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        try {
            await apiFetch(`/api/journal/${id}`, { method: "DELETE" });
            setConfirmDelete(null);
            setMessage("Entry deleted.");
            await load();
        } catch (err) {
            setError(err.message || "Could not delete that entry.");
        }
    };

    const editingExisting = entries.some(e => e.date === form.date);

    return (
        <div className="site-shell">
            <SiteHeader />
            <main className="site-main page" id="main-content" tabIndex={-1}>
                <header className="page-head">
                    <p className="kicker"><BookOpen size={16} aria-hidden="true" /> Your practice</p>
                    <h1 className="display page-title">Training journal</h1>
                    <p className="standfirst">Log what you trained, and keep the streak alive.</p>
                </header>

                {/* ─────── STATS ─────── */}
                {stats && (
                    <dl className="stats-grid">
                        <div className="stat-card">
                            <dt><Flame size={20} aria-hidden="true" /> Day streak</dt>
                            <dd>{stats.currentStreak}</dd>
                        </div>
                        <div className="stat-card">
                            <dt><CalendarDays size={20} aria-hidden="true" /> Session{stats.totalSessions !== 1 ? "s" : ""} logged</dt>
                            <dd>{stats.totalSessions}</dd>
                        </div>
                        <div className="stat-card">
                            <dt><Clock size={20} aria-hidden="true" /> Total training</dt>
                            <dd>{Math.floor(stats.totalMinutes / 60)}h {stats.totalMinutes % 60}m</dd>
                        </div>
                        <div className="stat-card">
                            <dt><Target size={20} aria-hidden="true" /> {stats.mostTrained ? `Most trained · ${stats.mostTrained.count}×` : "Most trained"}</dt>
                            <dd className="stat-text">{stats.mostTrained?.label || "—"}</dd>
                        </div>
                    </dl>
                )}

                <div className="journal-layout">
                    {/* ─────── LOG FORM ─────── */}
                    <form onSubmit={handleSubmit} className="panel form-panel">
                        <h2 className="section-heading">{editingExisting ? "Update this day's session" : "Log a session"}</h2>
                        {editingExisting && (
                            <p className="notice">You already logged {formatISODate(form.date)} — saving will update it.</p>
                        )}
                        <div className="form-row">
                            <label className="field">
                                Date
                                <input type="date" value={form.date} max={toLocalISODate()} onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))} required />
                            </label>
                            <label className="field">
                                Minutes trained
                                <input type="number" min="0" max="1440" placeholder="e.g. 45" value={form.durationMinutes} onChange={(e) => setForm(f => ({ ...f, durationMinutes: e.target.value }))} />
                            </label>
                        </div>

                        <fieldset className="field-group">
                            <legend>What did you train?</legend>
                            <div className="genre-chips">
                                {prompts.map(p => {
                                    const selected = form.prompts.includes(p._id);
                                    return (
                                        <button type="button" key={p._id} className={`genre-chip ${selected ? "active" : ""}`} onClick={() => togglePrompt(p._id)} aria-pressed={selected} style={{ "--chip-color": styleColor(p.style) }}>
                                            <Music size={14} aria-hidden="true" /> {p.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <fieldset className="field-group">
                            <legend>How did it feel?</legend>
                            <div className="genre-chips">
                                {ENERGY_LABELS.map((label, i) => {
                                    const value = i + 1;
                                    const selected = form.energy === value;
                                    return (
                                        <button type="button" key={label} className={`genre-chip ${selected ? "active" : ""}`} aria-pressed={selected} onClick={() => setForm(f => ({ ...f, energy: selected ? null : value }))} style={{ "--chip-color": "var(--signal)" }}>
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <label className="field">
                            Notes
                            <textarea rows={4} maxLength={5000} placeholder="What clicked? What felt awkward? What do you want to come back to?" value={form.notes} onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))} />
                        </label>

                        {error && <p className="notice notice-error" role="alert">{error}</p>}
                        {message && <p className="notice notice-success" role="status">{message}</p>}

                        <div className="form-actions">
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                <Save size={18} aria-hidden="true" /> {saving ? "Saving…" : editingExisting ? "Update entry" : "Log session"}
                            </button>
                            <button type="button" className="btn btn-secondary" onClick={() => { setForm({ ...EMPTY_FORM, date: toLocalISODate() }); setError(null); setMessage(null); }}>
                                <X size={18} aria-hidden="true" /> Clear
                            </button>
                        </div>
                    </form>

                    {/* ─────── PAST ENTRIES ─────── */}
                    <section className="journal-entries" aria-labelledby="past-title">
                        <h2 id="past-title" className="section-heading">Past sessions</h2>
                        {loading ? (
                            <p className="meta" role="status">Loading your journal…</p>
                        ) : entries.length === 0 ? (
                            <div className="empty-state">
                                <BookOpen size={40} aria-hidden="true" />
                                <h3>No sessions logged yet</h3>
                                <p>Log your first session and your streak starts today.</p>
                            </div>
                        ) : (
                            <ol className="entry-log">
                                {entries.map(entry => (
                                    <li key={entry._id} className="log-entry">
                                        <div className="log-entry-head">
                                            <div>
                                                <h3>{formatISODate(entry.date)}</h3>
                                                <p className="meta">
                                                    {entry.durationMinutes > 0 && <>{entry.durationMinutes} min</>}
                                                    {entry.durationMinutes > 0 && entry.energy ? " · " : ""}
                                                    {entry.energy ? ENERGY_LABELS[entry.energy - 1] : ""}
                                                </p>
                                            </div>
                                            <div className="log-entry-actions">
                                                <button onClick={() => startEdit(entry)} className="btn btn-secondary btn-sm" aria-label={`Edit entry for ${formatISODate(entry.date)}`}>
                                                    <Pencil size={16} aria-hidden="true" /> Edit
                                                </button>
                                                <button onClick={() => setConfirmDelete(entry._id)} className="btn btn-clear btn-sm" aria-label={`Delete entry for ${formatISODate(entry.date)}`}>
                                                    <Trash2 size={16} aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>
                                        {entry.prompts.length > 0 && (
                                            <ul className="genre-chips log-entry-prompts">
                                                {entry.prompts.map(p => <li key={p._id} className="genre-chip static" style={{ "--chip-color": styleColor(p.style) }}>{p.label}</li>)}
                                            </ul>
                                        )}
                                        {entry.notes && <p className="log-entry-notes">{entry.notes}</p>}
                                        {confirmDelete === entry._id && (
                                            <div className="notice notice-error confirm-box">
                                                <p>Delete this entry? This can't be undone.</p>
                                                <div className="form-actions">
                                                    <button onClick={() => handleDelete(entry._id)} className="btn btn-ai">Yes, delete</button>
                                                    <button onClick={() => setConfirmDelete(null)} className="btn btn-secondary">Cancel</button>
                                                </div>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
