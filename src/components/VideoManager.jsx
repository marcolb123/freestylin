import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../api';
import { extractYouTubeId, thumbnailUrl } from '../youtube';
import { STYLE_META, STYLES } from '../../styles.js';

/**
 * Admin list for "Get inspired". Paste a YouTube link and pick a style; the
 * server asks YouTube for the title and channel, and the thumbnail comes from
 * the video id.
 */
export default function VideoManager() {
    const [videos, setVideos] = useState([]);
    const [url, setUrl] = useState('');
    const [style, setStyle] = useState(STYLES[0]);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [busy, setBusy] = useState(false);
    const [confirmId, setConfirmId] = useState(null);

    const load = useCallback(async (signal) => {
        try {
            const data = await apiFetch('/api/videos', { signal });
            if (!signal?.aborted) setVideos(data);
        } catch (error) {
            if (!signal?.aborted) setMessage({ type: 'error', text: error.message });
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
    }, [load]);

    const previewId = extractYouTubeId(url.trim());

    const add = async (event) => {
        event.preventDefault();
        if (!previewId) {
            setMessage({ type: 'error', text: 'Paste a YouTube video link (youtube.com/watch, youtu.be or Shorts).' });
            return;
        }
        setBusy(true);
        setMessage({ type: '', text: '' });
        try {
            const video = await apiFetch('/api/videos', { body: { url: url.trim(), style } });
            setVideos(previous => [video, ...previous]);
            setUrl('');
            setMessage({ type: 'success', text: `Added “${video.title}”.` });
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setBusy(false);
        }
    };

    const remove = async (id) => {
        try {
            await apiFetch(`/api/videos/${id}`, { method: 'DELETE' });
            setVideos(previous => previous.filter(video => video._id !== id));
            setConfirmId(null);
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        }
    };

    return (
        <section id="videos" className="video-manager" aria-labelledby="videos-title">
            <h2 id="videos-title" className="section-heading">Get inspired videos</h2>
            <form className="panel video-form" onSubmit={add}>
                <label className="field">YouTube link
                    <input type="url" inputMode="url" placeholder="https://www.youtube.com/watch?v=…" value={url} onChange={e => { setUrl(e.target.value); setMessage({ type: '', text: '' }); }} />
                </label>
                <label className="field">Style
                    <select value={style} onChange={e => setStyle(e.target.value)}>
                        {STYLE_META.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}
                    </select>
                </label>
                {previewId && <img className="video-form-preview" src={thumbnailUrl(previewId)} alt="Thumbnail for the pasted video" width="240" height="180" />}
                <button type="submit" className="btn btn-primary" disabled={busy}><Plus size={18} aria-hidden="true" /> {busy ? 'Adding…' : 'Add video'}</button>
                {message.text && <p className={`notice ${message.type === 'error' ? 'notice-error' : 'notice-success'}`} role={message.type === 'error' ? 'alert' : 'status'}>{message.text}</p>}
            </form>

            {videos.length === 0 ? <p className="meta">No videos yet.</p> : (
                <ul className="video-admin-list">
                    {videos.map(video => (
                        <li key={video._id}>
                            <img src={thumbnailUrl(video.videoId)} alt="" width="120" height="90" loading="lazy" />
                            <div>
                                <p className="video-admin-title">{video.title}</p>
                                <p className="meta">{video.style}{video.author ? ` · ${video.author}` : ''}</p>
                            </div>
                            {confirmId === video._id ? (
                                <span className="form-actions">
                                    <button type="button" className="btn btn-ai" onClick={() => remove(video._id)}>Remove</button>
                                    <button type="button" className="btn btn-secondary" onClick={() => setConfirmId(null)}>Keep</button>
                                </span>
                            ) : (
                                <button type="button" className="btn btn-clear" onClick={() => setConfirmId(video._id)} aria-label={`Remove ${video.title}`}><Trash2 size={18} aria-hidden="true" /></button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
