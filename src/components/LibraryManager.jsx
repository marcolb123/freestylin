import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { apiFetch } from '../api';
import { loadLibraryEdits, useLibraryStyles } from '../content/library-store';
import { slugify } from '../content/library-edits';
import { extractYouTubeId, thumbnailUrl } from '../youtube';
import { styleColor } from '../../styles.js';

const MAX_STEPS = 12;
const pad = n => String(n).padStart(2, '0');
const videoUrlOf = move => (move.video?.status === 'verified' && move.video.url) || '';

/**
 * Admin editor for the move library. Changes are saved as edits on top of
 * the moves that ship with the site: rename a move, rewrite its steps, swap
 * its video, reorder, hide, or add a new move. "Undo edits" restores a
 * built-in move to its original version.
 */
export default function LibraryManager() {
    const { styles } = useLibraryStyles({ includeHidden: true });
    const [styleId, setStyleId] = useState(styles[0].id);
    const [form, setForm] = useState(null);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [busy, setBusy] = useState(false);
    const [confirmSlug, setConfirmSlug] = useState(null);
    const style = styles.find(item => item.id === styleId) || styles[0];
    const base = `/api/library/${encodeURIComponent(style.id)}`;

    const run = async (work, success) => {
        setBusy(true);
        setMessage({ type: '', text: '' });
        try {
            await work();
            await loadLibraryEdits({ force: true });
            setMessage({ type: 'success', text: success });
            return true;
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
            return false;
        } finally {
            setBusy(false);
        }
    };

    const pickStyle = (id) => {
        setStyleId(id);
        setForm(null);
        setConfirmSlug(null);
        setMessage({ type: '', text: '' });
    };

    const startEdit = (move) => {
        setConfirmSlug(null);
        setMessage({ type: '', text: '' });
        setForm({ isNew: false, slug: move.id, name: move.name, steps: move.steps.join('\n'), videoUrl: videoUrlOf(move), original: { name: move.name, steps: move.steps.join('\n'), videoUrl: videoUrlOf(move) } });
    };
    const startNew = () => {
        setConfirmSlug(null);
        setMessage({ type: '', text: '' });
        setForm({ isNew: true, slug: '', name: '', steps: '', videoUrl: '', original: { name: '', steps: '', videoUrl: '' } });
    };
    const update = (field, value) => setForm(current => ({ ...current, [field]: value }));

    const save = async (event) => {
        event.preventDefault();
        const name = form.name.trim();
        const steps = form.steps.split('\n').map(step => step.trim()).filter(Boolean);
        const slug = form.isNew ? slugify(name) : form.slug;
        const videoUrl = form.videoUrl.trim();
        if (!name) return setMessage({ type: 'error', text: 'Give the move a name.' });
        if (!steps.length || steps.length > MAX_STEPS) return setMessage({ type: 'error', text: `Add 1 to ${MAX_STEPS} steps, one per line.` });
        if (form.isNew && !slug) return setMessage({ type: 'error', text: 'Use letters or numbers in the name.' });
        if (form.isNew && style.moves.some(move => move.id === slug)) return setMessage({ type: 'error', text: `${style.name} already has a move called “${name}”.` });
        if (videoUrl && !extractYouTubeId(videoUrl)) return setMessage({ type: 'error', text: 'Paste a YouTube video link, or leave it empty for no video.' });

        // Send only what changed, so an untouched field keeps following the
        // built-in version.
        const body = {};
        if (form.isNew || name !== form.original.name) body.name = name;
        if (form.isNew || steps.join('\n') !== form.original.steps) body.steps = steps;
        if (videoUrl !== form.original.videoUrl) body.videoUrl = videoUrl;
        if (form.isNew) body.order = style.moves.length;
        if (!Object.keys(body).length) {
            setForm(null);
            return setMessage({ type: 'success', text: 'No changes to save.' });
        }
        const saved = await run(
            () => apiFetch(`${base}/${encodeURIComponent(slug)}`, { method: 'PUT', body }),
            form.isNew ? `Added “${name}”.` : `Saved “${name}”.`
        );
        if (saved) setForm(null);
    };

    const moveBy = (index, step) => {
        const order = style.moves.map(move => move.id);
        const target = index + step;
        if (target < 0 || target >= order.length) return;
        [order[index], order[target]] = [order[target], order[index]];
        run(() => apiFetch(base, { method: 'PUT', body: { order } }), `Moved “${style.moves[index].name}”.`);
    };

    const toggleHidden = (move) => run(
        () => apiFetch(`${base}/${encodeURIComponent(move.id)}`, { method: 'PUT', body: { hidden: !move.hidden } }),
        move.hidden ? `“${move.name}” is back in the library.` : `“${move.name}” is hidden from the library.`
    );

    const undo = async (move) => {
        const done = await run(
            () => apiFetch(`${base}/${encodeURIComponent(move.id)}`, { method: 'DELETE' }),
            move.custom ? `Deleted “${move.name}”.` : `“${move.name}” is back to its original version.`
        );
        if (done) {
            setConfirmSlug(null);
            if (form?.slug === move.id) setForm(null);
        }
    };

    const previewId = form ? extractYouTubeId(form.videoUrl.trim()) : null;

    return (
        <section id="library" className="library-manager" aria-labelledby="library-admin-title">
            <h2 id="library-admin-title" className="section-heading">Move library</h2>
            <div className="genre-chips admin-filters" role="group" aria-label="Style to edit">
                {styles.map(item => (
                    <button key={item.id} type="button" className={`genre-chip ${item.id === style.id ? 'active' : ''}`} aria-pressed={item.id === style.id} style={{ '--chip-color': styleColor(item.name) }} onClick={() => pickStyle(item.id)}>{item.name}</button>
                ))}
            </div>

            {message.text && <p className={`notice ${message.type === 'error' ? 'notice-error' : 'notice-success'}`} role={message.type === 'error' ? 'alert' : 'status'}>{message.text}</p>}

            {form ? (
                <form className="panel library-form" onSubmit={save} aria-labelledby="library-form-title">
                    <h3 id="library-form-title" className="kicker">{form.isNew ? `New ${style.name} move` : `Edit ${form.name || 'move'}`}</h3>
                    <label className="field">Name
                        <input value={form.name} maxLength={80} required autoFocus onChange={e => update('name', e.target.value)} />
                    </label>
                    {form.isNew && form.name.trim() && <p className="meta">Page address: /library/{style.id}/{slugify(form.name) || '…'}</p>}
                    <label className="field">Steps, one per line
                        <textarea rows={6} value={form.steps} onChange={e => update('steps', e.target.value)} />
                    </label>
                    <label className="field">YouTube link (leave empty for no video)
                        <input type="url" inputMode="url" placeholder="https://www.youtube.com/watch?v=…" value={form.videoUrl} onChange={e => update('videoUrl', e.target.value)} />
                    </label>
                    {previewId && <img className="video-form-preview" src={thumbnailUrl(previewId)} alt="Thumbnail for the linked video" width="240" height="180" />}
                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : form.isNew ? 'Add move' : 'Save move'}</button>
                        <button type="button" className="btn btn-secondary" onClick={() => setForm(null)} disabled={busy}>Cancel</button>
                    </div>
                </form>
            ) : (
                <button type="button" className="btn btn-primary library-add" onClick={startNew}><Plus size={18} aria-hidden="true" /> Add a {style.name} move</button>
            )}

            <ol className="library-admin-list">
                {style.moves.map((move, i) => (
                    <li key={move.id} className={move.hidden ? 'is-hidden' : ''}>
                        <span className="library-admin-num" aria-hidden="true">{pad(i + 1)}</span>
                        <div>
                            <p className="video-admin-title">
                                {move.hidden ? move.name : <Link to={`/library/${style.id}/${move.id}`} className="text-link">{move.name}</Link>}
                            </p>
                            <p className="meta">
                                {move.steps.length} step{move.steps.length === 1 ? '' : 's'} · {videoUrlOf(move) ? 'video' : 'no video'}
                                {move.custom && <span className="tag">Added</span>}
                                {!move.custom && move.edited && <span className="tag">Edited</span>}
                                {move.hidden && <span className="tag tag-pending">Hidden</span>}
                            </p>
                        </div>
                        <span className="library-admin-actions">
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => moveBy(i, -1)} disabled={busy || i === 0} aria-label={`Move ${move.name} up`}><ArrowUp size={16} aria-hidden="true" /></button>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => moveBy(i, 1)} disabled={busy || i === style.moves.length - 1} aria-label={`Move ${move.name} down`}><ArrowDown size={16} aria-hidden="true" /></button>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(move)} disabled={busy}><Pencil size={16} aria-hidden="true" /> Edit</button>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleHidden(move)} disabled={busy}>
                                {move.hidden ? <><Eye size={16} aria-hidden="true" /> Show</> : <><EyeOff size={16} aria-hidden="true" /> Hide</>}
                            </button>
                            {(move.custom || move.edited) && (confirmSlug === move.id ? (
                                <>
                                    <button type="button" className="btn btn-ai btn-sm" onClick={() => undo(move)} disabled={busy}>{move.custom ? 'Delete' : 'Restore original'}</button>
                                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmSlug(null)}>Keep</button>
                                </>
                            ) : move.custom ? (
                                <button type="button" className="btn btn-clear btn-sm" onClick={() => setConfirmSlug(move.id)} disabled={busy} aria-label={`Delete ${move.name}`}><Trash2 size={16} aria-hidden="true" /></button>
                            ) : (
                                <button type="button" className="btn btn-clear btn-sm" onClick={() => setConfirmSlug(move.id)} disabled={busy}><RotateCcw size={16} aria-hidden="true" /> Undo edits</button>
                            ))}
                        </span>
                    </li>
                ))}
            </ol>
        </section>
    );
}
