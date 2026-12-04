import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { STYLE_META, STYLES } from '../../styles.js';

const blank = (style) => ({ label: '', description: '', style: STYLES.includes(style) ? style : STYLES[0], tips: '' });

/**
 * Write your own prompt. It goes straight onto the card for this session;
 * saving it to an account or sharing it for review happens from the card.
 */
export default function OwnPromptDialog({ open, onClose, onUse, defaultStyle }) {
    const ref = useRef(null);
    const nameRef = useRef(null);
    const [form, setForm] = useState(() => blank(defaultStyle));
    const [error, setError] = useState('');

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) {
            setForm(blank(defaultStyle));
            setError('');
            dialog.showModal?.();
            nameRef.current?.focus();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open, defaultStyle]);

    const submit = (event) => {
        event.preventDefault();
        if (!form.label.trim() || !form.description.trim()) {
            setError('Give your prompt a name and say what to work on.');
            return;
        }
        onUse({
            _id: `session-${Date.now()}`,
            label: form.label.trim(),
            description: form.description.trim(),
            style: form.style,
            tips: form.tips.split('\n').map(tip => tip.trim()).filter(Boolean).slice(0, 10),
            drills: [],
            links: [],
            status: 'session'
        });
    };

    return (
        <dialog ref={ref} className="modal panel own-prompt-dialog" aria-labelledby="own-prompt-title" onClose={onClose} onCancel={onClose}>
            <form onSubmit={submit} className="form-panel" noValidate>
                <div className="dialog-head">
                    <h2 id="own-prompt-title" className="display page-title">Your own prompt</h2>
                    <button type="button" className="btn btn-secondary btn-icon" onClick={onClose} aria-label="Close"><X size={20} aria-hidden="true" /></button>
                </div>
                <p className="practice-note">It shows on the card for this session. From there you can save it to your account, or share it so an admin can review it for everyone.</p>
                {error && <p className="notice notice-error" role="alert">{error}</p>}
                <label className="field">Name
                    <input ref={nameRef} type="text" maxLength={120} placeholder="e.g. Slow-motion jack" value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} required />
                </label>
                <label className="field">What to work on
                    <textarea rows={3} maxLength={1000} placeholder="One or two sentences on the idea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
                </label>
                <label className="field">Style
                    <select value={form.style} onChange={e => setForm({ ...form, style: e.target.value })}>
                        {STYLE_META.map(style => <option key={style.name} value={style.name}>{style.name}</option>)}
                    </select>
                </label>
                <label className="field">Tips <span className="meta">Optional, one per line</span>
                    <textarea rows={3} maxLength={1500} value={form.tips} onChange={e => setForm({ ...form, tips: e.target.value })} />
                </label>
                <div className="form-actions">
                    <button type="submit" className="btn btn-primary">Use it now</button>
                    <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                </div>
            </form>
        </dialog>
    );
}
